import { createHash } from 'node:crypto';
// Small helpers shared by pages. Build time only.
import { loadContent } from './content';
import type { ConceptNode } from './graph';
import { monthName } from './repos';
import type { Content } from './schema';

let cached: Content | undefined;
export function content(): Content {
  return (cached ??= loadContent());
}

/** "A", "A and B", "A, B and C" */
export function listOf(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** Only the fields the planner needs in the browser. Keeps the page small. */
export function plannerNodes(c: Content): ConceptNode[] {
  return c.concepts.map(({ id, title, area, hours, requires, recommends, kind, skipLabel }) => ({
    id, title, area, hours, requires, recommends, kind, ...(skipLabel ? { skipLabel } : {}),
  }));
}

export function title(c: Content, id: string): string {
  return c.concepts.find((x) => x.id === id)?.title ?? id;
}

/**
 * "Already working as" choices for the planner: switching from one job to
 * another. The planner leaves out each job's hiring and first-year lists and
 * everything under them.
 */
export function jobStarts(c: Content): Array<{ id: string; title: string; knows: string[] }> {
  return c.roles
    .filter((r) => r.kind !== 'exam')
    .map((r) => ({ id: `role:${r.id}`, title: r.title, knows: [...r.tiers.hire, ...r.tiers.firstYear] }));
}

// One Vite chunk shared by the home preview, role pages and tool pages.
// Keep only the first-year and hire targets. Walk prerequisites on selection.
export function plannerData(c: Content) {
  return {
    concepts: plannerNodes(c),
    jobs: jobStarts(c),
    backgrounds: c.backgrounds,
    roles: Object.fromEntries(c.roles.map(r => [r.id, {
      title: r.title, hire: r.tiers.hire, base: !r.variantOf && r.kind !== 'exam',
    }])),
  };
}

/**
 * The usual ask for every job title, and how well it's backed. Read by the
 * match page, which gets the hiring list itself from plannerData.
 */
export function usualJobs(c: Content): Array<{ id: string; title: string; first: string[]; checked: boolean; basis: string; note?: string }> {
  const byId = new Map(c.roles.map((r) => [r.id, r]));
  return c.roles.filter((r) => r.kind !== 'exam').map((r) => {
    const base = r.variantOf ? byId.get(r.variantOf) : undefined;
    const e = r.evidence ?? base?.evidence;
    const from = e && `${e.postings} ${e.region.startsWith('Global') ? "listings on companies' own job boards worldwide" : 'entry-level Naukri listings'} in ${monthName(e.collected)}`;
    const basis = !e ? "This list is a draft. We haven't checked it against job listings yet."
      : r.evidence || !base ? `This list was checked against ${from}.`
      : `This list builds on ${base.title}, which was checked against ${from}.`;
    return { id: r.id, title: r.title, first: r.tiers.firstYear, checked: !!e, basis, ...(r.evidence?.note ? { note: r.evidence.note } : {}) };
  });
}

let version: string | undefined;
/** Refresh cached JSON when the underlying content changes. */
export function dataVersion() {
  return version ??= createHash('sha256').update(JSON.stringify(content())).digest('hex').slice(0, 12);
}
