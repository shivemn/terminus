// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// Where the site is served, for canonical links, share previews and the sitemap. By default
// that's the root of the Cloudflare Pages project "terminus-317". The GitHub Pages build sets
// SITE_URL=https://shivemn.github.io and BASE_PATH=/terminus (see .github/workflows/pages.yml).
const site = process.env.SITE_URL || 'https://terminus-317.pages.dev';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  integrations: [react(), sitemap({ filter: (page) => !page.endsWith('/404/') })],
});
