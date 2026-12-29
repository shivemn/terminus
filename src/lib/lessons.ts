import type { Exercise, LessonSet } from './schema';

/** How a tick is remembered. The address if it has one, so a reworded title keeps its tick. */
export const exerciseId = (x: Pick<Exercise, 'url' | 'by' | 'title'>) => x.url ?? `${x.by}: ${x.title}`;

/** Where a lesson sits on the page, e.g. #lesson-subqueries-and-ctes. */
export const lessonAnchor = (topic: string) => 'lesson-' + topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Every link in a set of lessons, for the monthly link check. */
export function lessonLinks(set: LessonSet): { id: string; url: string }[] {
  const exercises = [...set.lessons.flatMap((l) => l.practise), ...set.interview.questions];
  return [
    ...set.lessons.flatMap((l) => [...l.read, l.watch]).map((x) => ({ id: x.title, url: x.url })),
    ...exercises.flatMap((x) => (x.url ? [{ id: x.title, url: x.url }] : [])),
  ];
}
