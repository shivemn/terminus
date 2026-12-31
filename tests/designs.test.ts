import { describe, it, expect } from 'vitest';
import { loadContent } from '../src/lib/content';
import { designTerms, diagramProblems, START_WITH } from '../src/lib/designs';
import { designSchema } from '../src/lib/schema';
import { search } from '../src/lib/search';

const { designs } = loadContent();
const design = (id: string) => designs.find(d => d.id === id)!;

describe('Designs', () => {
  it('covers all lessons, their paths and linked topics', () => {
    expect(designs.length).toBeGreaterThanOrEqual(64);
    for (const d of designs) {
      expect(diagramProblems(d)).toEqual([]);
      expect(d.lesson.question.endsWith('?')).toBe(true);
      for (const n of d.diagram.nodes) if (n.stop) expect(d.stops).toContain(n.stop);
    }
    for (const id of START_WITH) expect(design(id)).toBeDefined();
  });

  it('detects a reversed one-way path and a disconnected endpoint', () => {
    const d = structuredClone(design('chat'));
    d.flows[0]!.steps[1]!.reverse = ['gw-msg'];
    d.diagram.edges[0]!.from = 'store';
    expect(diagramProblems(d)).toEqual(expect.arrayContaining([
      'send has invalid reverse traversal gw-msg', 'a-lb does not meet store'
    ]));
    d.diagram.edges[1]!.label = { text: 'a label that runs past the edge', x: d.diagram.width - 20, y: 20, anchor: 'start' };
    expect(diagramProblems(d)).toContain('label cut off ' + d.diagram.edges[1]!.id);
    d.diagram.width = 0;
    expect(designSchema.safeParse(d).success).toBe(false);
  });

  it('keeps the return path to the chat sender connected', () => {
    const d = design('chat');
    for (const index of [4,8]) {
      const s = d.flows[0]!.steps[index]!;
      const path = s.edges.map(id => {
        const e = d.diagram.edges.find(x => x.id === id)!;
        return s.reverse.includes(id) ? [e.to, e.from] : [e.from, e.to];
      });
      expect(path.at(-1)![1]).toBe('phone-a');
      for (let i=1; i<path.length; i++) expect(path[i]![0]).toBe(path[i-1]![1]);
    }
  });

  it('finds a design by its mechanism or scenario', () => {
    const docs = designs.map(d => ({ id: d.id, title: d.title, summary: d.summary, area: '', sources: designTerms(d) }));
    for (const [q, id] of [['sliding window','rate-limiter'],['offline message','chat'],['pending payment','upi-payments']] as const)
      expect(search(docs, q).map(h => h.doc.id)).toContain(id);
  });
});
