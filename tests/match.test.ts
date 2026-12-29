import { describe, expect, it } from 'vitest';
import { loadContent } from '../src/lib/content';
import { indexConcepts } from '../src/lib/graph';
import { buildMatcher, closestRoutes, covers, findSkills, readAd, readResume, readSections } from '../src/lib/match';
import { EXAMPLE_AD, EXAMPLE_RESUME } from '../src/lib/matchExample';
import { maskDetails } from '../src/lib/mask';
import { knownStops, makeRows, routeFor, usualNeeds, type Known } from '../src/lib/matchPlan';

const c = loadContent();
const m = buildMatcher(c.skillNames);
const index = indexConcepts(c.concepts);
const ids = (text: string) => findSkills(m, text).map((f) => f.id);
const asks = (ad: string) => readAd(m, ad).map((n) => `${n.must ? '' : '?'}${n.options.map((o) => o.id ?? o.text).join('|')}`);
const nobody: Known = { before: new Set(), have: [], rules: c.skillNames };

describe('finding skills', () => {
  it('finds every name on the list that can stand alone', () => {
    for (const [id, s] of Object.entries(c.skillNames.skills)) {
      for (const name of [...(s.names ?? []), ...(s.cased ?? [])]) expect(ids(`Worked with ${name}, daily`), name).toContain(id);
      for (const name of s.listed ?? []) expect(ids(`Python, ${name}, Docker`), name).toContain(id);
    }
  });
  it('takes the longest name', () => {
    expect(ids('React Native')).toEqual(['react-native']);
    expect(ids('JavaScript')).toEqual(['javascript']);
    expect(ids('C, C++, C#')).toEqual(['c-and-memory', 'cpp', 'csharp']);
  });
  it('is careful with names that are also words', () => {
    expect(ids('Go above and beyond, and react to change with Python')).toEqual(['programming-basics']);
    expect(ids('You will excel in our R&D team')).toEqual([]);
    expect(ids('Series C startup. C-level exposure.')).toEqual([]);
    expect(ids('Python or Go to build tools')).toEqual(['programming-basics', 'go']);
    expect(ids('Languages: R, Python')).toEqual(['r-lang', 'programming-basics']);
  });
  it('handles plurals, hyphens and curly dashes', () => {
    expect(ids('fine tuning')).toEqual(['fine-tuning']);
    expect(ids('vector DBs and LLMs')).toEqual(['embeddings', 'llm-basics']);
  });
});

describe('reading an ad', () => {
  it('ignores the company blurb and the benefits', () => {
    expect(asks('About us\nWe run on Kafka.\nRequirements\nSQL\nBenefits\nFree Docker stickers')).toEqual(['sql']);
  });
  it('separates required from nice to have', () => {
    expect(asks('Requirements\n- Python\n- Docker is a plus\nGood to have\n- Redis')).toEqual(['programming-basics', '?docker', '?redis']);
    expect(asks('Must have: Java\nGood to have: Kafka')).toEqual(['java', '?messaging']);
    expect(asks('Skills\n- Java\n- Nice-to-have skills\n- Kafka')).toEqual(['java', '?messaging']);
  });
  it("doesn't mistake a skill for a heading", () => {
    expect(asks('Requirements\nDocker preferred\nJava\nKafka is a plus\nSQL, ideally PostgreSQL')).toEqual(['?docker', 'java', '?messaging', 'sql', '?postgresql']);
  });
  it('makes only the bracket optional in "Linux (Docker preferred)"', () => {
    expect(asks('Requirements\nLinux (Docker preferred)')).toEqual(['linux-admin', '?docker']);
  });
  it('treats "A, B or C" as one choice and "A, B and C" as three', () => {
    expect(asks('Skills\nPython, Java or Go')).toEqual(['programming-basics|java|go']);
    expect(asks('Skills\nPython, Java and SQL')).toEqual(['programming-basics', 'java', 'sql']);
    expect(asks('Skills\nAWS or Azure, Docker, and Redis')).toEqual(['aws|azure', 'docker', 'redis']);
    expect(asks('Skills\nPython, with Django or FastAPI')).toEqual(['programming-basics', 'django|fastapi']);
    expect(asks('Skills\nTools such as Metasploit, Nmap and Wireshark')).toEqual(['metasploit', 'nmap', 'wireshark']);
    expect(asks('Skills\nClouds such as AWS, Azure and GCP')).toEqual(['aws|azure|gcp']);
  });
  it('ignores degree subjects and other teams', () => {
    expect(asks('Requirements\nA degree in Economics, Statistics or similar.\nWork with the information security team\nSQL')).toEqual(['sql']);
  });
  it('reads a paragraph with no headings, and survives odd input', () => {
    expect(asks('We need someone who knows SQL and Tableau.')).toEqual(['sql', 'tableau']);
    expect(asks('')).toEqual([]);
    expect(asks('\u0000 \uD83D ((((( ,,,, or or or /// \r\n\r\n')).toEqual([]);
    expect(readSections('a\r\nb')).toHaveLength(2);
  });
  // About 30 KB each, three times the longest real ad we tried. A slow build machine needs the room.
  it('stays quick on a very long paste', () => {
    const t = performance.now();
    readAd(m, `Requirements\n${'Python, Java, foo bar, or SQL and '.repeat(900)}`);
    readAd(m, `Requirements\n${'- word word, word, such as '.repeat(1100)}`);
    expect(performance.now() - t).toBeLessThan(4000);
  });
});

describe('matching a résumé', () => {
  it('keeps the line that proves each skill', () => {
    const have = readResume(m, 'Skills\nPython, SQL\nBuilt a dashboard in Looker');
    expect(have.map((h) => h.id)).toEqual(['programming-basics', 'sql', 'data-visualization', 'bi-tools']);
    expect(have[1]!.line).toBe('Python, SQL');
  });
  it("doesn't let a nearby tool stand in for the one asked for", () => {
    const have = readResume(m, 'Looker');
    expect(covers(have, readAd(m, 'Skills\nPower BI')[0]!.options[0]!)).toBe(false);
    expect(covers(have, readAd(m, 'Skills\nLooker')[0]!.options[0]!)).toBe(true);
  });
});

describe('the route', () => {
  const known: Known = { before: new Set(), have: readResume(m, EXAMPLE_RESUME), rules: c.skillNames };
  const rows = makeRows(index, readAd(m, EXAMPLE_AD), known);
  it('covers the example ad', () => {
    expect(rows.filter((r) => r.need.must && r.known).map((r) => r.pick)).toEqual(['rest-apis', 'programming-basics', 'sql', 'git']);
    expect(rows.find((r) => r.pick === 'docker')!.known).toBe(false);
    expect(rows.some((r) => r.need.options.some((o) => o.id === 'kubernetes' || o.id === 'messaging'))).toBe(false);
  });
  it('puts prerequisites first and leaves out what you know', () => {
    const plan = routeFor(index, rows, known, true);
    const at = new Map(plan.steps.map((s, i) => [s.id, i]));
    for (const s of plan.steps) for (const p of index.get(s.id)!.requires) if (at.has(p)) expect(at.get(p)!).toBeLessThan(at.get(s.id)!);
    expect(at.has('programming-basics')).toBe(false);
    expect(at.has('docker')).toBe(true);
  });
  it('puts a skill back when someone says they don\'t know it', () => {
    const undone = rows.map((r) => (r.pick === 'programming-basics' ? { ...r, known: false } : r));
    expect(knownStops(index, undone, known).has('programming-basics')).toBe(false);
    expect(routeFor(index, undone, known, false).steps.map((s) => s.id)).toContain('programming-basics');
  });
  it('picks the shortest option when any one will do', () => {
    const [row] = makeRows(index, readAd(m, 'Skills\nKubernetes or Git'), nobody);
    expect(row!.pick).toBe('git');
  });
  it('suggests job routes by shared skills and job title', () => {
    const routes = c.roles.filter((r) => r.kind !== 'exam' && !r.variantOf).map((r) => ({ id: r.id, title: r.title, hire: r.tiers.hire }));
    const near = (ad: string) => closestRoutes(ad, readAd(m, ad), routes).map((r) => r.id);
    expect(near('Skills\nSQL')).toEqual([]);
    expect(near(EXAMPLE_AD)[0]).toBe('backend-engineer');
    expect(near('Skills\nSQL, Excel, Tableau, Power BI, statistics, data visualization, Python')).toContain('data-analyst');
  });
});

describe('comparing with the usual job', () => {
  const compare = (role: string, resume: string) => {
    const r = c.roles.find((x) => x.id === role)!;
    const known: Known = { before: new Set(), have: readResume(m, resume), rules: c.skillNames };
    const rows = makeRows(index, usualNeeds(index, r.tiers.hire, r.tiers.firstYear, c.skillNames.broad), known);
    return { missing: rows.filter((x) => !x.known && x.need.must).map((x) => x.pick), route: routeFor(index, rows, known, false).steps.map((x) => x.id), rows };
  };
  it('has every hiring skill for every job title', () => {
    for (const r of c.roles.filter((x) => x.kind !== 'exam')) {
      const needs = usualNeeds(index, r.tiers.hire, r.tiers.firstYear, c.skillNames.broad);
      expect(needs.filter((n) => n.must).map((n) => n.options[0]!.id), r.id).toEqual(r.tiers.hire);
    }
  });
  it('lets a specific tool stand in for a wider skill', () => {
    expect(compare('backend-engineer', 'Built an API in Flask').missing).not.toContain('backend-framework');
    expect(compare('backend-engineer', 'Built an API in Django').missing).not.toContain('backend-framework');
    expect(compare('data-analyst', 'Tableau').missing).not.toContain('bi-tools');
  });
  it("doesn't let that happen when an ad names the tool", () => {
    const known: Known = { before: new Set(), have: readResume(m, 'Tableau'), rules: c.skillNames };
    expect(makeRows(index, readAd(m, 'Skills\nPower BI'), known)[0]!.known).toBe(false);
  });
  it('never sends a React developer back to programming basics', () => {
    expect(compare('frontend-engineer', 'React, TypeScript').route).not.toContain('programming-basics');
  });
  it("doesn't take Java as knowing Python", () => {
    expect(compare('data-analyst', 'Languages: Java').missing).toContain('programming-basics');
    expect(compare('data-analyst', 'Cleaned data with pandas').missing).not.toContain('programming-basics');
  });
  it('asks for everything when there is no résumé', () => {
    expect(compare('data-analyst', '').rows.every((r) => !r.known)).toBe(true);
  });
});

describe('hiding personal details', () => {
  const mask = (x: string) => maskDetails(x).text;
  it('hides emails, phone numbers, links and labelled lines', () => {
    for (const x of ['a.person+cv@example.co.in', '+91 98765 43210', '9876543210', '098765-43210', '(+1) 555-010-0199', 'https://example.com/me', 'www.example.com', 'linkedin.com/in/a-person', 'github.com/aperson']) {
      expect(mask(`Contact ${x} today`), x).toBe('Contact [hidden] today');
    }
    expect(mask('Name: A Person\nAddress: 1 Example Road, Pune 411001\nDate of Birth: 01/02/2003 | Python')).toBe('Name: [hidden]\nAddress: [hidden]\nDate of Birth: [hidden] | Python');
    expect(mask("Father's Name - B Person\nPAN: ABCDE1234F")).toBe("Father's Name - [hidden]\nPAN: [hidden]");
  });
  it('leaves dates, numbers, versions and skills alone', () => {
    for (const x of ['2019 - 2023', '2019-2021 2021-2023', '01.2019 - 03.2021', 'Served 1000000 users', 'Node.js, ASP.NET, Python 3.12', 'CGPA 8.75/10', 'Project name: Tracker', 'PowerShell, GitHub, R&D', 'Address validation service in Go']) {
      expect(maskDetails(x), x).toEqual({ text: x, hidden: 0 });
    }
  });
  it('counts once and changes nothing the second time', () => {
    const once = maskDetails('Email: me@example.com\nPhone: 9876543210');
    expect(once.hidden).toBe(2);
    expect(maskDetails(once.text)).toEqual({ text: once.text, hidden: 0 });
  });
  it('keeps every skill in the example', () => {
    expect(readResume(m, mask(EXAMPLE_RESUME)).map((h) => h.id)).toEqual(readResume(m, EXAMPLE_RESUME).map((h) => h.id));
  });
});
