# Dependency Update Progress – EffSync

Log of issue #176 (plan: [DEPS_GOALS.md](DEPS_GOALS.md)).

## 2026-12-14 – DU1: Node 24 everywhere

**Done:**
- Node 24.24.0 (LTS) through nvm; a new `.nvmrc` with `24`.
- `engines.node` `>=24.15.0` in both `package.json`: the lowest 24.x that `@nestjs/schematics` 12 and the newest jsdom accept.
- CI:
  - `node-version: 24` in all four jobs
  - the smoke test image is `node:24-alpine`
  - the Cypress image is `cypress/browsers:node-24.22.1-chrome-156…-edge-156…`
- Dockerfiles: `node:24-bookworm-slim` for the backend and the frontend build.
- READMEs: Node.js 24.
- **Install scripts (U7, new):** npm 11.21, which comes with Node 24.24, runs no install script of a dependency unless `allowScripts` in `package.json` allows it.
  - Allowed by name:
    - backend: `bcrypt` (loads its prebuilt binary), `prisma` and `@prisma/engines` (download the schema engine for `migrate`), `unrs-resolver` (the native resolver of the eslint import plugin)
    - frontend: `cypress` (downloads the Cypress binary), `esbuild`
  - Denied: `@nestjs/core` (a donation banner), `@scarf/scarf` (install telemetry), `@parcel/watcher` (only for `sass --watch`; its prebuilt platform package is enough).
  - Older npm versions ignore the field.

**Verified on Node 24.24.0, with the packages unchanged (fresh `npm ci` in both apps):**
- backend:
  - `prisma generate`, `lint:check`, knip, depcruise, the context cycles, `tsc` and `build` all green
  - unit tests with coverage: 951/951, thresholds met
  - `bcrypt` hashes
  - e2e: 378/378
- frontend:
  - `lint:check`, knip, `check:size`, `check:colors`, `check:i18n` (1080 keys) green
  - Vitest with coverage: 1242/1242
  - `build` green
- `act` (2026-12-14):
  - Cypress in Chrome on the new image: 121/121
  - Docker: both images built on `node:24-bookworm-slim`; the smoke test passed
  - restore drill: 41 tables, 192 rows restored identically
