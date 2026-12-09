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
