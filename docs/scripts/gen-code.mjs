#!/usr/bin/env node
// #180 O5 (OPS_DOCS_GOALS.md, E1, E8): writes the code reference with
// TypeDoc, from the backend's and the frontend's doc comments, to
// src/en/operations/reference/code/. With --check it fails when a page is
// out of date, an export has no doc comment, or TypeDoc warns (an unknown
// tag, a broken {@link}), and leaves the pages as they were.
//
//   npm run gen:code       write the pages and their sidebars
//   npm run check:code     CI

import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { Application } from 'typedoc';
import { finishPage, treeChanges, undocumentedExports } from './lib/code-reference.mjs';

const { values: opts } = parseArgs({ options: { check: { type: 'boolean', default: false } } });

const docs = new URL('..', import.meta.url).pathname;
const outDir = (side) => join(docs, 'src/en/operations/reference/code', side);

async function readTree(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true }).catch(() => []);
  const files = new Map();
  for (const entry of entries.filter((item) => item.isFile())) {
    const path = join(entry.parentPath, entry.name);
    files.set(relative(dir, path), await readFile(path, 'utf8'));
  }
  return files;
}

async function writeTree(dir, files) {
  await rm(dir, { recursive: true, force: true });
  for (const [path, content] of files) {
    await mkdir(dirname(join(dir, path)), { recursive: true });
    await writeFile(join(dir, path), content);
  }
}

process.chdir(docs);
const problems = [];
for (const side of ['backend', 'frontend']) {
  const before = await readTree(outDir(side));
  const app = await Application.bootstrapWithPlugins({ options: join(docs, `typedoc/${side}.json`) });
  const project = await app.convert();
  if (!project) {
    problems.push(`${side}: TypeDoc could not read the code`);
    continue;
  }
  app.validate(project);
  await app.generateOutputs(project);
  const generated = await readTree(outDir(side));
  await writeTree(outDir(side), new Map([...generated].map(([path, content]) => [path, finishPage(side, path, content)])));
  problems.push(...undocumentedExports(project).map((name) => `${side}: ${name} has no doc comment`));
  if (app.logger.hasErrors() || app.logger.hasWarnings()) problems.push(`${side}: TypeDoc warned, see above`);
  if (opts.check) {
    problems.push(...treeChanges(before, await readTree(outDir(side))).map((change) => `${side}/${change}: npm run gen:code`));
    await writeTree(outDir(side), before);
  }
}

if (problems.length) {
  console.error(problems.map((problem) => `FAIL ${problem}`).join('\n'));
  process.exit(1);
}
console.log(`ok: the code reference${opts.check ? ' is up to date' : ` is written to ${relative(docs, join(outDir('backend'), '..'))}`}`);
