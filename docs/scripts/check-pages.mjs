#!/usr/bin/env node
// Checks the help API after the build (#49, #50, DOCS_GOALS.md H3–H6):
// - every page has a title and a description
// - every app route a page names exists in frontend/src/router/index.js
// - every page of the user manual has its twin in the other language
// - with --complete: every screen of the app has a page in both languages
//
//   npm run build && npm run check:pages [-- --complete]

import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

const { values: opts } = parseArgs({
  options: {
    pages: { type: 'string', default: '.vitepress/dist/api/v1/pages.json' },
    router: { type: 'string', default: '../frontend/src/router/index.js' },
    complete: { type: 'boolean', default: false },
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

if (opts.complete) {
  for (const lang of ['de', 'en']) {
    const covered = new Set(pages.filter((page) => page.lang === lang && page.section === 'manual').flatMap((page) => page.appRoutes));
    for (const route of routes) {
      if (!NO_PAGE.has(route) && !covered.has(route)) problems.push(`app route ${route} has no ${lang} manual page`);
    }
  }
}

if (problems.length) {
  console.error(problems.map((problem) => `FAIL ${problem}`).join('\n'));
  process.exit(1);
}
console.log(`ok: ${pages.length} pages, ${routes.size} app routes${opts.complete ? ', every screen has a page in both languages' : ''}`);
