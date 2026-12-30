import { describe, expect, it } from 'vitest';
import { leftOutText, previewRoute, previewTime } from '../src/lib/preview';
import type { ConceptNode } from '../src/lib/graph';
import { content } from '../src/lib/site';

const chain = (n: number) => Array.from({ length: n }, (_, i) => ({
  id: `s${i}`, title: `Stop ${i}`, hours: 10, requires: i ? [`s${i - 1}`] : [], recommends: [],
})) as unknown as ConceptNode[];

describe('route preview', () => {
  it('shows the first five stops and counts the rest', () => {
    const p = previewRoute(chain(9), ['s8'], new Set());
    expect(p.next.map((s) => s.id)).toEqual(['s0', 's1', 's2', 's3', 's4']);
    expect(p).toMatchObject({ more: 4, leftOut: [], hours: 90 });
  });
  it('shows a sixth stop rather than "1 more stop"', () => {
    const p = previewRoute(chain(6), ['s5'], new Set());
    expect(p.next).toHaveLength(6);
    expect(p.more).toBe(0);
  });
  it('leaves out what is known and what is done', () => {
    const p = previewRoute(chain(4), ['s3'], new Set(['s0']), new Set(['s1']));
    expect(p.next.map((s) => s.id)).toEqual(['s2', 's3']);
    expect(p.leftOut).toEqual(['Stop 0', 'Stop 1']);
    expect(p.hours).toBe(20);
  });
  it('says so when nothing is left', () => {
    const p = previewRoute(chain(1), ['s0'], new Set(['s0']));
    expect(p.next).toEqual([]);
    expect(previewTime(p.hours, 10)).toBe('Nothing left to learn for this one');
    expect(previewTime(170, 10)).toBe('About 4 months at 10 hours a week');
  });
  it('keeps the left-out list short', () => {
    expect(leftOutText(['SQL'], 'Your degree covers')).toBe('SQL. Your degree covers it.');
    expect(leftOutText(['A', 'B', 'C', 'D', 'E'], 'You know')).toBe('A, B, C, D and E. You know them.');
    expect(leftOutText(['A', 'B', 'C', 'D', 'E', 'F'], 'You know')).toBe('A, B, C, D and 2 more. You know them.');
  });
  it('adds up for every job title from the beginning', () => {
    const c = content();
    for (const r of c.roles) {
      const p = previewRoute(c.concepts, r.tiers.hire, new Set());
      expect(p.leftOut, r.id).toEqual([]);
      expect(p.next.length, r.id).toBeGreaterThan(0);
    }
  });
});
