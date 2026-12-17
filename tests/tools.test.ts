import { describe, expect, it } from 'vitest';
import { checkContent, loadContent } from '../src/lib/content';
import { planPath } from '../src/lib/graph';
import { firstSentence, totalHours, relatedTools, toolTerms } from '../src/lib/tools';
import { stopDetails } from '../src/lib/stops';
import { search } from '../src/lib/search';

const c = loadContent();
const ids = c.toolGroups.flatMap(s => s.tools);
const tools = ids.map(id => c.concepts.find(x => x.id === id)!);

describe('Tools', () => {
  it('gives every tool a practical guide and at least one checked free resource', () => {
    expect(Object.keys(c.toolGuides).sort()).toEqual([...ids].sort());
    const details = new Map(stopDetails(c).map(s => [s.id, s]));
    for (const tool of tools) {
      const guide = c.toolGuides[tool.id]!;
      expect(firstSentence(guide.intro)).toMatch(/\.$/);
      expect(guide.question).toMatch(/\?$/);
      expect(guide.exercise).not.toBe(guide.answer);
      expect(Object.values(details.get(tool.id)!.picks).some(p => p.verified && p.free)).toBe(true);
      const related = relatedTools(c, tool);
      expect(related.length).toBeGreaterThan(0);
      expect(related.every(t => t.id !== tool.id && ids.includes(t.id))).toBe(true);
    }
  });

  it('matches the full planner even when branches share prerequisites', () => {
    for (const id of ids) {
      expect(totalHours(c, id)).toBe(planPath(c.concepts, [id], new Set()).totalHours);
    }
  });

  it('rejects missing and orphaned guides', () => {
    const guides = { ...c.toolGuides };
    guides.ghost = guides.git!;
    delete guides.git;
    expect(checkContent({ ...c, toolGuides: guides })).toEqual(expect.arrayContaining([
      'Missing tool guide for git', 'Guide for unknown tool ghost',
    ]));
  });

  it('finds familiar aliases and topics', () => {
    const docs = tools.map(t => ({ ...t, sources: toolTerms(t) }));
    for (const [query, id] of [['golang','go'],['terraform','infrastructure-as-code'],['kafka','messaging'],['pydantic','fastapi'],['c++','cpp']] as const) {
      expect(search(docs, query).map(h => h.doc.id)).toContain(id);
    }
  });
});
