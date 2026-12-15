/**
 * "Closest jobs from where you are": every route ranked by how much is left
 * to get hired, counting what you've finished and what you already know.
 */
import { neededConcepts, type Index } from './graph';

export interface JobTarget {
  id: string;
  title: string;
  hire: string[];
}

export interface Closest {
  id: string;
  title: string;
  /** Stops still to do. */
  stops: number;
  hours: number;
  /** Stops on the full route that are already behind you. */
  behind: number;
}

export function closestJobs(index: Index, jobs: readonly JobTarget[], have: ReadonlySet<string>, limit = 5): Closest[] {
  return jobs
    .map((j) => {
      const full = neededConcepts(index, j.hire, new Set());
      const left = neededConcepts(index, j.hire, have);
      let hours = 0;
      for (const id of left) hours += index.get(id)!.hours;
      return { id: j.id, title: j.title, stops: left.size, hours, behind: full.size - left.size };
    })
    .filter((j) => j.behind > 0) // only jobs you've actually moved towards
    .sort((a, b) => a.hours - b.hours || a.stops - b.stops || a.title.localeCompare(b.title))
    .slice(0, limit);
}
