#!/usr/bin/env node
// Checks the help API after the build (#49, #50, DOCS_GOALS.md H3–H6):
// - every page has a title and a description
// - every app route a page names exists in frontend/src/router/index.js
// - every page of the user manual has its twin in the other language
// - every link to a section (#anchor) on the site finds its heading
// - every screenshot has its dark twin, and the page shows both (the theme
//   picks one, .vitepress/screenshots.ts)
// - with --complete: every screen of the app has a page in both languages
// - #180: every runbook (operations how-to) names its owner and when it was
//   last walked through; with --complete that is a date, not "pending"
//
//   npm run build && npm run check:pages [-- --complete]

import { access, readdir, readFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { runbookProblems } from './lib/runbooks.mjs';

const { values: opts } = parseArgs({
  options: {
    pages: { type: 'string', default: '.vitepress/dist/api/v1/pages.json' },
    router: { type: 'string', default: '../frontend/src/router/index.js' },
    complete: { type: 'boolean', default: false },
    runbooks: { type: 'string', default: 'src/en/operations/how-to' },
  },
});

// routes that are no screen of their own to explain
const NO_PAGE = new Set(['AuthCallback', 'NotFound', 'UiCatalog']);

const { version, pages } = JSON.parse(await readFile(opts.pages, 'utf8'));
const routes = new Set([...(await readFile(opts.router, 'utf8')).matchAll(/name: '(\w+)'/g)].map(([, name]) => name));
if (routes.size < 10) throw new Error(`only ${routes.size} route names found in ${opts.router}`);

const problems = [];
if (version !== 1) problems.push(`version ${version}, expected 1`);

for (const page of pages) {
  if (!page.title) problems.push(`${page.id}: no title`);
  if (!page.description) problems.push(`${page.id}: no description (front matter)`);
  if (!page.url.startsWith('/help/')) problems.push(`${page.id}: url ${page.url} is not under /help/`);
  for (const route of page.appRoutes) {
    if (!routes.has(route)) problems.push(`${page.id}: app route "${route}" does not exist`);
  }
}

const ids = new Set(pages.map((page) => page.id));
for (const page of pages.filter((candidate) => candidate.section === 'manual')) {
  const twin = page.lang === 'en' ? page.id.replace(/^en\//, '') : `en/${page.id}`;
  if (!ids.has(twin)) problems.push(`${page.id}: no ${page.lang === 'en' ? 'German' : 'English'} twin ${twin}`);
  const twinPage = pages.find((candidate) => candidate.id === twin);
  if (twinPage && [...twinPage.appRoutes].sort().join() !== [...page.appRoutes].sort().join()) {
    problems.push(`${page.id}: app routes differ from ${twin}`);
  }
}

// VitePress checks links to pages, not to their sections: the built HTML does
const dist = dirname(dirname(dirname(opts.pages)));
async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  }));
  return nested.flat();
}
const urlOfFile = (file) => `/help/${relative(dist, file).replace(/\\/g, '/').replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')}`;
const idsByUrl = new Map();
const files = await htmlFiles(dist);
for (const file of files) {
  const html = await readFile(file, 'utf8');
  idsByUrl.set(urlOfFile(file), new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id)));
}
let anchorLinks = 0;
for (const file of files) {
  const main = (await readFile(file, 'utf8')).match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
  for (const [, href] of main.matchAll(/href="([^"]*#[^"]+)"/g)) {
    if (/^[a-z]+:/i.test(href)) continue;
    // relative links (./setup#…, #…) as the browser resolves them
    const target = new URL(href, `http://site${urlOfFile(file)}`);
    const page = target.pathname.replace(/\.html$/, '');
    const anchor = decodeURIComponent(target.hash.slice(1));
    anchorLinks += 1;
    const ids = idsByUrl.get(page);
    if (!ids) problems.push(`${urlOfFile(file)}: link to ${page}#${anchor}: no such page`);
    else if (!ids.has(anchor)) problems.push(`${urlOfFile(file)}: link to ${page}#${anchor}: no such section`);
  }
}

// the user's check (2026-12-15): in the dark theme the screenshots are dark too
let screenshots = 0;
const exists = (path) => access(path).then(() => true, () => false);
for (const file of files) {
  const main = (await readFile(file, 'utf8')).match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
  for (const [img] of main.matchAll(/<img\b[^>]*>/g)) {
    const src = img.match(/\ssrc="([^"]+)"/)?.[1] ?? '';
    if (!src.startsWith('/help/screenshots/')) continue;
    const dark = src.includes('/dark/');
    const shown = dark ? 'shot--dark' : 'shot--light';
    if (!img.includes(shown)) problems.push(`${urlOfFile(file)}: ${src} is not marked ${shown}`);
    if (!(await exists(join(dist, src.slice('/help/'.length))))) problems.push(`${urlOfFile(file)}: ${src} does not exist`);
    if (!dark) screenshots += 1;
  }
  const light = (main.match(/shot--light/g) ?? []).length;
  const darkCount = (main.match(/shot--dark/g) ?? []).length;
  if (light !== darkCount) problems.push(`${urlOfFile(file)}: ${light} light screenshots, ${darkCount} dark`);
}

if (opts.complete) {
  for (const lang of ['de', 'en']) {
    const covered = new Set(pages.filter((page) => page.lang === lang && page.section === 'manual').flatMap((page) => page.appRoutes));
    for (const route of routes) {
      if (!NO_PAGE.has(route) && !covered.has(route)) problems.push(`app route ${route} has no ${lang} manual page`);
    }
  }
}

// the sources, not the build: the operations manual is built only on request
// index.md lists the runbooks, it is none
const runbookFiles = (await readdir(opts.runbooks)).filter((name) => name.endsWith('.md') && name !== 'index.md');
if (runbookFiles.length === 0) problems.push(`no runbooks in ${opts.runbooks}`);
problems.push(...runbookProblems(
  await Promise.all(runbookFiles.map(async (name) => ({
    path: join(opts.runbooks, name),
    source: await readFile(join(opts.runbooks, name), 'utf8'),
  }))),
  { complete: opts.complete },
));

if (problems.length) {
  console.error(problems.map((problem) => `FAIL ${problem}`).join('\n'));
  process.exit(1);
}
console.log(`ok: ${pages.length} pages, ${routes.size} app routes, ${anchorLinks} links to sections, ${screenshots} screenshots light and dark, ${runbookFiles.length} runbooks${opts.complete ? ', every screen has a page in both languages' : ''}`);
