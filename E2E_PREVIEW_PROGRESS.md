# E2E Preview Build Progress – EffSync

Log of issue #158; the plan is [E2E_PREVIEW_GOALS.md](E2E_PREVIEW_GOALS.md).

## 2026-12-09 – EP1: Cypress against a preview build

**Done:**
- CI (`frontend-e2e`): the step "Build and serve the frontend" runs `vite build` with `VITE_API_URL` and `VITE_WS_URL`, then `vite preview --host 127.0.0.1 --port 5173 --strictPort`. The address stays the same, so the cookie setup (#149) and `CYPRESS_baseUrl` are unchanged.
- `cypress.config.js`: `defaultCommandTimeout` 15 000 → 4 000 and `requestTimeout` 20 000 → 5 000, Cypress's own defaults.
- `package.json`: new `test:e2e:dev`, and `test:e2e:open`, with `--config defaultCommandTimeout=15000,requestTimeout=20000` for the cold dev server.

**Verified:**
- **Deep links:** `vite preview` answers `/schedules` with 200 and `/auth/callback` with the app's `index.html`.
- **S1:**
  - `lint`, `knip`, `check:size`, `check:colors`, `check:i18n` and `build` pass.
  - `test:coverage` 1123 of 1123, run during the first `act` run below.
- **S2:** local, preview build, Chromium: 102 of 102 in 02:37 (dev server in #156: 03:46).
- **S3:** `act -j frontend-e2e`, three runs in a row, all 102 of 102:

  | Run | Total | `accessibility` | Other specs | Whole job |
  |---|---|---|---|---|
  | Baseline (#156, dev server) | 03:33 | 02:53 | 00:02–00:10 each | – |
  | 1 (Vitest coverage running at the same time) | 03:25 | 03:00 | 00:01–00:06 each | 452 s |
  | 2 | 02:21 | 01:57 | 00:01–00:05 each | 295 s |
  | 3 | 02:23 | 01:59 | 00:01–00:05 each | 295 s |

- **Dev server:** `npm run test:e2e:dev` with `create-task` and `lesson-editor` against the Vite dev server passed, 2 of 2 in 00:14. `test:e2e:open` takes the same `--config` but was not opened, as this machine has no display.
- **Review:** `code-review` on the diff found nothing.

**Learned:**
- The lower timeouts held even in run 1, while the Vitest coverage run loaded the machine. On the preview build, no command came near 4 s.
- `accessibility.cy.js` is still most of the run. Its time goes to axe and the widths, not to page loads.

**Decided alone** (the plan left it open):
- The preview defaults are exactly Cypress's defaults (4 s and 5 s). No value in between was needed, as three runs, one under load, passed.

## 2026-12-10 – EP2: Edge in a browser matrix

**Done:**
- `frontend-e2e` has `strategy.matrix.browser: [chrome, edge]` with `fail-fast: false`.
- The job is named `Frontend E2E (Cypress, <browser>)` and runs `npx cypress run --browser ${{ matrix.browser }}`.
- Nothing else changed; the image `cypress/browsers:…-edge-141.0.3537.92-1` already had Edge.

**Verified:**
- **S3:** `act -j frontend-e2e`, one matrix entry at a time:

  | Browser | Total | `accessibility` | Other specs | Whole job |
  |---|---|---|---|---|
  | Edge 141 (headless) | 02:44 | 02:16 | 00:01–00:06 each | 322 s |
  | Chrome 141 | 02:25 | 02:01 | 00:01–00:05 each | 293 s |

  Both passed 102 of 102; Cypress reports "Browser: Edge 141 (headless)".
- **Review:** `code-review` on the diff of EP2 and EP3 found nothing.

**Learned:**
- Edge runs about 20 s slower than Chrome over the whole run, almost all of it in `accessibility.cy.js`.
- On GitHub both entries run in parallel, so the pipeline takes as long as its slowest job, not longer.

**Decided alone:**
- `fail-fast: false`, so a failure in one browser doesn't cancel the other's run and both results stay visible.
- The browser is in the job's name. No branch protection requires the old name `Frontend E2E (Cypress)`; checked with `gh api …/branches/development/protection` (404, not protected).

## 2026-12-10 – EP3: Vitest timeout, docs and final verification

**Done:**
- `vite.config.js`: `testTimeout` 15 000 → 10 000, with the measurement in the comment.
- `THESIS_ALIGNMENT.md`: T71 Implemented (evidence: the matrix job, EP2). The summary has 125 Implemented and 0 Partial.
- `FOLLOW_UP_PLAN.md`:
  - G8 and G11 are marked done.
  - The order no longer pairs G7 with G12 (done in #149).
  - Item 7 strikes G11 and G8.
- READMEs:
  - The frontend READMEs (en, de) list `test:e2e` (preview build, default timeouts) and `test:e2e:dev` / `test:e2e:open` (dev server, 15 s).
  - They describe the CI run in Chrome and Edge against a preview build, and the local runs.
  - The root READMEs' test line uses `test:e2e:dev`, as it runs against the dev server.

**Verified:**
- **Vitest timings** (JSON reporter, 1123 tests):

  | Run | Slowest | Next | Over 2 s | Over 5 s |
  |---|---|---|---|---|
  | During an `act` Cypress run (coverage) | 3.2 s | 2.6 s (`router.spec.js`) | 2 | 0 |
  | Idle | 3.2 s | 0.9 s | 1 | 0 |

  The 3.2 s test (`TaskMembers.integration.spec.js`, "should clear messages after timeout") waits 3.1 s on purpose.
- **S1:** `test:coverage` 1123 of 1123 with the 10 s limit; `lint`, `knip`, `check:*` and `build` as in EP1 (no source change since).
- **S3:**
  - `act -j frontend-tests`: 1123 passed, job succeeded.
  - `frontend-e2e` in both browsers: see EP2.
  - The backend jobs are untouched by this issue and were not run again.
- **Review:** see EP2 (one review over both milestones).

**Decided alone:**
- **10 s, not the 5 s default:** 10 s gives a threefold margin over the slowest test under load. 5 s would leave only 1.5×, close to what FE17 once saw (5 to 6 s).
- **No `deps.optimizer` or `server.deps.inline`:** with the slowest test at 3.2 s there was nothing left to warm. A new optimizer setup would have been a change without a measured need.
- **The root READMEs point to `test:e2e:dev`:** their test line is the local quick start, which runs the dev server.

## 2026-12-10 – Pushed, PR #159

**Verified on GitHub** (run 48428886674): all six jobs passed.

| Job | #157 (dev server) | #159 (preview build) |
|---|---|---|
| Frontend E2E (Cypress, chrome) | 2m58s | 2m37s |
| Frontend E2E (Cypress, edge) | – | 3m39s |
| Frontend Tests | – | 2m29s |
| Backend Tests / Backend E2E | – | 1m11s / 1m30s |

**Learned:**
- On GitHub the Chrome job is 21 s faster than before.
- The Edge job is the slowest one, at 3m39s. The pipeline therefore waits about 40 s longer than with Chrome alone. That is the price of the Edge run on every CI run, as decided.
