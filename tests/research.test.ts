import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkContent, loadContent } from '../src/lib/content';
import { guidesFor, paperAnchor, papersFor, researchLinks } from '../src/lib/research';

const c = loadContent();
const guides = Object.entries(c.research);

describe('research guides', () => {
  it('has the machine learning guide', () => {
    expect(guides.map(([id]) => id)).toContain('machine-learning');
  });

  it.each(guides)('%s: the script exists, and prints the columns the page shows', (_, guide) => {
    const file = join('content/research', guide.reproduction.file);
    expect(existsSync(file)).toBe(true);
    // Every share in the table is one the script runs, in the same order.
    const shares = readFileSync(file, 'utf8').match(/for share in \[([^\]]+)\]/)![1]!.split(',').map((x) => `${Number(x) * 100}%`);
    expect(guide.reproduction.results.rows.map((r) => r[0])).toEqual(shares);
    for (const row of guide.reproduction.results.rows) {
      expect(row).toHaveLength(guide.reproduction.results.columns.length);
      for (const cell of row.slice(1)) expect(cell).toMatch(/^\d+\.\d ± \d+\.\d$/);
    }
  });

  it.each(guides)('%s: no link is listed twice under different names', (_, guide) => {
    const names = new Map<string, Set<string>>();
    for (const l of researchLinks(guide)) names.set(l.url, (names.get(l.url) ?? new Set()).add(l.id));
    // Two steps can use one guide, but a paper and its reply must differ.
    for (const p of guide.papers) expect(p.reply.url, p.id).not.toBe(p.url);
    for (const p of guide.papers) expect([...names.get(p.url)!], p.url).toHaveLength(1);
  });

  it('finds the papers for a topic and the guides for a job', () => {
    expect(papersFor(c.research, 'cnns').map((x) => x.paper.id)).toEqual(['resnet', 'batch-normalisation']);
    expect(papersFor(c.research, 'sql')).toEqual([]);
    expect(guidesFor(c.research, 'ml-research-engineer').map((x) => x.field)).toEqual(['machine-learning']);
    expect(paperAnchor('resnet')).toBe('paper-resnet');
  });

  it('reports a stop, job, exam or worked paper that does not exist', () => {
    const [id, guide] = guides[0]!;
    const broken = {
      ...guide,
      before: ['no-stop'],
      jobs: ['no-job'],
      worked: { ...guide.worked, paper: 'no-paper' },
      india: [{ ...guide.india[0]!, exams: ['ml-research-engineer'] }],
    };
    const problems = checkContent({ ...c, research: { [id]: broken } }).join('\n');
    for (const x of ['unknown stop "no-stop"', 'unknown job "no-job"', '"no-paper" isn\'t on the list', 'unknown exam "ml-research-engineer"']) expect(problems).toContain(x);
  });
});
