/** Turns matched skills into a route: what's known, what's missing, and in what order. */
import { planPath, withPrerequisites, type Index, type Plan } from './graph';
import { covers, type Has, type Need, type SkillNames } from './match';

export interface Row {
  key: string;
  need: Need;
  /** The person has this skill: from the résumé, saved progress, or because they said so. */
  known: boolean;
  /** We worked that out, rather than the person ticking it. */
  auto: boolean;
  /** Which stop to learn, when the ad accepts any of several. */
  pick: string;
}

export interface Known {
  /** Stops behind you already: a degree, and progress saved on this device. */
  before: ReadonlySet<string>;
  have: readonly Has[];
  rules: Pick<SkillNames, 'broad' | 'languages'>;
}

/** This stop teaches Python, so it stands for both "Python" and "can program". */
const PROGRAMMING = 'programming-basics';

/** Knowing Django means Python is behind you too, unless you say it isn't. */
export function knownStops(index: Index, rows: readonly Row[], known: Known): Set<string> {
  const ids = [...known.have.filter((h) => !h.near).map((h) => h.id), ...rows.filter((r) => r.known).map((r) => r.pick)];
  const out = withPrerequisites(index, ids.filter((id) => index.has(id)));
  for (const id of known.before) out.add(id);
  // JavaScript doesn't list programming as a prerequisite, but you can't know it without.
  if (index.has(PROGRAMMING) && known.rules.languages.some((id) => out.has(id))) out.add(PROGRAMMING);
  for (const r of rows) if (!r.known) out.delete(r.pick);
  return out;
}

export function makeRows(index: Index, needs: readonly Need[], known: Known): Row[] {
  const behind = knownStops(index, [], known);
  // Kubernetes on a résumé means Docker is behind you. Java doesn't mean Python is.
  const implied = (id: string) => (id === PROGRAMMING
    ? known.before.has(id) || known.have.some((h) => !h.near && known.rules.broad[id]?.includes(h.id))
    : behind.has(id));
  return needs.flatMap((need): Row[] => {
    const stops = need.options.filter((o) => o.id && index.has(o.id));
    if (!stops.length) return [];
    const got = stops.find((o) => covers(known.have, o)) ?? stops.find((o) => !o.near && implied(o.id!));
    // Any one is enough, so start with the one that is the least work from here.
    const hours = (id: string) => planPath(index, [id], behind).totalHours;
    const pick = got?.id ?? stops.map((o) => ({ id: o.id!, h: hours(o.id!) })).sort((a, b) => a.h - b.h)[0]!.id;
    return [{ key: need.options.map((o) => o.id ?? o.text).join('|'), need, known: !!got, auto: !!got, pick }];
  });
}

/** The usual asks for a job: what gets you hired, then what the first year expects. */
export function usualNeeds(index: Index, hire: readonly string[], firstYear: readonly string[], broad: SkillNames['broad']): Need[] {
  const need = (id: string, must: boolean): Need => ({ options: [{ id, text: index.get(id)!.title, near: false, ...(broad[id] ? { broad: broad[id] } : {}) }], must, line: '' });
  const known = (id: string) => index.has(id);
  return [...hire.filter(known).map((id) => need(id, true)), ...firstYear.filter((id) => known(id) && !hire.includes(id)).map((id) => need(id, false))];
}

export function routeFor(index: Index, rows: readonly Row[], known: Known, includeNice: boolean): Plan {
  const goals = [...new Set(rows.filter((r) => !r.known && (r.need.must || includeNice)).map((r) => r.pick))];
  return planPath(index, goals, knownStops(index, rows, known));
}
