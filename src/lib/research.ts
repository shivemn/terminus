import type { Content, Paper, Research } from './schema';

/** Where a paper sits on its guide, e.g. #paper-resnet. */
export const paperAnchor = (id: string) => `paper-${id}`;

/** The papers that build on a stop, for its topic page. */
export function papersFor(research: Content['research'], stop: string): { field: string; paper: Paper }[] {
  return Object.entries(research).flatMap(([field, guide]) => guide.papers.filter((p) => p.needs.includes(stop)).map((paper) => ({ field, paper })));
}

/** The guides that suit a job. */
export function guidesFor(research: Content['research'], job: string): { field: string; guide: Research }[] {
  return Object.entries(research).filter(([, guide]) => guide.jobs.includes(job)).map(([field, guide]) => ({ field, guide }));
}

/** Every link in a guide, for the monthly link check. */
export function researchLinks(guide: Research): { id: string; url: string }[] {
  const papers = guide.papers.flatMap((p) => [p, p.reply]).flatMap((p) => [
    { id: p.title, url: p.url },
    ...(p.code ? [{ id: `${p.title} (code)`, url: p.code }] : []),
  ]);
  const sources = [
    ...guide.steps.flatMap((s) => s.sources),
    ...guide.reportSources,
    ...guide.share.flatMap((s) => (s.link ? [s.link] : [])),
    ...guide.india.map((w) => w.link),
  ];
  return [...papers, ...sources.map((s) => ({ id: s.title, url: s.url }))];
}
