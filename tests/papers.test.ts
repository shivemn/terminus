import { describe, expect, it } from 'vitest';
import { checkContent, loadContent } from '../src/lib/content';
import { morePapers, paperShelves, SEARCH_WORDS, topicPapers } from '../src/lib/research';

const c = loadContent();

describe('papers on topic pages', () => {
  it('shows a paper on every topic it names, and nowhere else', () => {
    const raft = c.papers.find((p) => p.id === 'raft')!;
    for (const t of raft.topics) expect(topicPapers(c.papers, t)).toContain(raft);
    expect(topicPapers(c.papers, 'no-topic')).toEqual([]);
  });

  it('lists every paper once on the Research page', () => {
    const listed = paperShelves(c).flatMap((s) => s.papers.map((p) => p.id));
    const all = [...c.papers.map((p) => p.id), ...Object.values(c.research).flatMap((g) => g.papers.map((p) => p.id))];
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed].sort()).toEqual([...all].sort());
  });

  it('keeps a page to a few papers', () => {
    const count = new Map<string, number>();
    for (const t of c.papers.flatMap((p) => p.topics)) count.set(t, (count.get(t) ?? 0) + 1);
    expect([...count].filter(([, n]) => n > 3)).toEqual([]);
  });

  it('leaves no unfinished text', () => {
    for (const p of c.papers) for (const x of [p.title, p.by, p.found, p.read]) expect(x, p.id).not.toMatch(/PENDING|TODO|\s{2}/);
  });

  it('gives the year of every paper', () => {
    for (const p of c.papers) expect(p.by, p.id).toMatch(/\b(19|20)\d\d$/);
  });

  it('searches arXiv for the topic', () => {
    expect(morePapers('networking', 'Networking & TCP')).toBe('https://arxiv.org/search/?searchtype=all&query=Networking%20%26%20TCP');
    // A name that means other things too gets clearer words.
    expect(morePapers('go', 'Go')).toMatch(/query=Go%20programming%20language$/);
    const stops = new Set(c.concepts.map((x) => x.id));
    expect(Object.keys(SEARCH_WORDS).filter((x) => !stops.has(x))).toEqual([]);
  });

  it('shows papers on projects, which nobody has to know first', () => {
    expect(topicPapers(c.papers, 'project-raft-kv').map((p) => p.id)).toContain('raft');
    const problems = checkContent({ ...c, papers: [{ ...c.papers[0]!, first: ['project-raft-kv'] }] }).join('\n');
    expect(problems).toContain('lists the project "project-raft-kv" as something to know first');
  });

  it('reports unknown topics, a paper listed twice and one that already has a guide', () => {
    const p = c.papers[0]!;
    const guided = Object.values(c.research)[0]!.papers[0]!;
    const problems = checkContent({
      ...c,
      papers: [p, { ...p, id: 'copy' }, { ...p, id: 'other', url: 'https://example.com/a', topics: ['no-topic'], first: ['no-topic'] }, { ...p, id: 'guided', url: guided.url }],
    }).join('\n');
    for (const x of ['"copy" is listed twice', 'unknown topic "no-topic"', 'both its topic and something to know first', '"guided" is listed twice, or is already in a research guide']) expect(problems).toContain(x);
  });
});
