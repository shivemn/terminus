/**
 * The Topics page: every study topic and project, by subject. Tools have their
 * own page, so they are left out here.
 */
import type { Concept, Content } from './schema';
import { stopDetails } from './stops';

/** Filter options. An entry can match several. */
export const TOPIC_TYPES = {
  topic: 'Topics only', project: 'Projects only', start: 'No prerequisites',
  short: 'Up to 10 hours', watch: 'Has a video course', practice: 'Has practice',
} as const;

export function topicAreas(c: Content) {
  const picks = new Map(stopDetails(c).map((d) => [d.id, d.picks]));
  const entry = (x: Concept) => {
    const project = x.kind === 'project';
    const types = [
      project ? 'project' : 'topic',
      !x.requires.length && 'start',
      x.hours <= 10 && 'short',
      !!picks.get(x.id)?.watch && 'watch',
      !!picks.get(x.id)?.practice && 'practice',
    ].filter(Boolean).join(' ');
    const title = x.title.replace(/^Project: (.)/, (_, first: string) => first.toUpperCase());
    const terms = [x.title, x.summary, ...x.covers.flatMap((t) => [t.topic, t.detail])].join(' ');
    return { id: x.id, title, summary: x.summary, hours: x.hours, first: x.requires, types, terms };
  };
  return c.areas
    .map((a) => {
      const here = c.concepts.filter((x) => x.area === a.id);
      return {
        id: a.id,
        title: a.title,
        topics: here.filter((x) => x.kind !== 'tool' && x.kind !== 'project').map(entry),
        projects: here.filter((x) => x.kind === 'project').map(entry).sort((p, q) => p.hours - q.hours),
      };
    })
    .filter((a) => a.topics.length + a.projects.length > 0);
}
