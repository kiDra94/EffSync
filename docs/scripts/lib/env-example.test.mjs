import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  backendVariables,
  composeServiceEnvironment,
  composeVariables,
  configProblems,
  parseEnvExample,
  renderConfiguration,
} from './env-example.mjs';

const example = `# EffSync in production: copy to .env.prod.
# This intro is no variable's description.

# == Required ==

# The public https:// address.
PUBLIC_URL=https://effsync.example.at
# Where the stack listens.
EFFSYNC_BIND=127.0.0.1
EFFSYNC_PORT=8080

# Signs the tokens: \`openssl rand -hex 32\`
JWT_SECRET=

# == Optional ==

# requests per client and minute | raise it behind NAT
# THROTTLE_LIMIT=10
`;

test('reads sections, descriptions, values and the optional ones', () => {
  assert.deepEqual(parseEnvExample(example), [
    {
      title: 'Required',
      rows: [
        { names: ['PUBLIC_URL'], values: ['https://effsync.example.at'], description: 'The public https:// address.', optional: false },
        { names: ['EFFSYNC_BIND', 'EFFSYNC_PORT'], values: ['127.0.0.1', '8080'], description: 'Where the stack listens.', optional: false },
        { names: ['JWT_SECRET'], values: [''], description: 'Signs the tokens: `openssl rand -hex 32`', optional: false },
      ],
    },
    {
      title: 'Optional',
      rows: [
        { names: ['THROTTLE_LIMIT'], values: ['10'], description: 'requests per client and minute | raise it behind NAT', optional: true },
      ],
    },
  ]);
});

test('a variable outside a section or without a description is an error', () => {
  assert.throws(() => parseEnvExample('# a comment\nPUBLIC_URL=x\n'), /PUBLIC_URL: outside a section/);
  assert.throws(() => parseEnvExample('# == A ==\n\nPUBLIC_URL=x\n'), /PUBLIC_URL: no description/);
});

test('renders one table per section, escapes the pipe, marks the generated page', () => {
  const page = renderConfiguration(parseEnvExample(example));
  assert.match(page, /^---\ndescription: /);
  assert.match(page, /generated from `\.env\.prod\.example` by `npm run gen:config`/);
  assert.match(page, /## Required\n\n\| Variable \| Value in the example \| What it does \|\n\|---\|---\|---\|\n/);
  assert.match(page, /\| `EFFSYNC_BIND`, `EFFSYNC_PORT` \| `127\.0\.0\.1`, `8080` \| Where the stack listens\. \|/);
  assert.match(page, /\| `JWT_SECRET` \| – \| Signs the tokens: `openssl rand -hex 32` \|/);
  assert.match(page, /\| `THROTTLE_LIMIT` \| `10` \(default\) \| requests per client and minute \\\| raise it behind NAT \|/);
});

test('finds the variables docker-compose.prod.yml takes from .env.prod', () => {
  const yaml = 'image: x:${EFFSYNC_TAG:-local}\n  JWT_SECRET: ${JWT_SECRET:?set it}\n  FRONTEND_URL: ${PUBLIC_URL}\n  BACKUP_DIR: /backups\n';
  assert.deepEqual([...composeVariables(yaml)].sort(), ['EFFSYNC_TAG', 'JWT_SECRET', 'PUBLIC_URL']);
});

test('finds the variables the backend reads', () => {
  const sources = [
    'const port = process.env.PORT ?? 3000;',
    'ttl: Number(config.get("THROTTLE_TTL")) || 60000,',
    'const key = config.get<string>("JWT_SECRET");',
    'if (process.env["NODE_ENV"] === "test") {}',
    'const authLimit = config.AUTH_THROTTLE_LIMIT;',
    'const LIMIT = 5; // not a variable: MAX_FAILED',
  ];
  assert.deepEqual([...backendVariables(sources)].sort(), ['AUTH_THROTTLE_LIMIT', 'JWT_SECRET', 'NODE_ENV', 'PORT', 'THROTTLE_TTL']);
});

test("finds what one service's environment sets in docker-compose.prod.yml", () => {
  const yaml = [
    'services:',
    '  db:',
    '    environment:',
    '      POSTGRES_DB: effsync',
    '  backend:',
    '    build:',
    '      context: ./backend',
    '    environment:',
    '      DATABASE_URL: *database-url',
    '      TZ: ${TZ:-Europe/Vienna}',
    '      # a comment',
    '      JWT_SECRET: ${JWT_SECRET:?set it}',
    '    depends_on:',
    '      db:',
    '        condition: service_healthy',
    '  frontend:',
    '    environment:',
    '      OTHER: x',
  ].join('\n');
  assert.deepEqual([...composeServiceEnvironment(yaml, 'backend')].sort(), ['DATABASE_URL', 'JWT_SECRET', 'TZ']);
});

test('names what is undocumented, and what the backend reads but production never sets', () => {
  const sections = parseEnvExample(example);
  const problems = configProblems({
    sections,
    compose: new Set(['PUBLIC_URL', 'EFFSYNC_TAG']),
    composeBackend: new Set(['PUBLIC_URL', 'JWT_SECRET']),
    backend: new Set(['PUBLIC_URL', 'JWT_SECRET', 'NEW_SETTING', 'PORT']),
    allowed: { PORT: 'the container uses the default' },
  });
  assert.deepEqual(problems, [
    'EFFSYNC_TAG: docker-compose.prod.yml takes it from .env.prod, but .env.prod.example does not document it',
    'NEW_SETTING: the backend reads it, but docker-compose.prod.yml does not set it (set it, or allow it in check-config.mjs with a reason)',
  ]);
});
