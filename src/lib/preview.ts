/**
 * The home page's route preview: what's left to learn for a job, and what the
 * starting point already covers. Used once at build time for the example, and
 * again in the browser for the visitor's own ticket.
 */
import { planPath, type ConceptNode } from './graph';
import { duration } from './coaches';
import { sentence } from './text';

export interface PreviewStop {
  id: string;
  title: string;
  hours: number;
}

export interface Preview {
  /** The first stops still to do, in order. */
  next: PreviewStop[];
  /** How many more come after those. */
  more: number;
  /** Titles left out because they're already known or done. */
  leftOut: string[];
  hours: number;
}

const SHOWN = 5;

export function previewRoute(
  concepts: readonly ConceptNode[], hire: string[], known: ReadonlySet<string>, done: ReadonlySet<string> = new Set(),
): Preview {
  const full = planPath(concepts, hire, new Set()).steps;
  const left = planPath(concepts, hire, known).steps.filter((s) => !done.has(s.id));
  const ids = new Set(left.map((s) => s.id));
  // Never hide a single stop behind "1 more stop": it takes the same room.
  const shown = left.length === SHOWN + 1 ? left.length : SHOWN;
  return {
    next: left.slice(0, shown).map(({ id, title, hours }) => ({ id, title, hours })),
    more: Math.max(0, left.length - shown),
    leftOut: full.filter((s) => !ids.has(s.id)).map((s) => s.title),
    hours: left.reduce((sum, s) => sum + s.hours, 0),
  };
}

/** "About 4 months at 10 hours a week". */
export const previewTime = (hours: number, pace: number) =>
  hours > 0 ? `${sentence(duration(hours, pace))} at ${pace} hours a week` : 'Nothing left to learn for this one';

/** "Linear algebra, Probability and Statistics. Your degree covers them." */
export function leftOutText(titles: readonly string[], covers: string): string {
  const max = 4;
  const short = titles.length > max + 1 ? titles.slice(0, max) : [...titles];
  const rest = titles.length - short.length;
  const items = rest ? [...short, `${rest} more`] : short;
  const names = items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
  return `${names}. ${covers} ${titles.length === 1 ? 'it' : 'them'}.`;
}
