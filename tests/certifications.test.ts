import { describe, expect, it } from 'vitest';
import { checkContent, loadContent } from '../src/lib/content';
import { certificationGroups, certificationsFor, certificationTerms, feeLabels } from '../src/lib/certifications';
import { certificationSchema } from '../src/lib/schema';
import { normalise } from '../src/lib/search';

const c = loadContent();
const list = c.certifications;
const first = list[0];
const issues = (changed: typeof first) => checkContent({ ...c, certifications: [changed, ...list.slice(1)] });

describe('certification catalogue', () => {
  it('covers each credential once and keeps free options first on role pages', () => {
    expect(certificationGroups(list).flatMap(g => g.items.map(x => x.id)).sort()).toEqual(list.map(x => x.id).sort());
    for (const role of c.roles) {
      const matches = certificationsFor(role, list);
      const route = role.variantOf ?? role.id;
      expect(matches.map(x => x.id).sort()).toEqual(list.filter(x => x.routes.includes(route)).map(x => x.id).sort());
      const flags = matches.map(x => x.cost !== 'free');
      expect(flags).toEqual([...flags].sort());
    }
  });

  it('makes specialised titles and the actual study topics searchable', () => {
    const variant = c.roles.find(x => x.id === 'python-developer')!;
    const matches = certificationsFor(variant, list);
    expect(matches.length).toBeGreaterThan(0);
    for (const x of matches) {
      const terms = normalise(certificationTerms(x, c.roles));
      expect(terms).toContain(normalise(variant.title));
      for (const id of x.topics) expect(terms).toContain(normalise(id));
    }
  });

  it('separates exam fees, subscriptions, programmes and free assessments', () => {
    for (const cost of Object.keys(feeLabels)) expect(list.some(x => x.cost === cost)).toBe(true);
    expect(list.find(x => x.id === 'nptel')?.cost).toBe('exam');
    expect(list.find(x => x.id === 'google-it-support')?.cost).toBe('subscription');
    expect(issues({ ...first, cost: 'free', price: 'Paid assessment' })).toContainEqual(expect.stringContaining('free offer'));
  });

  it('rejects unsafe issuer links and incomplete learning material', () => {
    for (const change of [{ url: 'http://example.org' }, { feeUrl: 'javascript:void(0)' }, { topics: ['sql'] }, { answer: '  ' }, { question: '  ' }]) {
      expect(certificationSchema.safeParse({ ...first, ...change }).success).toBe(false);
    }
  });

  it('rejects invalid or repeated topics and misdirected job links', () => {
    expect(issues({ ...first, topics: ['sql', 'sql'] })).toContainEqual(expect.stringContaining('Duplicate'));
    expect(issues({ ...first, topics: ['sql', 'unknown-topic'] })).toContainEqual(expect.stringContaining('unknown study topic'));
    for (const id of ['python-developer', 'gate-cs', 'no-such-job']) {
      expect(issues({ ...first, routes: [id] })).toContainEqual(expect.stringContaining('base job route'));
    }
    expect(issues({ ...first, question: list[1].question })).toContainEqual(expect.stringContaining('Duplicate certification question'));
  });
});
