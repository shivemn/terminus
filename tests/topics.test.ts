import { describe, expect, it } from 'vitest';
import { loadContent } from '../src/lib/content';
import { TOPIC_TYPES, topicAreas } from '../src/lib/topics';

const c = loadContent();
const areas = topicAreas(c);
const entries = areas.flatMap((a) => [...a.topics, ...a.projects]);

describe('Topics', () => {
  it('lists every stop that is not a tool, once', () => {
    const wanted = c.concepts.filter((x) => x.kind !== 'tool').map((x) => x.id).sort();
    expect(entries.map((e) => e.id).sort()).toEqual(wanted);
  });

  it('only uses filters the page offers, and every filter finds something', () => {
    const used = new Set(entries.flatMap((e) => e.types.split(' ')));
    expect([...used].sort()).toEqual(Object.keys(TOPIC_TYPES).sort());
  });

  it('puts short projects first and drops the "Project:" prefix', () => {
    for (const a of areas) {
      const hours = a.projects.map((p) => p.hours);
      expect(hours).toEqual([...hours].sort((x, y) => x - y));
      expect(a.projects.some((p) => p.title.startsWith('Project:'))).toBe(false);
    }
  });
});
