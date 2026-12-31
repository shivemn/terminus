import { describe, expect, it } from 'vitest';
import { compact, normalise, search, type SearchDoc } from '../src/lib/search';
import { loadContent } from '../src/lib/content';

const c = loadContent();
const resources = new Map(c.resources.map((r) => [r.id, r]));
const docs: SearchDoc[] = c.concepts.map((x) => ({
  id: x.id,
  title: x.title,
  area: x.area,
  summary: x.summary,
  sources: x.resources.map((s) => { const r = resources.get(s.resource)!; return `${r.title} ${r.short ?? ''} ${r.author}`; }).join(' '),
}));
const top = (q: string) => search(docs, q)[0]?.doc.id;

describe('search', () => {
  it('ranks title matches first', () => {
    expect(top('graph')).toBe('graph-algorithms');
    expect(top('dynamic')).toBe('dynamic-programming');
  });

  it('finds concepts by the resources that teach them', () => {
    expect(search(docs, 'three easy pieces').map((h) => h.doc.id)).toContain('concurrency');
    // Strang wrote the linear algebra lectures and co-wrote the OpenStax calculus books.
    expect(search(docs, 'strang').map((h) => h.doc.id)).toEqual(expect.arrayContaining(['linear-algebra', 'calculus']));
    expect(search(docs, 'ostep').map((h) => h.doc.id)).toContain('file-systems');
    expect(search(docs, '6.006')).not.toEqual([]);
  });

  it('needs every word to match', () => {
    expect(search(docs, 'graph zebra')).toEqual([]);
  });

  it('ignores case, accents and punctuation', () => {
    expect(normalise('  Big-O, Running  TIME ')).toBe('big o running time');
    expect(top('BIG-o')).toBe('complexity-analysis');
  });

  it('gives the same results from the compact index', () => {
    const small = docs.map(compact);
    const rows = (d: SearchDoc[], q: string) => search(d, q, 50).map((h) => [h.doc.id, h.score]);
    const words = new Set(docs.flatMap((d) => normalise(`${d.sources} ${d.summary}`).split(' ')).filter(Boolean));
    const queries = [...words].filter((_, i) => i % 12 === 0).flatMap((w) => [w, w.slice(0, 3), w + ' learning']);
    for (const q of [...queries, 'three easy pieces', '6.006', 'mit algorithms']) expect(rows(small, q)).toEqual(rows(docs, q));
  });

  it('returns nothing for an empty query', () => {
    expect(search(docs, '   ')).toEqual([]);
  });
});

it('prioritises exact titles over longer matching names even after repeated searches', () => {
  const entries = ['JavaScript', 'Java'].map(title => ({ id:title, title, area:'', summary:'', sources:'' }));
  expect(search(entries, 'javascript')[0]?.doc.title).toBe('JavaScript');
  expect(search(entries, 'JAVA')[0]?.doc.title).toBe('Java');
});

it('puts a paper first when you type the short name it is known by', () => {
  const paper = { id: 'paper-raft', title: 'In Search of an Understandable Consensus Algorithm', area: '', summary: '', sources: 'raft paper', href: '/concepts/distributed-systems#paper-raft' };
  const other = { id: 'x', title: 'All File Systems: Crafting Applications', area: '', summary: '', sources: '' };
  expect(search([other, paper], 'raft')[0]?.doc.id).toBe('paper-raft');
});
