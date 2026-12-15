#!/usr/bin/env node
// #180 O3 (OPS_DOCS_GOALS.md): writes the operations manual's configuration
// reference from .env.prod.example. With --check it writes nothing and fails
// when the page is out of date, or when a variable is undocumented:
// - docker-compose.prod.yml takes it from .env.prod, but the example lacks it
// - the backend reads it, but production never sets it (ALLOWED below)
//
//   npm run gen:config          write src/en/operations/reference/configuration.md
//   npm run check:config        CI

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import {
  backendVariables,
  composeServiceEnvironment,
  composeVariables,
  configProblems,
  parseEnvExample,
  renderConfiguration,
} from './lib/env-example.mjs';

const { values: opts } = parseArgs({ options: { check: { type: 'boolean', default: false } } });

const root = new URL('../../', import.meta.url).pathname;
const page = new URL('../src/en/operations/reference/configuration.md', import.meta.url).pathname;

// read by the backend, set by nobody in production, on purpose
const ALLOWED = {
  NODE_ENV: "set to production in the backend's Dockerfile",
  PORT: 'the container listens on the default, 3000',
  THROTTLE_TTL: 'the rate limits keep their window of one minute',
  UPLOAD_DIR: 'the default ./uploads is where the volume effsync_uploads is mounted',
  MAIL_OUTBOX_DIR: 'the tests write the mails there',
  DEV_SMTP_HOST: 'development only (Mailpit)',
  DEV_SMTP_PORT: 'development only (Mailpit)',
  ETHEREAL_USER: 'development only (an Ethereal test account)',
  ETHEREAL_PASSWORD: 'development only (an Ethereal test account)',
};

async function sourcesUnder(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.ts') && !/\.(spec|test)\.ts$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));
  return Promise.all(files.map((file) => readFile(file, 'utf8')));
}

const sections = parseEnvExample(await readFile(join(root, '.env.prod.example'), 'utf8'));
const compose = await readFile(join(root, 'docker-compose.prod.yml'), 'utf8');
const rendered = renderConfiguration(sections);

const problems = configProblems({
  sections,
  compose: composeVariables(compose),
  composeBackend: composeServiceEnvironment(compose, 'backend'),
  backend: backendVariables(await sourcesUnder(join(root, 'backend/src'))),
  allowed: ALLOWED,
});

if (opts.check) {
  const current = await readFile(page, 'utf8').catch(() => '');
  if (current !== rendered) problems.push(`${page} is out of date: npm run gen:config`);
} else {
  await writeFile(page, rendered);
}

if (problems.length) {
  console.error(problems.map((problem) => `FAIL ${problem}`).join('\n'));
  process.exit(1);
}
const count = sections.reduce((sum, section) => sum + section.rows.reduce((rows, row) => rows + row.names.length, 0), 0);
console.log(`ok: ${count} variables in ${sections.length} sections${opts.check ? ', the page is up to date' : `, written to ${page}`}`);
