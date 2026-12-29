/**
 * Matches a résumé with a job ad, using only a list of names. It runs in the
 * browser, so nobody's résumé leaves their device.
 *
 * It finds words; it can't judge how well someone knows a skill. So every match
 * keeps the line it came from, and the page lets people correct it.
 */

export interface SkillName {
  names?: string[];
  cased?: string[];
  listed?: string[];
  near?: string[];
}

export interface SkillNames {
  ignore: string[];
  notCovered: string[];
  /** Stops that do the same job, so an ad listing several usually means any one. */
  swaps: string[][];
  /** Wider skills, and the specific ones that count towards them in a usual job list. */
  broad: Record<string, string[]>;
  /** Knowing any of these means programming itself is behind you. */
  languages: string[];
  skills: Record<string, SkillName>;
}

type Rule = 'name' | 'cased' | 'listed' | 'near' | 'notCovered' | 'ignore';

interface Entry { id?: string; written: string; rule: Rule }

export interface Matcher {
  pattern: RegExp;
  swaps: string[][];
  entries: Map<string, Entry[]>;
}

export interface Found {
  /** The stop, or undefined for a skill Terminus doesn't cover. */
  id?: string;
  /** The words as they appear in the text. */
  text: string;
  /** Only the closest stop, not the same skill. */
  near: boolean;
  start: number;
  end: number;
}

const LETTER = '\\p{L}\\p{N}';
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** "Fine-tuning", "fine tuning" and "Fine  Tuning" are one name. */
const key = (s: string) => s.toLowerCase().replace(/[\s\u2010-\u2015-]+/g, ' ').replace(/[\u2018\u2019]/g, "'").trim();

export function buildMatcher(names: SkillNames): Matcher {
  const entries = new Map<string, Entry[]>();
  const add = (written: string, rule: Rule, id?: string) => {
    const k = key(written);
    if (entries.get(k)?.some((e) => e.id === id && e.rule === rule && rule === 'name')) return; // "fine-tuning" and "fine tuning"
    entries.set(k, [...(entries.get(k) ?? []), { id, written, rule }]);
  };
  for (const x of names.ignore) add(x, 'ignore');
  for (const x of names.notCovered) add(x, 'notCovered');
  for (const [id, s] of Object.entries(names.skills)) {
    for (const x of s.names ?? []) add(x, 'name', id);
    for (const x of s.cased ?? []) add(x, 'cased', id);
    for (const x of s.listed ?? []) add(x, 'listed', id);
    for (const x of s.near ?? []) add(x, 'near', id);
  }
  // Longest first, so "React Native" is never read as "React".
  const alternatives = [...entries.keys()]
    .sort((a, b) => b.length - a.length)
    .map((k) => escape(k).replace(/ /g, '[\\s\\u2010-\\u2015-]+') + (k.length > 2 && /[a-z]$/.test(k) ? '(?:s|es)?' : ''));
  // Not inside a longer word, nor the C of "C++" and "C#", nor the R of "R&D".
  const pattern = new RegExp(`(?<![${LETTER}_]|[${LETTER}][&.])(?:${alternatives.join('|')})(?![${LETTER}_]|[+#]|&\\p{L})`, 'giu');
  return { pattern, swaps: names.swaps, entries };
}

function lookUp(m: Matcher, text: string): Entry[] {
  const k = key(text);
  return m.entries.get(k) ?? m.entries.get(k.replace(/s$/, '')) ?? m.entries.get(k.replace(/es$/, '')) ?? [];
}

const BEFORE_LISTED = /(?:^|[,;:/|(\u2022*\n-]|\b(?:in|and|or|with|using|like|as|of|know|e\.g\.|eg))\s*$/i;
const AFTER_LISTED = /^\s*(?:$|[,;/|)\u2022\n]|\.(?:\s|$)|(?:and|or|programming|language|languages|developer|development|code|scripting)\b)/i;

/** Every skill named in a piece of text, left to right. */
export function findSkills(m: Matcher, text: string): Found[] {
  const raw: Array<Found & { rule: Rule }> = [];
  for (const hit of text.matchAll(m.pattern)) {
    const written = hit[0];
    const start = hit.index;
    const end = start + written.length;
    for (const e of lookUp(m, written)) {
      if (e.rule === 'ignore') continue;
      if ((e.rule === 'cased' || e.rule === 'listed') && written !== e.written && written !== `${e.written}s`) continue;
      const before = raw.at(-1);
      // "Python or Go to build services": already in a list, whatever comes next.
      const inList = before && before.end <= start && LINK.test(text.slice(before.end, start)) && /[,/]|\bor\b|\band\b/.test(text.slice(before.end, start));
      if (e.rule === 'listed' && !inList && !(BEFORE_LISTED.test(text.slice(Math.max(0, start - 12), start)) && AFTER_LISTED.test(text.slice(end, end + 16)))) continue;
      raw.push({ id: e.id, text: written, near: e.rule === 'near', start, end, rule: e.rule });
    }
  }
  // "Go" or "R" on its own proves little: it needs a language word or another skill on its line.
  return raw
    .filter((f) => {
      if (f.rule !== 'listed') return true;
      const from = text.lastIndexOf('\n', f.start - 1) + 1;
      const next = text.indexOf('\n', f.end);
      const to = next < 0 ? text.length : next;
      return /^\s*(?:programming|language|scripting)/i.test(text.slice(f.end, to))
        || raw.some((o) => o.start !== f.start && o.rule !== 'listed' && o.start >= from && o.end <= to);
    })
    .map(({ rule: _rule, ...f }) => f);
}

export type Section = 'intro' | 'must' | 'nice' | 'skip';

const NICE_HEAD = /\b(nice|good)[- ]to[- ]have|\bpreferred\b|\bbonus\b|\bdesir(ed|able)\b|\bbrownie points|\b(added|a|big|huge) (advantage|plus)\b|\bpluses\b|\boptional\b|\bextra (credit|points)/i;
/** "Preferred qualifications" is a heading. "Docker preferred" and "Kafka is a plus" are not. */
const niceHeading = (label: string) => NICE_HEAD.test(label) && !/\b(is|are|would be|with)\b|\(/i.test(label)
  && (/^(nice|good|preferred|bonus|desir|brownie|extra|optional|added)/i.test(label) || /(skills?|qualifications?|experience|requirements?|points?|haves?|plus|pluses)$/i.test(label));
const SKIP_HEAD = /\bbenefits?\b|\bperks?\b|\bwhat (we|\w+) (can )?offers?\b|\bwhat you(['\u2019]ll)? get\b|\bwhy (join|us|work|you)|\bequal (employment )?opportunity|\bwho we are\b|\bour (culture|values|story|mission|company)|\blife at\b|\bprivacy\b|\binclusion\b|\bdiversity\b|\bcompensation\b|\bhow \w+ supports\b|\bright to work\b|\bapplication process\b|\bhiring process\b|\brecruitment fraud\b|\bartificial intelligence tools\b|^(location|travel|disclaimer)\b/i;
const ABOUT_HEAD = /^about\b(?!.*\b(role|job|position|opportunity|you|work)\b)|^(the|our) team\b|^our (systems|next chapter)|^what our\b/i;
const MUST_HEAD = /\b(requirements?|qualifications?|responsibilit(y|ies)|duties|must[- ]haves?|skills?|experience|role|position|job|competenc(y|ies)|expertise|tech(nology)? stack|proficienc(y|ies)|eligibility|essentials?|basics|required|looking for|expectations?|deliverables|ideal (fit|candidate)|tools|technologies)\b|\b(what|things|how|where) you\b|\byou(['\u2019]ll| will| have| bring| are| need)\b|^we(['\u2019]d)? .*\bif you\b|\bday[- ]to[- ]day\b/i;

const NICE_LINE = /\b(is|are|would be|will be|as|considered)\s+(an?\s+)?(big |strong |huge |definite |added |distinct )?(plus|bonus|advantage|advantageous|preferred|desirable|nice to have|good to have|optional)\b|\b(nice|good)[- ]to[- ]have\b|\bpreferred\b|\bbonus points?\b|\bdesirable\b|\b(a|added) plus\b/i;

/** "SQL, ideally PostgreSQL": only what follows is optional. */
const NICE_AFTER = /\b(ideally|preferably)\b/i;

export interface Line { text: string; section: Section; start: number }

const bullet = /^\s*(?:[-*\u2022\u25cf\u25aa\u2013\u00b7]|\d{1,2}[.)])\s+/;

/** Splits a job ad into lines and says which part of the ad each belongs to. */
export function readSections(ad: string): Line[] {
  const lines: Line[] = [];
  let section: Section = 'intro';
  let start = 0;
  for (const line of ad.split('\n')) {
    const plain = line.replace(bullet, '').replace(/[*_#`]+/g, '').trim();
    const colon = plain.indexOf(':');
    // "Good to have: Docker, Redis" is a heading and its content on one line.
    const label = colon > 0 && colon <= 45 ? plain.slice(0, colon) : plain;
    const looksLikeHeading = label.length <= 70 && label.split(/\s+/).length <= 10 && !/[.,;]$/.test(label)
      && (colon > 0 && colon <= 45 || !bullet.test(line)) && plain !== '';
    let own: Section | undefined;
    if (looksLikeHeading || (bullet.test(line) && niceHeading(plain))) {
      const found: Section | undefined = niceHeading(label) ? 'nice'
        : SKIP_HEAD.test(label) || ABOUT_HEAD.test(label) ? 'skip'
        : MUST_HEAD.test(label) ? 'must' : undefined;
      const alone = label === plain || colon === plain.length - 1;
      // A bullet's label describes that bullet only.
      // A copied heading can carry a bullet too: "- Nice-to-have skills".
      if (found === 'nice' && alone && label.split(/\s+/).length <= 4) section = found;
      else if (found && bullet.test(line)) own = found === 'nice' ? 'nice' : undefined;
      else if (found && (alone || label.split(/\s+/).length <= 6)) section = found;
    }
    lines.push({ text: line, section: own ?? section, start });
    start += line.length + 1;
  }
  // No headings at all, as in a short pasted paragraph: read everything.
  if (!lines.some((l) => l.section === 'must' || l.section === 'nice')) {
    for (const l of lines) if (l.section === 'intro') l.section = 'must';
  }
  return lines;
}

export interface Option {
  /** Undefined for a skill Terminus doesn't cover. */
  id?: string;
  /** How the ad writes it. */
  text: string;
  near: boolean;
  /** In a usual job list: more specific stops that count as this one. */
  broad?: string[];
}

/** One thing the ad asks for. With several options, any one of them is enough. */
export interface Need {
  options: Option[];
  must: boolean;
  line: string;
}

const LINK = /^[\s,/()&]*(?:(?:and|or|and\/or)\b)?[\s,/()&]*$/i;
const NEW_PART = /\b(with|including|plus|using|and|on|in|for|via|ideally|preferably)\b/i;
/** The same, with up to two words we don't know in between: "OpenSearch Query DSL, KQL, SPL". */
const LINK_AROUND = /^(?:\s[\w.+#-]+){0,2}\s*,\s*(?:[\w.+#-]+(?:\s[\w.+#-]+)?\s*,\s*)?(?:(?:or|and)\s+)?(?:[\w.+#-]+\s*,?\s*(?:(?:or|and)\s+)?)?$/i;
const EXAMPLES_BEFORE = /(?:\bsuch as|\blike|\be\.?g\.?,?|\bfor example,?|\bfor instance,?|\bone (?:or more )?(?:\([^)]*\) )?(?:of|in)\b[^.;:]{0,60}|\bany (?:one )?(?:of|major)\b[^.;:]{0,60}|\bat least one\b[^.;:]{0,60}|\bone or more\b[^.;:]{0,60}|\beither)\s*[(:]?\s*(?:[\w.+#-]+(?:\s[\w.+#-]+)?,\s*){0,2}$/i;
const SIMILAR_AFTER = /^[\s,)]*(?:or|\/)\s+(?:(?:any|an|a|other|another)\s+)?(?:similar|equivalent|comparable|related|other|another)\b|^[\s,)]*or (?:any|other|another)\b/i;

/** "A degree in Economics or Statistics" names subjects, not skills. */
const DEGREE = /\b(degree|bachelor'?s?|master'?s?|b\.?\s?tech|m\.?\s?tech|b\.?sc|m\.?sc|mba|diploma|ph\.?d|graduates? (in|of|from))\b/i;
/** "Work with the information security team" names people, not a skill. */
const PEOPLE = /^(?:\s+(?:and|&|or)\s+[\w-]+)?\s+(?:teams?|departments?|colleagues|functions?|stakeholders?)\b/i;

/** The same for a list of teams: "partner with SRE, DevOps and Security teams". */
const WITH_PEOPLE = /\b(?:work\w*|collaborat\w*|partner\w*|liais\w*|align\w*)\b[^.;]*\b(?:with|across)\b[^.;]*$/i;
const TEAMS_LATER = /^[\w\s,/&-]{0,90}\bteams?\b/i;

function sentences(line: string): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  let from = 0;
  for (const m of line.matchAll(/(?<!\be\.g|\bi\.e|\betc|\bvs)[.;](?=\s+\p{Lu}|\s*$)/gu)) {
    out.push([from, m.index + 1]);
    from = m.index + 1;
  }
  if (from < line.length) out.push([from, line.length]);
  return out;
}

/** What the ad asks for, in its own order, with repeats merged. */
export function readAd(m: Matcher, ad: string): Need[] {
  const needs: Need[] = [];
  for (const l of readSections(ad.replace(/\r\n?/g, '\n'))) {
    if (l.section === 'intro' || l.section === 'skip') continue;
    const all = findSkills(m, l.text);
    for (const [from, to] of sentences(l.text)) {
      if (DEGREE.test(l.text.slice(from, to).replace(/\bmaster (?!of|in)/gi, ''))) continue;
      const found = all.filter((f) => f.start >= from && f.start < to && !PEOPLE.test(l.text.slice(f.end))
        && !(TEAMS_LATER.test(l.text.slice(f.end, to)) && WITH_PEOPLE.test(l.text.slice(from, f.start))));
      const around = l.text.slice(from, to);
      const wholeLine = l.section === 'nice' || NICE_LINE.test(around.replace(/\([^)]*\)/g, (x) => ' '.repeat(x.length)));
      const after = NICE_AFTER.exec(around);
      const isNice = (f: Found) => {
        if (wholeLine || (after && f.start > from + after.index)) return true;
        // "Linux (Ubuntu preferred)" makes only the bracket optional.
        const open = l.text.lastIndexOf('(', f.start), close = l.text.indexOf(')', f.end);
        return open >= from && close > 0 && !l.text.slice(open, f.start).includes(')') && NICE_LINE.test(l.text.slice(open, close + 1));
      };
      // Skills joined only by commas, slashes, "and" or "or" belong to one list.
      const chains: Found[][] = [];
      for (const f of found) {
        const chain = chains.at(-1);
        const last = chain?.at(-1);
        const between = last ? l.text.slice(last.end, f.start) : '';
        if (chain && last && (f.start < last.end || LINK.test(between) || LINK_AROUND.test(between))) chain.push(f);
        else chains.push([f]);
      }
      for (const chain of chains) {
        const first = chain[0]!, last = chain.at(-1)!;
        const joins = chain.map((f, i) => (i ? l.text.slice(chain[i - 1]!.end, f.start) : ''));
        const or = joins.map((j) => /\bor\b/i.test(j));
        const examples = !or.includes(true) && EXAMPLES_BEFORE.test(l.text.slice(from, first.start));
        const allOr = or.at(-1) || SIMILAR_AFTER.test(l.text.slice(last.end, to)) || (examples && !/\band\b/i.test(joins.at(-1)!));
        // "Tools such as Burp Suite, Metasploit and AWS" wants them all, but three clouds means any cloud.
        const swap = (a?: string, b?: string) => !!a && !!b && m.swaps.some((x) => x.includes(a) && x.includes(b));
        const line = l.text.replace(bullet, '').trim();
        // "A, B or C" is one choice. In "A or B, C and D" and "A/B, C", only the pair is.
        const groups: Array<{ options: Option[]; nice: boolean }> = [];
        chain.forEach((f, i) => {
          const { id, text, near } = f;
          const o = { id, text, near };
          // "Python, with Django or FastAPI": the choice starts after "with".
          const joined = allOr && (or[i] || !NEW_PART.test(joins[i]!));
          if (i && (joined || or[i] || /\//.test(joins[i]!) || joins[i] === '' || (examples && swap(chain[i - 1]!.id, id)))) groups.at(-1)!.options.push(o);
          else groups.push({ options: [o], nice: isNice(f) });
        });
        for (const g of groups) needs.push({ options: unique(g.options), must: !g.nice, line });
      }
    }
  }
  return merge(needs);
}

const same = (a: Option, b: Option) => (a.id ?? key(a.text)) === (b.id ?? key(b.text));

function unique(options: Option[]): Option[] {
  const out: Option[] = [];
  for (const o of options) {
    const i = out.findIndex((x) => same(x, o));
    if (i < 0) out.push(o);
    else if (out[i]!.near && !o.near) out[i] = o;
  }
  return out;
}

function merge(needs: Need[]): Need[] {
  const out: Need[] = [];
  const mark = (n: Need) => n.options.map((o) => o.id ?? key(o.text)).sort().join('|');
  for (const n of needs) {
    const seen = out.find((x) => mark(x) === mark(n));
    if (!seen) { out.push({ ...n, options: [...n.options] }); continue; }
    if (n.must && !seen.must) { seen.must = true; seen.line = n.line; }
    seen.options = unique([...seen.options, ...n.options]);
  }
  // "Python" on one line already settles "Python, Java or Go" on another.
  return out.filter((n) => n.options.length === 1
    || !out.some((x) => x.options.length === 1 && (x.must || !n.must) && n.options.some((o) => same(o, x.options[0]!) && !o.near)
      // "A language (Go, Java or Python)": the general word doesn't settle its own examples.
      && x.line !== n.line));
}

export interface Has { id: string; text: string; line: string; near: boolean }

/** Skills a résumé names, once each, with the line that names them. */
export function readResume(m: Matcher, resume: string): Has[] {
  const text = resume.replace(/\r\n?/g, '\n');
  const out: Has[] = [];
  for (const f of findSkills(m, text)) {
    if (!f.id) continue;
    const from = text.lastIndexOf('\n', f.start - 1) + 1;
    const next = text.indexOf('\n', f.end);
    const line = text.slice(from, next < 0 ? undefined : next).replace(bullet, '').trim();
    const seen = out.find((x) => x.id === f.id && (!x.near || key(x.text) === key(f.text) || !f.near));
    if (!seen) out.push({ id: f.id, text: f.text, line, near: f.near });
    else if (seen.near && !f.near) Object.assign(seen, { text: f.text, line, near: false });
  }
  return out;
}

/**
 * Does the résumé cover this option? A nearby tool isn't the same skill, so
 * "Looker" answers an ad that says Looker, but not one that says Power BI.
 */
export function covers(have: readonly Has[], o: Option): boolean {
  return !!proof(have, o);
}

/** What in the résumé covers this option. */
export function proof(have: readonly Has[], o: Option): Has | undefined {
  if (!o.id) return undefined;
  return have.find((h) => h.id === o.id && (!h.near || !!o.broad || (o.near && key(h.text) === key(o.text))))
    ?? have.find((h) => !h.near && o.broad?.includes(h.id));
}

export interface RouteTarget { id: string; title: string; hire: string[] }

const PLAIN_TITLE = /\b(engineer|developer|specialist|executive|associate|professional|and|site|the|of)\b/g;

/**
 * Terminus job routes most like the ad, best first. Shared stops count, and so
 * does the job title, when one of the ad's first lines names it.
 */
export function closestRoutes(ad: string, needs: readonly Need[], routes: readonly RouteTarget[], limit = 3): Array<RouteTarget & { shared: number }> {
  const top = ad.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 4).filter((l) => l.length <= 70 && !/[.!?]$/.test(l)).join(' ').toLowerCase();
  const asked = needs.map((n) => n.options.flatMap((o) => (o.id && !o.near ? [o.id] : []))).filter((x) => x.length);
  return routes
    .map((r) => {
      const shared = asked.filter((ids) => ids.some((id) => r.hire.includes(id))).length;
      const words = r.title.toLowerCase().replace(PLAIN_TITLE, ' ').match(/[a-z+#.]{2,}/g) ?? [];
      const named = words.length > 0 && words.every((w) => new RegExp(`(?<![a-z])${escape(w)}(?![a-z])`).test(top));
      return { ...r, shared, named, score: shared / Math.sqrt((asked.length || 1) * (r.hire.length || 1)) + (named ? 0.35 : 0) };
    })
    .filter((r) => r.shared >= (r.named ? 2 : 3))
    .sort((a, b) => b.score - a.score || b.shared - a.shared || a.title.localeCompare(b.title))
    .slice(0, limit)
    .map(({ score: _score, named: _named, ...r }) => r);
}
