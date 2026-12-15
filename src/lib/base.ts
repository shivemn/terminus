// The path the site is served under: "/" on Cloudflare Pages, "/terminus/" on
// GitHub Pages (set by BASE_PATH at build time, see astro.config.mjs). Every link
// to a page or file on this site goes through withBase, so it works at either.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** withBase('/roles') is "/roles" at the root and "/terminus/roles" under /terminus/. */
export function withBase(path: string): string {
  return BASE + path;
}

export function dataUrl(path: string): string {
  return withBase(path) + '?v=' + document.documentElement.dataset.version;
}
