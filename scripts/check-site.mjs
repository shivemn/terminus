// Run against the production build, in a fresh browser profile without touching personal progress.
import { readFileSync, readdirSync } from 'node:fs';
import { preview } from 'astro';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';

const dist = process.env.CHECK_DIST || 'dist';
const base = (process.env.BASE_PATH || '').replace(/\/$/, '');
const smokeOnly = process.argv.includes('--smoke');
const port = base ? 4494 : smokeOnly ? 4492 : 4491;
const server = await preview({ outDir: dist, server: { host: '127.0.0.1', port }, logLevel: 'error' });
const origin = 'http://127.0.0.1:' + server.port;
const url = path => origin + base + path;
const files = readdirSync(dist, { recursive: true }).map(file => file.replaceAll('\\', '/'));
const paths = files.filter(file => file.endsWith('.html')).map(file => '/' + file.replace(/index\.html$/, ''));
const issues = new Set();
const report = { pages: 0, buttons: 0, links: 0, flows: 0, steps: 0, planners: 0, checks: 0 };
const anchors = new Map();
const refs = new Map();
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true })
  .catch(async error => { await server.stop(); throw error; });

const makePage = async (width = 1280) => {
  const p = await browser.newPage({ viewport: { width, height: 850 }, reducedMotion: 'reduce' });
  p.setDefaultTimeout(15000);
  p.on('pageerror', error => issues.add(p.url() + ' ' + error.message));
  p.on('console', message => {
    if (message.type() === 'error' && !message.text().includes('Failed to load resource')) {
      issues.add(p.url() + ' ' + message.text().slice(0, 220));
    }
  });
  return p;
};
async function crawl() {
  let cursor = 0;
  // Start with the most interactive templates to surface regressions early.
  const priority = path => path === '/' ? 0 : /^\/(roles|tools)\//.test(path) ? 1 : 2;
  paths.sort((a, b) => priority(a) - priority(b));
  async function worker() {
    const p = await makePage();
    while (cursor < paths.length) {
      const path = paths[cursor++];
      try {
        const response = await p.goto(url(path));
        assert(response.ok() || (path==='/404.html' && response.status()===404),'HTTP '+response.status());
        if (await p.locator('.planner').count()) {
          await p.evaluate(() => document.querySelector('.planner').scrollIntoView());
          await p.waitForSelector('astro-island:not([ssr])',{state:'attached'});
          report.planners++;
        }
        const result = await p.evaluate(async () => {
          const all = selector => Array.from(document.querySelectorAll(selector));
          const errors = [];
          const ids = all('[id]').map(el => el.id);
          if (new Set(ids).size !== ids.length) {
            errors.push('Duplicate IDs ' + ids.filter((id, i) => ids.indexOf(id) !== i).join(', '));
          }
          if (all('h1').length !== 1 || !document.title || !document.querySelector('meta[name="description"]')?.content) {
            errors.push('Missing page heading or metadata');
          }
          for (const el of all('[aria-labelledby],[aria-controls],[aria-describedby],label[for]')) {
            for (const attr of ['aria-labelledby', 'aria-controls', 'aria-describedby', 'for']) {
              for (const id of el.getAttribute(attr)?.split(/\s+/) ?? []) {
                if (!document.getElementById(id)) errors.push(attr + ' missing ' + id);
              }
            }
          }
          const buttons = all('button,[role=button]');
          // React commits discrete click events at the next microtask. Test both
          // directions of every station in this profile before moving on.
          let checks = 0;
          for (const button of all('.station')) {
            const pressed = button.ariaPressed;
            button.click();
            await Promise.resolve();
            if (button.ariaPressed === pressed) errors.push('Cannot mark ' + button.ariaLabel);
            button.click();
            await Promise.resolve();
            if (button.ariaPressed !== pressed) errors.push('Cannot undo ' + button.ariaLabel);
            // Yield to a browser task periodically. One uninterrupted series of
            // synthetic clicks can exceed React's nested update guard on long routes.
            if (++checks % 8 === 0) await new Promise(resolve => setTimeout(resolve, 0));
          }
          for (const group of all('.controls .tabs')) {
            const initial = group.querySelector('[aria-pressed=true]');
            for (const button of group.querySelectorAll('button')) {
              button.click();
              await Promise.resolve();
              if (button.ariaPressed !== 'true') errors.push('Inactive ' + button.innerText);
            }
            initial?.click();
            await Promise.resolve();
          }
          for (const b of buttons) {
            if (!b.textContent.trim() && !b.ariaLabel && !b.getAttribute('aria-labelledby')) {
              errors.push('Unlabelled ' + b.outerHTML.slice(0, 90));
            }
          }
          const links = all('a[href],link[rel=stylesheet],script[src],img[src]')
            .map(a => a.getAttribute('href') ?? a.getAttribute('src'));
          const flows = all('button[data-flow]');
          let steps = 0;
          for (const b of flows) {
            b.click();
            const active = document.querySelector('[data-steps]:not([hidden])');
            if (b.ariaPressed !== 'true' || active?.dataset.steps !== b.dataset.flow) {
              errors.push('Flow ' + b.dataset.flow);
              continue;
            }
            for (const li of active.querySelectorAll('li[data-step]')) {
              li.click();
              if (!li.classList.contains('active') || !document.querySelector('.badges .badge')) {
                errors.push('Step ' + li.dataset.step);
              }
              steps++;
            }
          }
          for (const details of all('details')) {
            const summary = details.querySelector(':scope > summary');
            if (!summary) { errors.push('Missing summary'); continue; }
            const open = details.open;
            summary.click();
            if (open === details.open) errors.push('Disclosure did not toggle');
            summary.click();
          }
          return { ids, links, buttons: buttons.length, flows: flows.length, steps, checks, errors };
        });
        for (const width of [1280, 390]) {
          if (width !== 1280) await p.setViewportSize({ width, height: 844 });
          if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)) {
            issues.add(path + ' overflow ' + width);
          }
        }
        await p.setViewportSize({ width: 1280, height: 850 });
        report.pages++;
        for (const key of ['buttons', 'flows', 'steps', 'checks']) report[key] += result[key];
        report.links += result.links.length;
        anchors.set(url(path).replace(/\/$/, ''), new Set(result.ids));
        for (const link of result.links) {
          const u = new URL(link, url(path));
          if (u.origin === origin) refs.set(u.href, path);
        }
        for (const error of result.errors) issues.add(path + ' ' + error);
      } catch (error) {
        issues.add(path + ' ' + error.message.slice(0, 200));
      }
      if (report.pages % 100 === 0) console.log('Visited', report.pages, 'issues', issues.size);
    }
    await p.close();
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  for (const doc of JSON.parse(readFileSync(dist + '/search.json','utf8'))) {
    const href = doc.href ?? base + '/' + (doc.tool ? 'tools' : 'concepts') + '/' + doc.id;
    refs.set(new URL(href, origin).href, '/search.json');
  }
  const assets = new Set(files.map(file => url('/' + file)));
  for (const [href, from] of refs) {
    const u = new URL(href);
    const key = u.origin + u.pathname.replace(/\/$/, '');
    if (!anchors.has(key) && !assets.has(key)) issues.add(from + ' missing ' + href);
    else if (u.hash && !anchors.get(key)?.has(decodeURIComponent(u.hash.slice(1)))) {
      // The planner on a role page opens a stop named in the address, if there is such a stop.
      if (u.pathname.startsWith(base + '/roles/') && files.includes('stops/' + u.hash.slice(1) + '.json')) continue;
      issues.add(from + ' missing fragment ' + href);
    }
  }
  console.log(report, refs.size, 'unique internal references');
}

async function checkTools() {
  const p = await makePage(390);
  await p.goto(url('/tools/'));
  const filters = p.locator('.filters');
  await filters.waitFor();
  await filters.locator('[name=q]').fill('golang');
  assert.equal(await p.locator('[data-tool]:visible').count(), 1);
  await p.locator('[data-tool=go] [data-bookmark]').click();
  await filters.locator('[type=reset]').click();
  await filters.locator('[name=status]').selectOption('saved');
  assert.equal(await p.locator('[data-tool]:visible').count(), 1);
  await p.locator('[data-tool=go] .k-card-t').click();
  await p.locator('[data-bookmark][aria-pressed=true]').waitFor();
  await p.locator('.tracker [data-next]').click();
  await p.locator('.tracker [data-next]').click();
  await p.locator('[data-topic] button').nth(1).press('Enter');
  await p.reload();
  await p.locator('[data-topic] button[aria-current=step][aria-pressed=true]').waitFor();
  await p.locator('[data-previous]').click();
  assert.equal(await p.locator('[data-topic] button').first().getAttribute('aria-current'), 'step');
  await p.locator('[data-complete]').click();
  assert(await p.evaluate(() => JSON.parse(localStorage.getItem('terminus:me')).done.includes('go')));
  await p.goto(url('/tools/?status=done'));
  await filters.waitFor();
  assert.equal(await p.locator('[data-tool]:visible').count(), 1);
  await p.close();
}

async function checkDesigns() {
  const p = await makePage(390);
  await p.goto(url('/designs/'));
  const shown = p.locator('[data-group] li:visible');
  const level = p.locator('.filters [name=level]');
  await level.selectOption('starter');
  assert.equal(await shown.count(), 13);
  await p.locator('.filters [name=type]').selectOption('block');
  assert.equal(await shown.count(), 4);
  await p.locator('.filters [type=reset]').click();
  await p.locator('.filters [name=q]').fill('sliding window');
  await p.locator('[data-id="rate-limiter"] [data-save]').click();
  await p.reload();
  await p.locator('[data-id="rate-limiter"] [data-save][aria-pressed=true]').waitFor();
  await p.goto(url('/designs/chat/'));
  await p.locator('[data-flow=send]').click();
  const steps = p.locator('[data-steps=send] button');
  await p.locator('[data-flow=photo]').click();
  await p.locator('[data-steps=photo] button').first().click();
  const marker = await p.locator('.badge').getAttribute('transform');
  assert.match(marker, /^translate\([\d.]+ [\d.]+\)$/);
  await p.locator('[data-flow=send]').click();
  await steps.nth(5).press('Enter');
  await p.mouse.move(1, 1);
  await p.reload();
  await steps.nth(5).locator('small').waitFor();
  assert.equal(await steps.nth(5).getAttribute('aria-current'), 'step');
  assert(await p.locator('.canvas').evaluate(el => {
    const bounds = el.getBoundingClientRect();
    const badge = el.querySelector('.badge circle').getBoundingClientRect();
    return badge.left >= bounds.left && badge.right <= bounds.right;
  }));
  await p.locator('[data-next]').click();
  assert.equal(await steps.nth(6).getAttribute('aria-current'), 'step');
  await p.locator('[data-prev]').click();
  assert.equal(await steps.nth(5).getAttribute('aria-current'), 'step');
  await p.locator('[data-all]').click();
  assert.equal(await p.locator('.badge').count(), await steps.count());
  await p.locator('[data-done]').click();
  await p.goto(url('/designs/?status=done'));
  await p.locator('.filters:visible').waitFor();
  assert.equal(await shown.count(), 1);
  assert.equal(await shown.first().getAttribute('data-id'), 'chat');
  await p.close();

  const plain = await browser.newPage({ javaScriptEnabled: false });
  await plain.goto(url('/designs/chat/'));
  assert.equal(await plain.locator('[data-steps]:visible').count(), 4);
  assert.equal(await plain.locator('.controls:visible').count(), 0);
  await plain.close();
  console.log('Design filters, bookmarks, step controls, progress and HTML fallback passed');
}

async function checkCatalogues() {
  const p = await makePage(390);
  const open = async path => {
    await p.goto(url(path));
    await p.locator('[data-catalogue] form:visible').waitFor();
  };
  const status = p.locator('[data-catalogue] [name=status]');
  const search = p.locator('[data-catalogue] [name=q]');
  const entries = p.locator('[data-entry]:visible');
  const press = async (id, list) => p.locator('[data-id="' + id + '"][data-list="' + list + '"]').click();
  await open('/practice/');
  // Long groups open with two rows. "Show all" adds the rest and moves focus to the first of them.
  const group = p.locator('.k-sec').first();
  const before = await group.locator('[data-entry]:visible').count();
  const total = Number((await group.locator('[data-show-all]').innerText()).match(/\d+/)[0]);
  assert.equal(before, 4);
  await group.locator('[data-show-all]').click();
  assert.equal(await group.locator('[data-entry]:visible').count(), total);
  assert(await group.locator('[data-entry]').nth(before).evaluate(el => el.contains(document.activeElement)));
  await search.fill('SQLBolt');
  assert.equal(await entries.count(), 1);
  await entries.locator('.study-task > summary').click();
  await entries.locator('details details summary').click();
  await press('sqlbolt', 'saved');
  await press('sqlbolt', 'done');
  await status.selectOption('done');
  await p.reload();
  await entries.first().waitFor();
  assert.equal(await entries.count(), 1);
  await status.selectOption('todo');
  assert.equal(await entries.count(), 0);
  await p.locator('[data-catalogue] [type=reset]').click();
  await p.waitForFunction(() => document.querySelectorAll('[data-entry]:not([hidden])').length > 80);
  await open('/certifications/?role=cloud-engineer');
  const certFilters = p.locator('[data-catalogue]');
  await certFilters.locator('[name=type]').selectOption('free');
  await search.fill('Oracle');
  assert.equal(await entries.count(), 1);
  await entries.locator('.study-task > summary').click();
  await entries.locator('details details summary').click();
  assert(await entries.locator('details details p').isVisible());
  await press('oci-foundations', 'saved');
  await press('oci-foundations', 'done');
  await status.selectOption('saved');
  await p.reload();
  await entries.first().waitFor();
  assert.equal(await entries.count(), 1);
  assert.equal(await p.locator('[data-list=done]:visible').getAttribute('aria-pressed'), 'true');
  await status.selectOption('todo');
  assert.equal(await entries.count(), 0);
  await certFilters.locator('[type=reset]').click();
  await p.waitForFunction(() => document.querySelectorAll('[data-entry]:not([hidden])').length > 30);
  await p.locator('.compare summary').click();
  await p.locator('.compare select').first().selectOption('cka');
  await p.locator('.compare select').last().selectOption('ckad');
  assert.equal(await p.locator('[data-comparison] .k-box').count(), 2);
  await p.locator('[data-comparison] a').last().click();
  await p.waitForURL(/#certificate-ckad$/);
  await p.locator('#certificate-ckad .k-tile').first().click();
  await p.locator('.cert-note a[href$="#certificate-ckad"]').click();
  await p.waitForURL(/#certificate-ckad$/);
  console.log('Certification fees, filtering, preparation, saved items, comparison and role links passed');
  await p.goto(url('/tools/sql/'));
  await p.locator('.tracker [data-next]').click();
  await p.locator('.tracker [data-next]').click();
  await p.locator('#lesson-nulls details.lesson[open] [data-task]').first().check();
  await p.locator('#lesson-nulls [data-check]').click();
  await p.reload();
  await p.locator('#lesson-nulls.ticked details.lesson[open]').waitFor();
  assert.equal(await p.locator('#lesson-nulls [data-task]').first().isChecked(), true);
  assert.match(await p.locator('#lesson-nulls [data-tally]').textContent(), /^1 of /);
  await p.locator('.questions summary').first().click();
  await p.locator('.questions a[href^="#lesson-"]').first().click();
  await p.locator('#lesson-aggregation details.lesson[open]').waitFor();
  const lessonSize = p.viewportSize();
  for (const width of [390, 1024, 1280]) {
    await p.setViewportSize({ width, height: 850 });
    // Everything open: neither the page nor a query may need sideways scrolling.
    const wide = await p.evaluate(() => {
      for (const d of document.querySelectorAll('[data-tool-guide] details')) d.open = true;
      return {
        page: document.documentElement.scrollWidth > innerWidth + 2,
        queries: [...document.querySelectorAll('pre.sql')].filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.textContent.slice(0, 60)),
      };
    });
    assert.equal(wide.page, false, 'SQL lessons overflow at ' + width);
    assert.deepEqual(wide.queries, [], 'A query needs sideways scrolling at ' + width);
  }
  if (lessonSize) await p.setViewportSize(lessonSize);
  console.log('Lessons, exercise ticks and checkpoint links passed');
  // A topic links to its papers, and the research guide fits every width with everything open.
  await p.goto(url('/concepts/cnns/'));
  await p.locator('a[href*="/research/machine-learning#paper-resnet"]').click();
  await p.waitForURL(/#paper-resnet$/);
  await p.locator('.code summary').click();
  await p.locator('[data-copy-code] button').waitFor();
  for (const width of [390, 1024, 1280]) {
    await p.setViewportSize({ width, height: 850 });
    const wide = await p.evaluate(() => {
      for (const d of document.querySelectorAll('.research details')) d.open = true;
      return document.documentElement.scrollWidth > innerWidth + 2;
    });
    assert.equal(wide, false, 'The research guide overflows at ' + width);
  }
  if (lessonSize) await p.setViewportSize(lessonSize);
  console.log('Research guide, topic link and code passed');
  // Papers on topic, tool and project pages: link out and fit every width. Topics and tools also offer a wider search.
  for (const path of ['/concepts/distributed-systems/', '/concepts/reinforcement-learning/', '/tools/git/', '/concepts/project-raft-kv/']) {
    await p.goto(url(path));
    const papers = p.locator('section[aria-labelledby="papers"]');
    assert.ok(await papers.locator('li h3 a').count() > 0, 'No papers on ' + path);
    if (path.includes('/project-')) assert.equal(await papers.locator('.more').count(), 0);
    else assert.match(await papers.locator('.more a').getAttribute('href'), /^https:\/\/arxiv\.org\/search\/\?/);
    for (const width of [390, 1024, 1280]) {
      await p.setViewportSize({ width, height: 850 });
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2), false, 'Papers overflow on ' + path + ' at ' + width);
    }
  }
  if (lessonSize) await p.setViewportSize(lessonSize);
  console.log('Papers on topic, tool and project pages passed');
  // The Research page lists them all, filters them and remembers what you saved. The menu stays on one row.
  await p.goto(url('/research/'));
  assert.equal(await p.locator('.masthead [aria-current=page]').textContent(), 'Research');
  const everyPaper = await p.locator('[data-entry]').count();
  assert.match(await p.locator('.filters output').textContent(), new RegExp('^' + everyPaper + ' papers$'));
  await p.locator('.filters input[name=q]').fill('raft');
  await p.locator('#paper-raft').waitFor();
  assert(await p.locator('[data-entry]:visible').count() < 10, 'Research search did not narrow the list');
  await p.locator('#paper-raft [data-list=saved]').click();
  await p.goto(url('/research/?status=saved'));
  assert.deepEqual(await p.locator('[data-entry]:visible').evaluateAll(x => x.map(e => e.id)), ['paper-raft']);
  await p.locator('#paper-raft [data-list=saved]').click();
  await p.goto(url('/research/'));
  for (const width of [390, 941, 1024, 1101, 1201, 1280]) {
    await p.setViewportSize({ width, height: 850 });
    const seen = await p.evaluate(() => ({
      wide: document.documentElement.scrollWidth > innerWidth + 2,
      rows: new Set([...document.querySelectorAll('.masthead nav a')].map(a => Math.round(a.getBoundingClientRect().top))).size,
    }));
    assert.equal(seen.wide, false, 'Research overflows at ' + width);
    if (width > 940) assert.equal(seen.rows, 1, 'The menu wraps at ' + width);
  }
  if (lessonSize) await p.setViewportSize(lessonSize);
  console.log('Research page, its filters and the menu row passed');
  // A link to one card or group must land below the header, also where the header wraps onto two rows.
  const size = p.viewportSize();
  for (const width of [375, 820, 1280]) {
    await p.setViewportSize({ width, height: 850 });
    for (const id of ['resource-rpa-challenge', 'practice-office', 'interviews']) {
      await p.goto('about:blank');
      await open('/practice/#' + id);
      await p.waitForFunction(id => {
        const gap = document.getElementById(id).getBoundingClientRect().top - document.querySelector('.masthead').getBoundingClientRect().bottom;
        return gap >= 0 && gap < 60;
      }, id, { timeout: 8000 }).catch(() => assert.fail('Link to #' + id + ' lands in the wrong place at ' + width));
    }
  }
  if (size) await p.setViewportSize(size);
  console.log('Links to one practice place land below the header');
  await open('/repos/');
  await search.fill('ossu');
  await p.locator('[data-entry="ossu/computer-science"] a').click();
  await p.waitForURL(/cs-degree\/?#repo-ossu-computer-science/);
  await press('ossu/computer-science', 'saved');
  await press('ossu/computer-science', 'done');
  await open('/repos/?status=saved');
  assert.equal(await entries.count(), 1);
  await status.selectOption('done');
  assert.equal(await entries.count(), 1);
  await p.locator('[name=language]').selectOption('Python');
  assert.equal(await entries.count(), 0);
  await open('/roles/');
  await p.locator('.compare summary').click();
  await p.locator('.pair select').first().selectOption('backend-engineer');
  await p.locator('.pair select').last().selectOption('python-developer');
  await p.locator('.comparison a').last().click();
  await p.waitForURL(/roles\/python-developer\/?$/);
  await press('python-developer', 'saved');
  await p.locator('.starter > summary').click();
  await p.locator('.starter details summary').click();
  await open('/roles/?status=saved');
  assert.equal(await entries.count(), 1);
  assert.equal(await entries.first().getAttribute('data-entry'), 'python-developer');
  await status.selectOption('');
  await p.locator('[name=type]').selectOption('exam');
  assert.equal(await entries.count(), 8);
  await search.fill('Discrete maths');
  assert(await p.locator('[data-entry="gate-cs"] [data-match]').isVisible());
  await p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  await open('/practice/');
  await press('sqlbolt', 'done');
  assert(await p.locator('[data-storage]').isVisible());
  await status.selectOption('done');
  assert.equal(await entries.count(), 1);
  await p.close();
  console.log('Practice, Repos and All roles filters, saved items, exercises and comparisons passed');
}

async function checkMatch() {
  const p = await makePage(1280);
  await p.goto(url('/match/'));
  await p.locator('astro-island:not([ssr])').waitFor({ state: 'attached' });
  await p.waitForLoadState('networkidle');
  const sent = [];
  p.on('request', r => sent.push(r.url()));
  const button = name => p.getByRole('button', { name });
  const go = () => button('Show what’s missing').click();
  const heading = p.locator('#match-found');
  const route = async () => (await p.locator('.route-list > li > a').allTextContents()).join('|');
  const problem = async want => assert.match(await p.locator('.match-problem').textContent(), want);
  // The usual job, with no résumé: tick what you know.
  await go();
  await problem(/Choose the job/);
  await p.fill('#match-job', 'Data analyst');
  assert.match(await p.locator('fieldset').first().textContent(), /checked against \d+/);
  await go();
  await problem(/Either answer works/);
  await p.getByLabel(/No, I.ll tick/).check();
  assert.equal(await p.locator('#match-resume').count(), 0);
  await go();
  assert.match(await heading.textContent(), /usually needs \d+ skills\. Tick/);
  assert.match(await route(), /SQL/);
  await p.getByLabel('I know SQL', { exact: true }).check();
  assert.doesNotMatch(await route(), /SQL/);
  assert.match(await heading.textContent(), /You have 1 of/);
  // With one: personal details are hidden as it's pasted.
  await p.getByLabel(/Yes, read my skills/).check();
  await p.locator('#match-resume').evaluate(el => {
    el.focus();
    const data = new DataTransfer();
    data.setData('text/plain', 'x');
    el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, clipboardData: data }));
    document.execCommand('insertText', false, 'Email: zqxsecret@example.com, 9876543210. SQL, Excel, Tableau');
  });
  await p.locator('.match-hidden', { hasText: 'Hid 2 personal details' }).waitFor();
  assert.doesNotMatch(await p.inputValue('#match-resume'), /zqxsecret|98765/);
  await go();
  assert.match(await heading.textContent(), /You have [3-9] of/);
  assert.doesNotMatch(await route(), /Power BI|SQL/);
  // One ad.
  await p.getByLabel(/One ad/).check();
  await go();
  await problem(/Paste the job ad/);
  await p.fill('#match-resume', 'Zqxsecret Person\nSkills: Python, Git');
  await p.fill('#match-ad', 'About us\nWe run on Kafka.\nRequirements\nPython\nDocker\nAWS or Azure\nPerl\nGood to have\nRedis');
  await go();
  assert.match(await heading.textContent(), /You have 1 of the 3 required skills/);
  assert.match(await route(), /Docker/);
  assert.doesNotMatch(await route(), /Redis|Kafka|Programming basics/);
  assert.match(await p.locator('.match-uncovered').textContent(), /Perl/);
  await p.getByLabel('Put the missing ones on my route too').check();
  assert.match(await route(), /Redis/);
  await p.getByLabel('I know Programming basics').uncheck();
  assert.match(await route(), /Programming basics/);
  assert.match(await heading.textContent(), /You have 0 of the 3/);
  await p.getByLabel('I know Programming basics').check();
  await p.getByRole('button', { name: 'Microsoft Azure', exact: true }).click();
  assert.match(await route(), /Microsoft Azure/);
  await p.fill('#match-extra', 'Tableau');
  await button('Add it').click();
  assert.match(await route(), /Tableau/);
  await button('Remove Tableau').click();
  assert.doesNotMatch(await route(), /Tableau/);
  // The promise on the page: the résumé is never sent, saved or put in the address.
  const kept = () => p.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, location.href, document.cookie]));
  assert.doesNotMatch(await kept(), /Zqxsecret|programming-basics/);
  await button('Remember my skills').click();
  assert.match(await p.locator('.match-saved').textContent(), /Saved 2 skills/);
  assert.match(await kept(), /programming-basics/);
  assert.doesNotMatch(await kept(), /Zqxsecret|Person/);
  assert.deepEqual(sent, [], 'The match page made a request after the text was pasted');
  await button('Try an example').click();
  for (const width of [390, 1024, 1280]) {
    await p.setViewportSize({ width, height: 850 });
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2), false, 'Match page overflows at ' + width);
  }
  await p.goto(url('/'));
  await p.getByRole('link', { name: 'Check my résumé' }).click();
  await p.locator('#match-job').waitFor();
  await p.goto(url('/match/?role=data-analyst'));
  await p.locator('#match-job').waitFor();
  await p.waitForFunction(() => document.querySelector('#match-job').value === 'Data analyst');
  await p.close();
  console.log('Usual jobs, masking, job ads, corrections and privacy passed');
}

async function smoke() {
  await checkMatch();
  await checkCatalogues();
  await checkDesigns();
  await checkTools();
  const p = await makePage();
  const find = selector => p.locator(selector).first();
  const click = selector => find(selector).click();
  const visible = selector => find(selector).waitFor({ state: 'visible' });
  const hidden = selector => find(selector).waitFor({ state: 'hidden' });
  const hydrate = async page => {
    await page.locator('.planner').evaluate(el => el.scrollIntoView());
    await page.waitForSelector('astro-island:not([ssr])', { state: 'attached' });
  };
  // Keep the clipboard and all progress inside the disposable test profile.
  await p.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } }));
  await p.goto(url('/'));
  for (const width of [320, 390, 640, 1280]) {
    await p.setViewportSize({ width, height: 850 });
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)) issues.add('Home overflow at ' + width);
  }
  // A legacy preference and a dark operating system must still yield the light UI.
  const canvas = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
  assert.equal(await canvas(), 'rgb(255, 255, 255)');
  await p.evaluate(() => localStorage.setItem('theme', 'dark'));
  await p.emulateMedia({ colorScheme: 'dark' });
  await p.reload();
  assert.equal(await p.locator('#theme-toggle, html[data-theme]').count(), 0);
  const scheme = await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  assert.deepEqual(scheme.split(' ').sort(), ['light', 'only']);
  assert.equal(await canvas(), 'rgb(255, 255, 255)');
  await p.emulateMedia({ colorScheme: 'light' });
  assert.equal(await p.locator('.picker-option').count(), 0);
  await click('.ticket button[type=submit]');
  await visible('.picker-search:visible');
  await p.keyboard.press('Escape');
  for (const [i, text] of ['CS or IT graduate', 'Backend engineer'].entries()) {
    await p.locator('.picker-button').nth(i).click();
    await find('.picker-search:visible').fill(text);
    await p.keyboard.press('Enter');
  }
  // The route appears under the ticket, and every link on it keeps the starting point.
  await p.getByRole('heading', { name: 'Your route to backend engineer' }).waitFor();
  assert.match(await find('[data-left-out-text]').textContent(), /and \d+ more\. Your degree covers them/);
  assert.match(await find('[data-basis]').textContent(), /30 entry-level Naukri listings/);
  const planned = await p.locator('[data-route-stops] a, [data-route-open]').evaluateAll(links => links.map(a => a.getAttribute('href')));
  assert(planned.length > 5 && planned.every(href => href.includes('/roles/backend-engineer?from=cs-grad')));
  const pickTo = async text => {
    await p.locator('.picker-button').nth(1).click();
    await find('.picker-search:visible').fill(text);
    await p.keyboard.press('Enter');
  };
  await pickTo('GATE CS');
  await p.locator('[data-basis-title]', { hasText: 'Syllabus' }).waitFor();
  await pickTo('Backend engineer');
  await p.locator('[data-basis-title]', { hasText: 'Checked' }).waitFor();
  // A stop opens itself on the role page.
  const firstStop = p.locator('[data-route-stops] a').first();
  const stopName = await firstStop.textContent();
  await firstStop.click();
  await visible('#panel-title');
  assert.equal(await find('#panel-title').innerText(), stopName);

  // The map is a view of the Roles page, and remembers the starting point.
  await p.goto(url('/roles/?view=map&from=cs-grad'));
  assert.equal(await p.locator('#role-filter').isVisible(), false);
  assert.equal(await find('[data-lx-from]').inputValue(), 'cs-grad');
  await p.waitForSelector('.st.passed');
  await click('[data-hint-close]');
  for (const action of ['in', 'out', 'fit']) await click(`[data-zoom="${action}"]`);
  assert.equal(await find('[data-zoom-level]').innerText(), '100%');
  await find('a.terminus').press('Enter');
  await visible('[data-card].open');
  await click('[data-card-show-line]');
  await visible('[data-lx-go]');
  await click('[data-lx-chip=""]');
  await p.evaluate(() => {
    for (const chip of document.querySelectorAll('[data-lx-chip]')) {
      chip.click();
      for (const role of document.querySelectorAll('[data-lp]:not([hidden]) [data-lx-role]')) {
        role.click();
        if (!document.querySelector('[data-lx-go]').href.includes('/roles/' + role.dataset.lxRole + '?from=cs-grad')) throw new Error(role.dataset.lxRole);
      }
    }
  });
  await find('[data-lx-from]').selectOption('role:python-developer');
  await p.waitForFunction(() => document.querySelector('[data-lx-go]').href.includes('from=role%3Apython-developer'));
  await click('[data-view-as=list]');
  await visible('#role-filter');
  assert.doesNotMatch(p.url(), /view=/);
  await click('[data-view-as=map]');
  assert.match(p.url(), /view=map/);
  for (const width of [390, 768, 1280]) {
    await p.setViewportSize({ width, height: 850 });
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)) issues.add('Map view overflow at ' + width);
  }

  // The whole network is too small to read on a phone, so it opens on one line there.
  const phonePage = await makePage(390);
  await phonePage.goto(url('/roles/?view=map'));
  await phonePage.locator('[data-lx-role]:visible').first().click();
  await phonePage.locator('.sheet-open [data-lx-go]').waitFor();
  await phonePage.keyboard.press('Escape');
  await phonePage.locator('.sheet-open').waitFor({ state: 'detached' });
  await phonePage.context().close();

  // The ticket itself opens the full plan.
  await p.goto(url('/'));
  for (const [i, text] of ['CS or IT graduate', 'Backend engineer'].entries()) {
    await p.locator('.picker-button').nth(i).click();
    await find('.picker-search:visible').fill(text);
    await p.keyboard.press('Enter');
  }
  await click('.ticket button[type=submit]');
  await p.waitForURL(/roles\/backend-engineer\/?\?from=cs-grad/);
  await hydrate(p);
  console.log('Ticket, maps and navigation passed');
  const bg = find('.controls select');
  assert.equal(await bg.inputValue(), 'cs-grad');
  await bg.selectOption('role:python-developer');
  await bg.selectOption('');
  await p.locator('.controls select').nth(1).selectOption('15');
  for (const group of ['level', 'tier']) {
    const buttons = p.locator(`[aria-labelledby=${group}-label] button`);
    assert(await buttons.count() > 1);
    for (const b of await buttons.all()) {
      await b.click();
      await p.waitForFunction(el => el.ariaPressed === 'true', await b.elementHandle());
    }
    await buttons.first().click();
  }

  await p.route('**/stops/*.json*', r => r.fulfill({ status: 503 }), { times: 1 });
  await click('.summary-next button');
  await visible('.panel-loading a');
  await click('.panel-loading button');
  await visible('#panel-title');
  const first = await find('#panel-title').innerText();
  await click('[aria-label="Next stop"]');
  await p.waitForFunction(t => document.getElementById('panel-title')?.textContent && document.getElementById('panel-title').textContent !== t, first);
  await click('[aria-label="Previous stop"]');
  await click('.panel-done');
  await visible('.panel-done.is-done');
  await p.keyboard.press('Escape');
  await hidden('dialog');
  await visible('.station[aria-pressed=true]');
  await click('.station[aria-pressed=true]');
  await click('.skip-inline');
  await click('.skipped button');
  await click('.view-switch button:last-child');
  await find('.map-stop').press('Enter');
  await visible('#panel-title');
  await p.goBack();
  await hidden('dialog');
  await click('.map-detail-tools button:last-child');
  await click('.view-switch button:first-child');
  await click('.station');
  await visible('.station[aria-pressed=true]');
  await click('summary:has-text("calendar")');
  await find('input[type=date]').fill('2027-01-04');
  const calendar = p.waitForEvent('download');
  await click('button:has-text("Download calendar")');
  const ics = readFileSync(await (await calendar).path(), 'utf8').replaceAll('\r\n ', '');
  assert(ics.includes('DTSTART:20270104') && ics.includes(url('/roles/backend-engineer')));
  await click('summary:has-text("another device")');
  await click('button:has-text("Copy a link")');
  const link = await find('.progress-link').inputValue();
  assert(link.includes('#progress=t1.') && !new URL(link).search);
  await p.goto(url('/'));
  await click('[data-resume]');
  await visible('#panel-title');
  await click('.panel-close');
  await visible('.station[aria-pressed=true]');
  console.log('Planner, recovery, calendar, resume and progress export passed');

  const other = await makePage(390);
  await other.goto(link);
  await hydrate(other);
  await other.locator('.incoming .text-button').click();
  assert.equal(await other.evaluate(() => localStorage.getItem('terminus:me')), null);
  await other.goto(link.replace('#progress=', '?progress='));
  await hydrate(other);
  await other.locator('.incoming .btn').click();
  await other.waitForSelector('.station[aria-pressed=true]');
  other.once('dialog', d => d.accept());
  await other.locator('.start-over').click();
  await other.waitForSelector('.station[aria-pressed=true]', { state: 'hidden' });
  await other.goto(url('/roles/'));
  await other.locator('#role-filter').fill('python');
  await other.reload();
  assert.equal(await other.locator('#role-filter').inputValue(), 'python');
  await other.locator('#role-filter').fill('');
  await other.locator('[data-more]').evaluateAll(buttons => buttons.forEach(b => b.click()));
  assert.equal(await other.locator('[data-extra][hidden]').count(), 0);
  let attempts = 0;
  await other.route('**/search.json*', route => {
    attempts++;
    return route.fulfill({status:503});
  });
  await other.locator('#role-filter').blur();
  await other.keyboard.press('/');
  await other.locator('#site-search').fill('oracle');
  await other.waitForSelector('#search-results [role=status]:has-text("try again")');
  assert(attempts <= 2);
  await other.unroute('**/search.json*');
  await other.keyboard.press('Enter');
  await other.waitForSelector('#search-results a');
  await other.keyboard.press('ArrowDown');
  await other.keyboard.press('Escape');
  assert.equal(await other.locator('#site-search').getAttribute('aria-activedescendant'), null);
  await other.keyboard.press('Escape');
  await other.waitForSelector('#menu-toggle[aria-expanded=false]');
  await other.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage blocked'); } }));
  await other.goto(url('/tools/kotlin/#kotlin'));
  await other.waitForSelector('#panel-title');
  await other.keyboard.press('Escape');
  await other.goto(url('/tools/kotlin/#%ZZ'));
  await hydrate(other);
  await other.waitForSelector('.planner [role=alert]');
  await other.locator('.stop-title').first().click();
  await other.waitForSelector('#panel-title');
  await other.close();
  await p.close();
  console.log('Progress import, filter, mobile search and blocked storage passed');
}

try {
  // search.json is only fetched when someone opens search. Raised from 95 kB in December 2026, when 280 entries were added,
  // from 110 kB when 204 research papers were, from 120 kB when there were 341, from 130 kB when there were 487,
  // and from 140 kB when 51 job titles, 9 tools, 59 certifications and 17 repos joined.
  const budgets = { 'index.html': 45000, 'roles/backend-engineer/index.html': 25000, 'search.json': 150000 };
  const allStops = JSON.parse(readFileSync(dist + '/stops.json', 'utf8'));
  const sizes = Object.entries(allStops).map(([id, expected]) => {
    const stop = readFileSync(dist + '/stops/' + id + '.json');
    assert.deepEqual(JSON.parse(stop), expected, id);
    return gzipSync(stop).length;
  });
  console.log(sizes.length, 'lessons, largest gzip', Math.max(...sizes));
  assert(Math.max(...sizes) < 30000, 'Lesson payload over 30 kB compressed');
  for(const f of ['index.html','roles/backend-engineer/index.html','tools/index.html','practice/index.html','search.json']){
    const s=readFileSync(dist + '/' + f);
    const size = gzipSync(s).length;
    console.log(f, s.length, 'bytes, gzip', size);
    if (budgets[f]) assert(size <= budgets[f], f + ' exceeds its gzip budget');
  }
  await smoke().catch(async error => {
    console.error(error.message);
    for (const [i, context] of browser.contexts().entries()) {
      await context.pages()[0]?.screenshot({ path: `.astro/browser-failure-${i}.png`, timeout: 3000 }).catch(() => {});
    }
    throw error;
  });
  if (!smokeOnly) await crawl();
} finally {
  if (issues.size) console.error('Issues:', issues.size, [...issues].slice(0, 50));
  await browser.close();
  await server.stop();
}
assert.equal(issues.size, 0);
console.log('Site checks passed');
