/**
 * Links for the Repos section. Kept apart from the pages so the rules about
 * Plumb live in one place.
 */
import type { Repo, RepoTopic } from './schema';

export const PLUMB = 'https://shivemn.github.io/Plumb/';
/** The languages Plumb can read today (see its README). */
export const PLUMB_LANGUAGES = new Set(['Python', 'Java', 'JavaScript', 'TypeScript']);

export const githubUrl = (r: Repo) => `https://github.com/${r.repo}`;

/** A start path on GitHub. A path ending in / is a folder. */
export const startUrl = (r: Repo, path: string) =>
  `${githubUrl(r)}/${path.endsWith('/') ? 'tree' : 'blob'}/HEAD/${path.replace(/\/$/, '').split('/').map(encodeURIComponent).join('/')}`;

/**
 * Whether to offer "Explain it with Plumb". Only code is worth explaining, and
 * only in a language Plumb reads; for other code the page says which language it
 * can't read yet rather than linking to something that won't work.
 */
export function plumbFor(r: Repo): { href: string } | { unsupported: string } | null {
  if (r.kind !== 'code') return null;
  if (!PLUMB_LANGUAGES.has(r.language)) return { unsupported: r.language };
  return { href: `${PLUMB}?repo=${encodeURIComponent(r.repo)}` };
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const monthName = (ym: string) => `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;

export const KIND_LABEL = { code: 'Code to read', guide: 'Course or guide', list: 'Reading list' } as const;

/** Filter options for the catalogue: the kinds, plus repos that replace a paid tool. */
export const SWAP_LABEL = 'Replaces a paid tool';
export const repoTypes = (r: Repo) => r.swap ? `${r.kind} swap` : r.kind;

export const repoAnchor = (repo: string) => 'repo-' + repo.replace('/', '-');

export function repoTerms(topic: RepoTopic, repo: Repo) {
  return [topic.title, topic.summary, repo.repo, repo.language, KIND_LABEL[repo.kind], repo.learn,
    ...(repo.swap ? ['Instead of ' + repo.swap] : []),
    ...repo.start.flatMap(file => [file.path, file.note])].join(' ');
}
