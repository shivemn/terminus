import { describe, expect, it } from 'vitest';
import { loadContent } from '../src/lib/content';
import { PLUMB_LANGUAGES, plumbFor, repoTerms, repoTypes, startUrl } from '../src/lib/repos';

const c = loadContent();
const repos = c.repoShelves.flatMap((s) => s.topics.flatMap((t) => t.repos));

describe('repos', () => {
  it('lists each repo once', () => {
    const names = repos.map((r) => r.repo.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });

  it('offers Plumb only for code in a language it reads', () => {
    for (const r of repos) {
      const p = plumbFor(r);
      if (r.kind !== 'code') expect(p).toBeNull();
      else if (PLUMB_LANGUAGES.has(r.language)) expect(p && 'href' in p && p.href).toContain(encodeURIComponent(r.repo));
      else expect(p).toEqual({ unsupported: r.language });
    }
  });

  it('links folders as trees and files as blobs', () => {
    const r = repos[0]!;
    expect(startUrl(r, 'src/')).toBe(`https://github.com/${r.repo}/tree/HEAD/src`);
    expect(startUrl(r, 'README.md')).toBe(`https://github.com/${r.repo}/blob/HEAD/README.md`);
    expect(startUrl(r, 'SQL Injection/README.md')).toBe(`https://github.com/${r.repo}/blob/HEAD/SQL%20Injection/README.md`);
  });

  it('finds a repo by the paid tool it replaces', () => {
    let swaps = 0;
    for (const t of c.repoShelves.flatMap((s) => s.topics)) for (const r of t.repos) {
      expect(repoTypes(r).split(' ').includes('swap')).toBe(!!r.swap);
      if (!r.swap) continue;
      swaps++;
      expect(repoTerms(t, r)).toContain('Instead of ' + r.swap);
    }
    expect(swaps).toBeGreaterThanOrEqual(100);
  });
});
