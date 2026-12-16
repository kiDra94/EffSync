#!/usr/bin/env node
// #180 O4 (OPS_DOCS_GOALS.md, E3): writes the REST API reference from
// docs/openapi.json, which `npm run openapi:export` in backend/ writes from
// the code. With --check it writes nothing and fails when a page or the
// sidebar is out of date, a page is left over from a tag that is gone, or
// a body field or parameter has no description (the code's doc comment).
//
//   npm run gen:api        write src/en/operations/reference/api/ and the sidebar
//   npm run check:api      CI

import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { renderApiPages, undocumented } from './lib/openapi.mjs';

const { values: opts } = parseArgs({ options: { check: { type: 'boolean', default: false } } });

const at = (path) => new URL(path, import.meta.url).pathname;
const pagesDir = at('../src/en/operations/reference/api/');
const sidebarFile = at('../.vitepress/generated/api-sidebar.json');

const doc = JSON.parse(await readFile(at('../openapi.json'), 'utf8'));
const { pages, sidebar } = renderApiPages(doc);
const files = new Map([...pages].map(([name, content]) => [join(pagesDir, name), content]));
files.set(sidebarFile, `${JSON.stringify(sidebar, null, 2)}\n`);

const leftOver = (await readdir(pagesDir)).filter((name) => name.endsWith('.md') && !pages.has(name)).map((name) => join(pagesDir, name));
const problems = undocumented(doc).map((item) => `${item} has no description: a /** */ comment on the DTO field, or @ApiQuery`);
if (opts.check) {
  for (const [file, content] of files) {
    if ((await readFile(file, 'utf8').catch(() => '')) !== content) problems.push(`${file} is out of date: npm run gen:api`);
  }
  for (const file of leftOver) problems.push(`${file} belongs to no tag any more: npm run gen:api`);
} else {
  for (const [file, content] of files) await writeFile(file, content);
  for (const file of leftOver) await rm(file);
}

if (problems.length) {
  if (!opts.check) console.error('the pages are written, but:');
  console.error(problems.map((problem) => `FAIL ${problem}`).join('\n'));
  process.exit(1);
}
console.log(`ok: ${pages.size - 1} areas${opts.check ? ', the API reference is up to date' : `, written to ${pagesDir}`}`);
