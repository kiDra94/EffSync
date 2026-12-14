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

## 2026-12-14 – DU2: NestJS 12 and TypeScript 6

**Done:**
- `@nestjs/common`, `core`, `platform-express`, `platform-socket.io`, `websockets`, `testing` 12.6; `config` 12.1, `swagger` 12.1, `jwt` 12.0, `passport` 12.0, `schedule` 12.0, `mapped-types` 12.0, `cli` 12.0, `schematics` 12.0; `throttler` 6.8 (its newest, accepts Nest 12).
- TypeScript 6.0.3, `ts-jest` 29.4.15, `typescript-eslint` 8.76, Jest 30.5.
- The install order matters: the old lockfile pinned `typescript-eslint` 8.55 (TypeScript `<6`), so it was updated first, as the NestJS guide says.
- **Jest and the ESM packages:**
  - Jest loads the ESM-only Nest packages only when Node runs with `--experimental-vm-modules` (Jest 30.5 then uses `require(esm)`); without it every suite fails with "Cannot use import statement outside a module".
  - All `test*` scripts start Jest as `node --experimental-vm-modules --disable-warning=ExperimentalWarning node_modules/jest/bin/jest.js`, so they work on any shell.
  - e2e: Jest's VM keeps every loaded module, so the run grew past the 2 GB heap after ~200 s. `workerIdleMemoryLimit: "1GB"` in `test/jest-e2e.json` runs the specs in one worker that is replaced when it outgrows 1 GB; the database is still reset once (`globalSetup`).
  - knip doesn't read `node … jest.js` as Jest, so `knip.jsonc` names both Jest configs.
- **TypeScript 6:**
  - `strict` is on by default now. Only `strictPropertyInitialization` failed (24 DTO fields, which class-transformer fills); it is off in `tsconfig.json`. The other strict checks pass and stay on.
  - `rootDir` must be set when `outDir` is: `"./"`, so the output stays `dist/src/…` (`start:prod`, the Docker entrypoint).
- **Deep imports:** Nest 12's packages export only their public API.
  - `swagger-docs.spec.ts` imports `DECORATORS` from `@nestjs/swagger`.
  - `digest.jobs.spec.ts`, `task-deadline.jobs.spec.ts`: the `SCHEDULE_CRON_OPTIONS` key is spelled out; a renamed key would leave the read options `undefined` and fail the test.
- **Lint (typescript-eslint 8.76 with TypeScript 6):**
  - 50 × `no-unnecessary-type-assertion` fixed by `--fix`, reviewed:
    - three in production code: `role-permissions.ts`, `google.strategy.ts`, `task.service.ts` (now `completion_rule || undefined`; its unused `Prisma` import removed)
    - the two `Reflect.get(...) as () => void` in `roles.guard.spec.ts` dropped by hand
  - 34 × `unbound-method`, all Jest mocks handed to `expect()` (`expect(res.cookie)`): the rule is off for `*.spec.ts` and `test/**` only.
- Checked against the guide, nothing to change:
  - `@Optional()` is used once, in `PrismaUserRepository`, which no class extends
  - no custom pipes
  - logger calls pass only strings and `Error`s, so the new structured params don't change the output
  - the lifecycle order: the account-deletion participants register in `onModuleInit`; the deletion e2e tests pass

**Verified:**
- `tsc`, `lint:check`, knip, depcruise, the context cycles, `build` (output in `dist/src/`) all green
- unit tests with coverage: 951/951, thresholds met
- e2e: 378/378 (3 min 26 s)
- `npm audit --omit=dev` (backend): 33 → 21 findings (1 critical, 18 high, 2 moderate). All left are from Prisma, nodemailer and socket.io: DU3.
- `act`: backend-tests (951/951, thresholds met), backend-e2e (378/378), docker (images built, smoke test passed)

## 2026-12-14 – DU3: Backend runtime packages

**Done:**
- `nodemailer` 8 → 10.6: it brings its own types (TypeScript resolves `dist/cjs/nodemailer.d.ts`), so `@types/nodemailer` is gone. The transport code is unchanged.
- Prisma 7.4 → 7.10.1 (`prisma`, `@prisma/client`, `@prisma/adapter-pg`), `pg` 8.23; the migrations unchanged. Prisma's `latest` tag points at `8.0.0-rc.43`; 7.10.1 is the newest stable release.
- `otplib` 12 → 13: the v12 `authenticator` object is gone. `OtplibTotp` (behind the `Totp` port) now uses:
  - `generateSecret({ length: 20 })`
  - `generateURI({ issuer, label, secret, digits, period })`
  - `verifySync({ …, epoch, epochTolerance: 30 })`; the matched step is `floor(epoch / 30) + delta`
  - otplib 13 counts the epoch in seconds, not milliseconds
  - the otpauth URL leaves out `period=30&digits=6&algorithm=SHA1`, the defaults of the key URI format that authenticator apps assume; `otplib-totp.spec.ts` expects the new URL
  - the TOTP spec and the two e2e specs make their codes with `generateSync`
- `helmet` 8 → 9: Node 22+ and stricter option checks; `helmet()` without options sends exactly the same headers as 8.1 (compared header by header).
- `class-validator` 0.15, `dotenv` 18 (same `config()` / `dotenv/config` API), `socket.io` 4.8.4, `rxjs` 7.8.2.
- `npm audit fix` (no `--force`): transitive updates inside the ranges (`engine.io` 6.6.13, `ws` 8.23.2, `socket.io-parser` 4.2.7, `cross-spawn`, `fast-uri`, …).
- `@parcel/watcher`, new through Jest 30.5 (`--watch`), denied like in the frontend; its prebuilt platform package is enough.

**Tests reviewed:**
- `otplib-totp.spec.ts`: two mutations of the adapter caught:
  - no drift tolerance
  - the epoch in milliseconds

**Verified:**
- `tsc`, `lint:check`, knip, depcruise, `build` green
- unit tests with coverage: 951/951, thresholds met
- e2e: 378/378, before and after `npm audit fix`
- a mail through nodemailer 10 over SMTP to Mailpit arrived (then deleted)

**Audit (`--omit=dev`), backend:** 3 high findings left, one cause:
- `@prisma/config` 7.10.1 pins `effect` to exactly 3.20.0, which has a ReDoS in `Schema.TemplateLiteral` (≤ 3.22.0).
- npm's only fix is a downgrade to Prisma 6.12.
- **It stays:** `effect` runs only in the Prisma CLI, which parses our own `prisma.config.ts` (`migrate deploy` at container start); no user input reaches it. It goes with the next stable Prisma release.
- No `overrides`: forcing another version under Prisma's exact pin could break the CLI.

## 2026-12-14 – DU4: Backend tooling

**Done:**
- eslint 9 → 10.17, `@eslint/js` 10, `globals` 17, `eslint-config-prettier` 10.2, `eslint-plugin-prettier` 5.5.7, prettier 3.10.
- knip 5 → 6.56 and dependency-cruiser 18.9.1, both still pinned exactly.
- `@types/node` 24 (matching Node 24, U2), `@types/express` 5.0.6, `@types/multer` 2.3, `@types/pg` 8.23, `@types/passport-jwt` 4.0.2, `@types/supertest` 7.
- `supertest` 7.3, `autocannon` 8 → 9, `socket.io-client` 4.8.4.
- What the new tools found:
  - eslint 10's recommended `preserve-caught-error`: both errors that `test/setup/global-setup.ts` rethrows keep the original as `cause`.
  - prettier 3.10 writes short union types on one line (`digest.ts`, `swagger-docs.spec.ts`).
  - knip 6:
    - `multer` is imported (`memoryStorage`) but came only through `@nestjs/platform-express`. It is now a direct dependency at the same 2.5.0.
    - `DigestLine` was exported without a user.
    - `src/main.ts` is found without the `entry` line.
    - the schema URL now points to knip 6.

**Verified:**
- `tsc`, `lint:check`, knip, depcruise, the context cycles, `build` green
- unit tests with coverage: 951/951, thresholds met
- e2e: 378/378
- `npm run load-test` (autocannon 9) on the test database, 10 s per run, exit 0, no failed request. p97.5 in ms at 10 / 100 connections:
  - task list 145 / 1014
  - task detail 140 / 1043
  - task-progress 62 / 451
  - notifications 57 / 446
  - chat rooms 77 / 553
  - The last M30 run in PROGRESS.md: 179 / 1235, 122 / 1104, 104 / 815, 83 / 660, 93 / 749.
- `act` after DU3 and DU4: backend-tests (951/951, thresholds met), backend-e2e (378/378), docker (smoke test passed), restore drill (41 tables, 192 rows) all green

## 2026-12-14 – DU5: Frontend runtime packages

**Done:**
- Pinia 3 → 4.1: ESM only; `@vue/devtools-api` 8 is now a required peer, so it is a direct dependency. No code change.
- Vue Router 4 → 5.7: the file-based routing that moved into the package is opt-in (`vue-router/vite`). Without it nothing changes, except the scroll positions (below).
- `vue` 3.5.47, `axios` 1.22, `socket.io-client` 4.8.4, `vue-i18n` 11.5, `chart.js` 4.6, `vue-chartjs` 5.3.7, `bootstrap` 5.3.9, `sass` 1.109, `@lucide/vue` 1.91, `@fontsource-variable/inter` 5.3.2.
- `npm audit fix` (no `--force`) for the rest: `npm audit --omit=dev` finds nothing in the frontend.
- **Vue Router 5 and the browser storage (U8, yours):**
  - Vue Router 5 keeps the scroll positions in `sessionStorage` under `vue-router:scroll` (`{ "<history index><path>": { left, top } }`), so they survive a reload; there's no option to turn it off.
  - #149 promised an empty `localStorage` and `sessionStorage`, and two Cypress specs failed: `session-storage.cy.js`, `oauth-callback.cy.js`.
  - You decided 2026-12-14: the router's key is allowed.
  - The new command `cy.expectNoAppStorage()` (`cypress/support/commands.js`), used by both specs, checks:
    - `localStorage` is empty
    - `sessionStorage` holds no key but the router's
    - every entry in it is exactly `{ left, top }` with numbers
  - README (both languages) and `frontend/README.md` say so.
- Bundle (the main chunk, minified): 462 → 498 kB, gzip 160 → 172 kB. Measured per package from the source maps against a build of the DU4 commit:
  - axios 36 → 60 kB (inside 1.x)
  - Vue +8 kB, vue-i18n and intlify +4 kB
  - Vue Router −1 kB
  - the app's own code unchanged

**Tests reviewed:**
- `cy.expectNoAppStorage()`: red before (the old check on Vue Router 5); two mutations of the app caught, 3 of 4 tests red each time:
  - a token under its own key in `sessionStorage`
  - a token inside the router's entry
- Then green again.
- The Vitest warnings (379 `[Vue warn]`/`[intlify]` lines) are the same before and after, compared on the DU4 build.

**Verified:**
- `lint:check`, knip, `check:size`, `check:colors`, `check:i18n` green
- Vitest with coverage: 1242/1242
- `build` green
- Cypress, locally as in CI (test backend on 3001, preview build, Chromium): 121/121
- `act` frontend-tests green; `act` frontend-e2e before the fix: 118/121 (the two storage specs)

## 2026-12-14 – DU6: Frontend tooling

**Done:**
- Build and unit tests:
  - Vite 7 → 8.4 (Rolldown and Oxc); `vite.config.js` unchanged, no `rollupOptions` or `esbuild` options in it
  - `@vitejs/plugin-vue` 6.1
  - Vitest 4 → 5.1 with `@vitest/ui` and `@vitest/coverage-v8` 5.1
  - jsdom 27 → 31, `@vue/test-utils` 2.6
- Cypress 15 → 16.5:
  - `Cypress.env()` is gone, so public values reach the specs through `expose` (`Cypress.expose()`)
  - `CYPRESS_*` variables now fill only the private `env`, so `cypress.config.js` reads `CYPRESS_apiUrl` itself: the documented variable (CI, `frontend/README`) keeps working
  - `commands.js`, `lesson-editor.cy.js` and `chat-unread.cy.js` read `Cypress.expose('apiUrl')`
  - the eslint config gives `cypress.config.js` the Node globals
  - no `cy.exec`, `cy.end` or `Cypress.config()` setter in the specs; the cookie queries are only read
- Lint: eslint 9 → 10.17, `@eslint/js` 10, `eslint-plugin-cypress` 5 → 7, `eslint-plugin-vue` 10.13, `globals` 17.15, `jsonc-eslint-parser` 3.3.2.
- Other tools: knip 5 → 6.56 (pinned), `concurrently` 9 → 10, `json-server` beta.15, Playwright 1.66 with `@axe-core/playwright` 4.14.1.

**Checks of what the majors change:**
- Vitest 5 coverage thresholds still apply: `authStore.js` raised to 100 % failed the run (exit 1), then restored.
- `CYPRESS_apiUrl` reaches `expose` (loaded the config with and without it).
- `concurrently` 10 and `json-server` beta.15 start (the `npm run dev` pair; json-server on a spare port, then stopped).
- Playwright 1.66 needed its browser build (`npx playwright install chromium`, local cache); `npm run icons` then renders the four icons byte-identical to the committed ones.
- Bundle with Vite 8: main chunk 498 → 491 kB, gzip 172 → 167 kB.

**Verified:**
- `lint:check`, knip, `check:size`, `check:colors`, `check:i18n` green
- Vitest with coverage: 1242/1242, thresholds met
- `build` green
- Cypress 16, locally as in CI (Chromium): 121/121

**Audit:** `npm audit --omit=dev` (frontend) finds nothing. All 6 moderate findings left are in dev tools:
- `@intlify/eslint-plugin-vue-i18n` 4.5.1 (its newest) → `glob`, `minimatch`
- `@vue/test-utils` 2.6 (its newest) → `js-beautify` → `editorconfig`
- npm's only fix is a downgrade to an older major; they stay.

## 2026-12-14 – DU7: Audit, docs, CI

**Audit (`npm audit`, 2026-12-14):**

| App | Production (`--omit=dev`) | All, with dev tools |
|---|---|---|
| backend | 3 high (was 2 critical, 26 high, 5 moderate) | 3 high, 18 moderate, 1 low |
| frontend | none (was 11 high, 2 moderate) | 6 moderate |

- The 3 high findings are one: `effect` under Prisma 7.10's CLI config loader. It stays, for the reasons in DU3.
- The moderate and low ones are dev tools, all through `glob` and `minimatch`:
  - backend: Jest's coverage (`test-exclude`) and the Nest CLI
  - frontend: `@intlify/eslint-plugin-vue-i18n` and `@vue/test-utils` (`js-beautify`)
- npm's only fix for each of them is a downgrade (Jest 30.4, Nest CLI 12.0.13, older majors of the two frontend tools). They run only on developer machines and in CI, on our own files.

**Docs:**
- `README.md`, `README.de.md`, `backend/README.md`: NestJS 12 (Node 24 and the storage note came in DU1 and DU5).
- `backend/README.md`: run single test files through `npm test -- <file>`, because Jest needs the `--experimental-vm-modules` flag of the scripts.
- `SECURITY_REVIEW.md`: L12 fixed in #176, with the `effect` finding that stays.
- `THESIS_ALIGNMENT.md`: #176 notes on T31 (otplib 13) and T61 (measured again).

**`act`, every CI job on the final state:**
- frontend-tests: `check:i18n` ok, 1242/1242
- backend-tests: 951/951, thresholds met
- backend-e2e: 378/378
- frontend-e2e Chrome: 121/121
- frontend-e2e Edge: 121/121
- restore drill: 41 tables, 192 rows
- docker: smoke test passed
- No act container left.

## 2026-12-14 – DU7: Your manual check

Passed (you, 2026-12-14), on the dev database with Node 24, the Vite 8 dev server and Mailpit:
- login, reload and logout; Google sign-in
- registration with its confirmation mail (`testschuler1`, confirmed)
- chat live between two windows
- an upload to a task (a PNG on task 8) and opening it as a preview
- 2FA

Notes from the check:
- "Zu viele Versuche": the login limit of 3 attempts a minute per IP (since #22, February 2026), reached by switching accounts quickly. Not a change of #176.
- The preview opens as a `blob:` address on purpose (#174 SR3, SR11): the file comes through the authenticated download route, and only PDF, images and text open in a tab.
