// @ts-check
import { defineConfig } from 'astro/config';
import { tsImport } from 'tsx/esm/api';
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
  vite: {
    plugins: [{
      name: 'terminus-planner',
      resolveId(id) {
        if (/^virtual:terminus-(planner|skill-names|usual-jobs)$/.test(id)) return '\0' + id;
      },
      async load(id) {
        const name = /^\0virtual:terminus-(planner|skill-names|usual-jobs)$/.exec(id)?.[1];
        if (!name) return;
        // YAML parsing and schema validation stay on the build machine.
        const { content, plannerData, usualJobs } = await tsImport('./src/lib/site.ts', import.meta.url);
        const c = content();
        return 'export default ' + JSON.stringify(name === 'planner' ? plannerData(c) : name === 'usual-jobs' ? usualJobs(c) : c.skillNames);
      },
    }],
  },
  integrations: [react(), sitemap({ filter: (page) => !page.endsWith('/404/') })],
});
