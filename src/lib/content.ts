/**
 * Loads content/*.yaml, checks it against the schema, then checks the things a
 * schema can't: references between files, prerequisite cycles, free resources.
 * Runs at build time only (uses the filesystem).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import {
  areaSchema,
  LEVELS,
  backgroundSchema,
  conceptSchema,
  familySchema,
  resourceSchema,
  roleSchema,
  toolGroupSchema,
  toolGuideSchema,
  practiceGroupSchema,
  jobSitesSchema,
  interviewSchema,
  certificationSchema,
  designSchema,
  repoShelfSchema,
  variantSchema,
  type Role,
  type Variant,
  startupsSchema,
  skillNamesSchema,
  lessonSetSchema,
  researchSchema,
  topicPaperSchema,
  EXERCISE_LEVELS,
  type Content,
} from './schema';
import { exerciseId } from './lessons';
import { START_WITH, designStops, diagramProblems } from './designs';
import { examDrills } from './exams';
import { reading } from './reading';
import { repoAnchor } from './repos';
import { findCycle } from './graph';

export class ContentError extends Error {
  constructor(public readonly problems: string[]) {
    super(`Content has ${problems.length} problem(s):\n  - ${problems.join('\n  - ')}`);
  }
}

function readYaml(file: string): unknown {
  return parse(readFileSync(file, 'utf8'));
}

function parseList<T>(schema: z.ZodType<T>, data: unknown, file: string, problems: string[]): T[] {
  const result = z.array(schema).safeParse(data);
  if (result.success) return result.data;
  for (const issue of result.error.issues) {
    problems.push(`${file}: ${issue.path.join('.') || '(root)'}: ${issue.message}`);
  }
  return [];
}

function parseOne<T>(schema: z.ZodType<T>, data: unknown, file: string, problems: string[]): T | undefined {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  for (const issue of result.error.issues) problems.push(`${file}: ${issue.path.join('.') || '(root)'}: ${issue.message}`);
  return undefined;
}

/** Checks everything a schema can't. Returns a list of problems (empty = valid). */
export function checkContent(c: Content): string[] {
  const problems: string[] = [];
  const conceptIds = new Set<string>();
  const resourceById = new Map(c.resources.map((r) => [r.id, r]));

  const dupes = (kind: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) problems.push(`Duplicate ${kind} id "${id}"`);
      seen.add(id);
    }
  };
  dupes('area', c.areas.map((x) => x.id));
  dupes('concept', c.concepts.map((x) => x.id));
  dupes('resource', c.resources.map((x) => x.id));
  dupes('background', c.backgrounds.map((x) => x.id));
  dupes('family', c.families.map((x) => x.id));
  dupes('role', c.roles.map((x) => x.id));
  dupes('tool group', c.toolGroups.map((x) => x.id));
  dupes('tool (on the tools page)', c.toolGroups.flatMap((g) => g.tools));
  for (const x of c.concepts) conceptIds.add(x.id);

  const areaIds = new Set(c.areas.map((a) => a.id));
  for (const concept of c.concepts) {
    if (!areaIds.has(concept.area)) problems.push(`Concept "${concept.id}" is in unknown area "${concept.area}"`);
    for (const p of [...concept.requires, ...concept.recommends]) {
      if (!conceptIds.has(p)) problems.push(`Concept "${concept.id}" refers to unknown concept "${p}"`);
      if (p === concept.id) problems.push(`Concept "${concept.id}" lists itself as a prerequisite`);
    }
    for (const s of concept.resources) {
      if (!resourceById.has(s.resource)) {
        problems.push(`Concept "${concept.id}" refers to unknown resource "${s.resource}"`);
      }
      // Nothing goes live unchecked: every section must be opened and confirmed first.
      if (!s.verified) {
        problems.push(`Concept "${concept.id}" uses "${s.resource}" without verified: true. Open it, confirm the locator, then mark it`);
      }
    }
    const hasFreePrimary = concept.resources.some(
      (s) => s.role === 'primary' && resourceById.get(s.resource)?.free,
    );
    if (!hasFreePrimary) problems.push(`Concept "${concept.id}" has no free primary resource`);
    if (concept.kind === 'project' && !concept.brief) problems.push(`Project "${concept.id}" has no brief`);
    if (concept.kind !== 'project' && concept.brief) problems.push(`Concept "${concept.id}" has a brief but isn't a project`);
    if (concept.kind !== 'project' && concept.covers.length < 4) problems.push(`Stop "${concept.id}" should list at least 4 things it covers`);
  }

  const byId = new Map(c.concepts.map((x) => [x.id, x]));
  const cycle = findCycle(conceptIds, (id) => (byId.get(id)?.requires ?? []).filter((p) => conceptIds.has(p)));
  if (cycle) problems.push(`Hard prerequisite cycle: ${cycle.join(' → ')}`);

  for (const b of c.backgrounds) {
    for (const k of b.knows) {
      if (!conceptIds.has(k)) problems.push(`Background "${b.id}" refers to unknown concept "${k}"`);
    }
  }
  const familyIds = new Set(c.families.map((f) => f.id));
  for (const r of c.roles) {
    if (r.kind === 'exam' && !examDrills[r.id]) problems.push('Missing exam question for ' + r.id);
    if (r.posting && (r.posting.tagged > r.posting.listings || r.posting.asks.some(a => a.listings > r.posting!.tagged))) {
      problems.push('Invalid listing counts for ' + r.id);
    }
    if (!familyIds.has(r.family)) problems.push(`Role "${r.id}" is in unknown family "${r.family}"`);
    const seen = new Set<string>();
    for (const t of [...r.tiers.hire, ...r.tiers.firstYear, ...r.tiers.extra]) {
      if (!conceptIds.has(t)) problems.push(`Role "${r.id}" refers to unknown concept "${t}"`);
      if (seen.has(t)) problems.push(`Role "${r.id}" lists "${t}" in more than one tier`);
      seen.add(t);
    }
    // Every job ends in something to show, at three levels. Exams are the exception.
    if (r.kind === 'role') {
      if (!r.tiers.hire.some((t) => byId.get(t)?.kind === 'project')) problems.push(`Role "${r.id}" has no project on its hiring list`);
      if (!r.projects) problems.push(`Role "${r.id}" has no project levels`);
      else {
        const ids = LEVELS.map((l) => r.projects![l]);
        for (const l of LEVELS) {
          const p = r.projects[l];
          if (byId.get(p)?.kind !== 'project') problems.push(`Role "${r.id}": its ${l} project "${p}" isn't a project`);
        }
        if (new Set(ids).size !== 3) problems.push(`Role "${r.id}" uses the same project at two levels`);
        const onList = ids.filter((p) => r.tiers.hire.includes(p));
        if (onList.length !== 1) problems.push(`Role "${r.id}" should have exactly one of its level projects on the hiring list, not ${onList.length}`);
        const elsewhere = ids.filter((p) => r.tiers.firstYear.includes(p) || r.tiers.extra.includes(p));
        if (elsewhere.length) problems.push(`Role "${r.id}" lists level projects in later tiers: ${elsewhere.join(', ')}`);
      }
    }
  }
  const tools = new Set(c.toolGroups.flatMap(g => g.tools));
  for (const id of Object.keys(c.toolGuides)) {
    if (!tools.has(id)) problems.push('Guide for unknown tool ' + id);
  }
  for (const g of c.toolGroups) {
    for (const t of g.tools) {
      if (!c.toolGuides[t]) problems.push('Missing tool guide for ' + t);
      const topics = c.concepts.find(x => x.id === t)?.covers ?? [];
      if (!topics.length || topics.some(x => !x.topic.trim() || !x.detail.trim())) problems.push('Incomplete topics for ' + t);
      dupes('topic on ' + t, topics.map(x => x.topic.trim().toLowerCase()));
      if (!conceptIds.has(t)) problems.push(`Tool group "${g.id}" refers to unknown concept "${t}"`);
    }
  }
  dupes('practice group', c.practiceGroups.map((g) => g.id));
  dupes('resource (on the practice page)', c.practiceGroups.flatMap((g) => g.resources));
  const grouped = new Set(c.practiceGroups.flatMap(g => g.resources));
  for (const resource of c.resources) {
    if (resource.medium === 'practice' && !grouped.has(resource.id)) problems.push('Missing practice entry for ' + resource.id);
  }
  for (const g of c.practiceGroups) {
    for (const id of Object.keys(g.drills)) if (!g.resources.includes(id)) problems.push('Unused exercise for ' + id);
    for (const id of g.resources) if (!g.drills[id]) problems.push('Missing exercise for ' + id);
    for (const r of g.resources) {
      const res = resourceById.get(r);
      if (!res) problems.push(`Practice group "${g.id}" refers to unknown resource "${r}"`);
      else if (res.medium !== 'practice') problems.push(`Practice group "${g.id}" lists "${r}", which isn't a practice resource`);
    }
  }
  const roleIds = new Set(c.roles.map((r) => r.id));
  const resourceIds = new Set(c.resources.map((r) => r.id));
  const stopIds = new Set(c.concepts.map((x) => x.id));
  dupes('interview', (c.interviews ?? []).map(x => x.id));
  for (const loop of c.interviews ?? []) {
    dupes(loop.id + ' interview route', loop.routes);
    dupes(loop.id + ' revision topic', loop.revise);
    for (const r of loop.routes) if (!roleIds.has(r)) problems.push(`interviews.yaml: "${loop.id}" names unknown route "${r}"`);
    for (const id of loop.revise) if (!stopIds.has(id)) problems.push(`interviews.yaml: "${loop.id}" revises unknown stop "${id}"`);
    for (const round of loop.rounds)
      for (const id of round.practice) if (!resourceIds.has(id)) problems.push(`interviews.yaml: "${loop.id}" practises with unknown resource "${id}"`);
  }
  dupes('design', (c.designs ?? []).map((x) => x.id));
  if (c.designs?.length) for (const id of START_WITH) {
    if (!c.designs.some(d => d.id === id)) problems.push('Unknown starting design ' + id);
  }
  for (const d of c.designs ?? []) {
    dupes('design ' + d.id + ' flow', d.flows.map(f => f.id));
    for (const problem of diagramProblems(d)) problems.push('design ' + d.id + ' ' + problem);
    for (const st of d.stops) if (!stopIds.has(st)) problems.push(`designs: "${d.id}" uses unknown stop "${st}"`);
    const nodeIds = new Set(d.diagram.nodes.map((n) => n.id));
    const edgeIds = new Set(d.diagram.edges.map((e) => e.id));
    dupes(`design ${d.id} node`, d.diagram.nodes.map((n) => n.id));
    dupes(`design ${d.id} wire`, d.diagram.edges.map((e) => e.id));
    for (const n of d.diagram.nodes) if (n.stop && !stopIds.has(n.stop)) problems.push(`designs: "${d.id}" box "${n.id}" links unknown stop "${n.stop}"`);
    for (const f of d.flows)
      f.steps.forEach((st, i) => {
        if (!st.edges.length && !st.nodes.length) problems.push(`designs: "${d.id}" flow "${f.id}" step ${i + 1} lights up nothing`);
        for (const e of st.edges) if (!edgeIds.has(e)) problems.push(`designs: "${d.id}" flow "${f.id}" step ${i + 1} uses unknown wire "${e}"`);
        for (const n of st.nodes) if (!nodeIds.has(n)) problems.push(`designs: "${d.id}" flow "${f.id}" step ${i + 1} uses unknown box "${n}"`);
      });
    const links = [...d.companies.flatMap((x) => x.links), ...d.numbers.realScale.map((x) => x.source)];
    for (const l of links) if (!l.verified) problems.push(`designs: "${d.id}" links "${l.title}" without verified: true. Open it and check it first`);
  }
  dupes('certification', (c.certifications ?? []).map((x) => x.id));
  const repoTopics = (c.repoShelves ?? []).flatMap((s) => s.topics);
  dupes('repo shelf', (c.repoShelves ?? []).map((s) => s.id));
  dupes('repo topic', repoTopics.map((t) => t.id));
  dupes('repo', repoTopics.flatMap((t) => t.repos.map((r) => r.repo.toLowerCase())));
  for (const t of repoTopics) {
    if (!reading[t.id]?.question.trim() || !reading[t.id]?.answer.trim()) problems.push('Missing reading exercise for ' + t.id);
    dupes(t.id + ' repository anchor', t.repos.map(r => repoAnchor(r.repo)));
    dupes(t.id + ' prerequisite', t.first);
    for (const repo of t.repos) dupes(repo.repo + ' starting path', repo.start.map(s => s.path));
    for (const s of t.first) if (!conceptIds.has(s)) problems.push(`repos.yaml: "${t.id}" names unknown stop "${s}"`);
  }
  const jobRoutes = new Set(c.roles.filter(r => r.kind === 'role' && !r.variantOf).map(r => r.id));
  dupes('certification question', (c.certifications ?? []).map(x => x.question));
  for (const cert of c.certifications ?? []) {
    const label = 'certifications.yaml ' + cert.id;
    dupes(label + ' route', cert.routes);
    dupes(label + ' study topic', cert.topics);
    for (const r of cert.routes) if (!jobRoutes.has(r)) problems.push(label + ' needs a base job route, got ' + r);
    for (const t of cert.topics) if (!conceptIds.has(t)) problems.push(label + ' names unknown study topic ' + t);
    if (cert.cost === 'free' && !/^free\b/i.test(cert.price)) problems.push(label + ' needs an explicit free offer');
  }
  const kinds = new Set(Object.keys(c.startups?.kinds ?? {}));
  for (const [id, s] of Object.entries(c.jobSites)) {
    if (!roleIds.has(id)) problems.push(`job-sites.yaml names unknown role "${id}"`);
    for (const k of s.kinds) if (!kinds.has(k)) problems.push(`job-sites.yaml: "${id}" names unknown startup posting kind "${k}"`);
  }
  problems.push(...lessonProblems(c));
  problems.push(...researchProblems(c), ...paperProblems(c));
  return problems;
}

/** Research guides point at stops, jobs and exams, which all have to exist. */
function researchProblems(c: Content): string[] {
  const problems: string[] = [];
  const stops = new Set(c.concepts.map((x) => x.id));
  const roles = new Map(c.roles.map((r) => [r.id, r]));
  for (const [id, guide] of Object.entries(c.research ?? {})) {
    const label = `research/${id}.yaml`;
    for (const x of [...guide.before, ...guide.papers.flatMap((p) => p.needs)]) if (!stops.has(x)) problems.push(`${label} names unknown stop "${x}"`);
    for (const x of guide.jobs) if (!roles.has(x)) problems.push(`${label} names unknown job "${x}"`);
    for (const x of guide.india.flatMap((w) => w.exams)) if (roles.get(x)?.kind !== 'exam') problems.push(`${label} names unknown exam "${x}"`);
    const papers = guide.papers.map((p) => p.id);
    if (new Set(papers).size !== papers.length) problems.push(`${label} lists a paper twice`);
    if (!papers.includes(guide.worked.paper)) problems.push(`${label}: the worked paper "${guide.worked.paper}" isn't on the list`);
  }
  return problems;
}

/** Papers point at stops that exist, and no paper is listed twice or in a guide as well. */
function paperProblems(c: Content): string[] {
  const problems: string[] = [];
  const stops = new Set(c.concepts.map((x) => x.id));
  const projects = new Set(c.concepts.filter((x) => x.kind === 'project').map((x) => x.id));
  const seen = new Set(Object.values(c.research ?? {}).flatMap((g) => g.papers.flatMap((p) => [`paper ${p.id}`, p.url])));
  for (const p of c.papers ?? []) {
    const label = `papers.yaml: "${p.id}"`;
    for (const x of [...p.topics, ...p.first]) if (!stops.has(x)) problems.push(`${label} names unknown topic "${x}"`);
    for (const x of p.first) if (projects.has(x)) problems.push(`${label} lists the project "${x}" as something to know first`);
    for (const x of p.first) if (p.topics.includes(x)) problems.push(`${label} lists "${x}" as both its topic and something to know first`);
    for (const k of [`paper ${p.id}`, p.url]) {
      if (seen.has(k)) problems.push(`${label} is listed twice, or is already in a research guide`);
      seen.add(k);
    }
  }
  return problems;
}

/** Lessons have to match the stop they teach, and their exercises have to get harder. */
function lessonProblems(c: Content): string[] {
  const problems: string[] = [];
  const tools = new Set(c.toolGroups.flatMap((g) => g.tools));
  for (const [id, set] of Object.entries(c.lessons ?? {})) {
    const label = `lessons/${id}.yaml`;
    const stop = c.concepts.find((x) => x.id === id);
    if (!stop) {
      problems.push(`${label} names no known stop`);
      continue;
    }
    if (!tools.has(id)) problems.push(`${label}: only stops on the tools page can have lessons so far`);
    const topics = set.lessons.map((l) => l.topic);
    if (topics.join('|') !== stop.covers.map((x) => x.topic).join('|')) problems.push(`${label}: lessons must match what the stop covers, in the same order`);
    for (const q of set.checkpoint.questions) if (!topics.includes(q.lesson)) problems.push(`${label}: checkpoint names unknown lesson "${q.lesson}"`);
    const ladders = [...set.lessons.map((l) => ({ at: l.topic, of: l.practise })), { at: 'interview', of: set.interview.questions }];
    for (const { at, of } of ladders) {
      const levels = of.map((x) => EXERCISE_LEVELS.indexOf(x.level));
      if (levels.some((x, i) => i > 0 && x < levels[i - 1]!)) problems.push(`${label}: exercises in "${at}" should get harder, not easier`);
    }
    const titles = ladders.flatMap((l) => l.of.map((x) => exerciseId(x)));
    for (const t of new Set(titles.filter((x, i) => titles.indexOf(x) !== i))) problems.push(`${label}: exercise listed twice: ${t}`);
  }
  return problems;
}

/**
 * Turns job titles into full roles: the route's tiers, minus `drops`, with
 * `adds` on the hiring list. Problems are things a schema can't see.
 */
export function expandVariants(routes: Role[], variants: Variant[], problems: string[]): Role[] {
  const byId = new Map(routes.map((r) => [r.id, r]));
  return variants.flatMap((v): Role[] => {
    const base = byId.get(v.extends);
    if (!base) {
      problems.push(`variants.yaml: "${v.id}" extends unknown route "${v.extends}"`);
      return [];
    }
    if (base.kind === 'exam') problems.push(`variants.yaml: "${v.id}" extends an exam`);
    const all = [...base.tiers.hire, ...base.tiers.firstYear, ...base.tiers.extra];
    for (const d of v.drops) if (!all.includes(d)) problems.push(`variants.yaml: "${v.id}" drops "${d}", which "${base.id}" doesn't have`);
    const dropped = new Set(v.drops);
    const hire = [...new Set([...base.tiers.hire.filter((x) => !dropped.has(x)), ...v.adds])];
    const taken = new Set(hire);
    const keep = (xs: string[]) => xs.filter((x) => !dropped.has(x) && !taken.has(x));
    return [
      {
        id: v.id,
        title: v.title,
        family: base.family,
        kind: 'role',
        summary: v.summary,
        search: v.search,
        tiers: { hire, firstYear: keep(base.tiers.firstYear), extra: keep(base.tiers.extra) },
        ...(base.projects ? { projects: { ...base.projects, ...v.projects } } : {}),
        variantOf: base.id,
      },
    ];
  });
}

/** Every stop needs a name to be matched by, and one name can't mean two stops. */
function nameProblems(c: Content): string[] {
  const out: string[] = [];
  const stops = new Set(c.concepts.filter((x) => x.kind !== 'project').map((x) => x.id));
  for (const id of stops) if (!c.skillNames.skills[id]) out.push(`skill-names.yaml: "${id}" has no names`);
  for (const id of c.skillNames.swaps.flat()) if (!stops.has(id)) out.push(`skill-names.yaml: no stop called "${id}" in swaps`);
  for (const id of [...Object.entries(c.skillNames.broad).flatMap(([k, v]) => [k, ...v]), ...c.skillNames.languages]) if (!stops.has(id)) out.push(`skill-names.yaml: no stop called "${id}" in broad or languages`);
  const owner = new Map<string, string>();
  for (const x of c.skillNames.notCovered) owner.set(x.toLowerCase(), 'notCovered');
  for (const [id, s] of Object.entries(c.skillNames.skills)) {
    if (!stops.has(id)) out.push(`skill-names.yaml: no stop called "${id}"`);
    for (const x of [...(s.names ?? []), ...(s.cased ?? []), ...(s.listed ?? []), ...(s.near ?? [])]) {
      const k = x.toLowerCase().replace(/-/g, ' ');
      const other = owner.get(k);
      if (other && other !== id) out.push(`skill-names.yaml: "${x}" is under both ${other} and ${id}`);
      owner.set(k, id);
    }
  }
  return out;
}

/** Reads and validates the whole content/ folder. Throws ContentError on any problem. */
export function loadContent(root = join(process.cwd(), 'content')): Content {
  const problems: string[] = [];
  const conceptDir = join(root, 'concepts');
  const concepts = readdirSync(conceptDir)
    .filter((f) => f.endsWith('.yaml'))
    .sort()
    .flatMap((f) => parseList(conceptSchema, readYaml(join(conceptDir, f)), `concepts/${f}`, problems));

  const routes = parseList(roleSchema, readYaml(join(root, 'roles.yaml')), 'roles.yaml', problems);
  const variants = parseList(variantSchema, readYaml(join(root, 'variants.yaml')), 'variants.yaml', problems);
  const content: Content = {
    areas: parseList(areaSchema, readYaml(join(root, 'areas.yaml')), 'areas.yaml', problems),
    concepts,
    resources: parseList(resourceSchema, readYaml(join(root, 'resources.yaml')), 'resources.yaml', problems),
    backgrounds: parseList(backgroundSchema, readYaml(join(root, 'backgrounds.yaml')), 'backgrounds.yaml', problems),
    families: parseList(familySchema, readYaml(join(root, 'families.yaml')), 'families.yaml', problems),
    roles: [],
    toolGuides: parseOne(z.record(z.string(), toolGuideSchema), readYaml(join(root, 'tool-guides.yaml')), 'tool-guides.yaml', problems) ?? {},
    toolGroups: parseList(toolGroupSchema, readYaml(join(root, 'tool-groups.yaml')), 'tool-groups.yaml', problems),
    practiceGroups: parseList(practiceGroupSchema, readYaml(join(root, 'practice-groups.yaml')), 'practice-groups.yaml', problems),
    interviews: parseList(interviewSchema, readYaml(join(root, 'interviews.yaml')), 'interviews.yaml', problems),
    certifications: parseList(certificationSchema, readYaml(join(root, 'certifications.yaml')), 'certifications.yaml', problems),
    designs: readdirSync(join(root, 'designs'))
      .filter((f) => f.endsWith('.yaml'))
      .sort()
      .flatMap((f) => parseList(designSchema, [readYaml(join(root, 'designs', f))], `designs/${f}`, problems))
      .map(d => ({ ...d, stops: designStops(d) })),
    lessons: Object.fromEntries(readdirSync(join(root, 'lessons'))
      .filter((f) => f.endsWith('.yaml'))
      .flatMap((f) => {
        const set = parseOne(lessonSetSchema, readYaml(join(root, 'lessons', f)), `lessons/${f}`, problems);
        return set ? [[f.replace(/\.yaml$/, ''), set] as const] : [];
      })),
    research: Object.fromEntries(readdirSync(join(root, 'research'))
      .filter((f) => f.endsWith('.yaml'))
      .flatMap((f) => {
        const guide = parseOne(researchSchema, readYaml(join(root, 'research', f)), `research/${f}`, problems);
        return guide ? [[f.replace(/\.yaml$/, ''), guide] as const] : [];
      })),
    papers: parseList(topicPaperSchema, readYaml(join(root, 'papers.yaml')), 'papers.yaml', problems),
    repoShelves: parseList(repoShelfSchema, readYaml(join(root, 'repos.yaml')), 'repos.yaml', problems),
    jobSites: parseOne(z.record(z.string(), jobSitesSchema), readYaml(join(root, 'job-sites.yaml')), 'job-sites.yaml', problems) ?? {},
    skillNames: parseOne(skillNamesSchema, readYaml(join(root, 'skill-names.yaml')), 'skill-names.yaml', problems)!,
    startups: parseOne(startupsSchema, JSON.parse(readFileSync(join(root, 'startups', 'yc-india.json'), 'utf8')), 'startups/yc-india.json', problems)!,
  };

  content.roles = [...routes, ...expandVariants(routes, variants, problems)];
  if (content.skillNames) problems.push(...nameProblems(content));
  problems.push(...checkContent(content));
  if (problems.length > 0) throw new ContentError(problems);
  return content;
}
