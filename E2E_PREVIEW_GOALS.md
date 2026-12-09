# E2E Preview Build Goals – EffSync

Issue #158, branch `158-e2e-preview-build-edge` (from `development` at `ab4bdb5`, which has the merged #156). Analysis date: 2026-12-09.

This file plans G11 and G8 in [FOLLOW_UP_PLAN.md](FOLLOW_UP_PLAN.md): the Cypress job runs against a built frontend instead of the cold dev server, and runs in Edge as well as Chrome. Progress is logged in [E2E_PREVIEW_PROGRESS.md](E2E_PREVIEW_PROGRESS.md), created in milestone EP1.

Status: **decisions O1 and Q15 taken by the user on 2026-12-09; the user asked for the issue to run overnight without waiting for a plan approval, deciding alone where the plan is silent and listing those decisions for a later check (see "Decisions log").**

## Summary

- `frontend-e2e` builds the frontend once and serves it with `vite preview`, on the same address as before (`127.0.0.1:5173`).
- The job runs as a matrix in Chrome and Edge, in parallel. The `cypress/browsers` image already has Edge 141.
- The Cypress timeouts raised for the cold dev server (FE16) go back towards the defaults for the preview run. A run against the dev server keeps the long ones through its own script.
- Vitest's 15 s test timeout (FE17) is measured again and lowered only where it holds.
- T71 becomes Implemented.

## 1. Analysis

### 1.1 What exists

- **CI** (`.github/workflows/ci.yml`, job `frontend-e2e`):
  - The job runs in the container `cypress/browsers:node-22.21.0-chrome-141…-ff-144.0-edge-141.0.3537.92-1`.
  - It starts the backend from its build on the seeded test database (port 3001).
  - It then starts `npx vite --host 127.0.0.1 --port 5173` with `VITE_API_URL` and `VITE_WS_URL` set, and runs `npx cypress run --browser chrome`.
- **Cypress** (`frontend/cypress.config.js`):
  - `defaultCommandTimeout: 15000` and `requestTimeout: 20000` (FE16, because of the cold dev server).
  - 8 specs with 102 tests. `accessibility.cy.js` (87 tests) takes about 3 of the 3.5 minutes.
- **Vitest** (`frontend/vite.config.js`): `testTimeout: 15000` (FE17, cold transforms of the views).
- **Dev-only code:** only the route `/ui-katalog` (`import.meta.env.DEV`). No Cypress spec uses it; the screenshot script does, and it keeps running against the dev server.
- **Scripts:** `test:e2e` (`cypress run`) and `test:e2e:open`; the READMEs say they run against the running dev server.
- **Branch protection:** `development` and `main` have none, so the job's name can change without breaking a required check.

### 1.2 Baseline (#156, LE3)

| Run | Total | `accessibility` | Other specs |
|---|---|---|---|
| `act`, dev server | 03:33 | 02:53 | 00:02–00:10 each |
| local, dev server | 03:46 | 03:02 | 00:02–00:11 each |

### 1.3 Thesis claims touched

- **T71** (NFA-15, "compatible with current Chrome, Firefox and Edge"): Partial. Open question O1 is now decided: an Edge run on Linux in CI is enough.

### 1.4 Risks found

- **R1:** the build bakes `VITE_API_URL` and `VITE_WS_URL` in at build time. The CI step must set them on `vite build`, not on `vite preview`.
- **R2:** `vite preview` must answer deep links (`/schedules`, `/auth/callback`) with `index.html`. Vite's default `appType: 'spa'` does this; checked in EP1.
- **R3:** lower timeouts can make a run flaky on a busy machine. Every lowering is checked over several runs, and a value that fails once goes back up.
- **R4:** two matrix jobs under `act` start at the same time and share the machine. In `act` they run one by one (`--matrix browser:<name>`).

## 2. Definition of done

- [x] `frontend-e2e` builds the frontend and runs Cypress against `vite preview`; all specs pass. (`act`)
- [ ] The job runs in Chrome and in Edge as a matrix, both green. (`act`, then GitHub)
- [x] The Cypress timeouts are lower than 15 s / 20 s for the preview run and hold over three runs in a row; the time per spec is logged against the baseline.
- [x] `npm run test:e2e:dev` runs Cypress against the dev server with the long timeouts; `test:e2e` and `test:e2e:open` still work.
- [ ] Vitest's timeout is measured again and lowered where it holds, or kept with the reason in the log.
- [ ] CI is green: the frontend jobs and both Cypress runs locally with `act`; the backend jobs are untouched.
- [ ] `THESIS_ALIGNMENT.md` T71 is Implemented; `FOLLOW_UP_PLAN.md` marks G8 and G11 done and fixes the order (G12 was done in #149); the READMEs describe the preview run and the new script.
- [ ] Pushed and a PR opened to `development` (allowed by the user for this issue); the GitHub run is green in both browsers.

## 3. Constraints

- No change to the application code or the specs' assertions. Only CI, config, scripts and docs.
- Tests run against the test DB only (`effsync_test`, port 5433, backend `.env.test` on 3001). `migrate reset` only with `PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION="Yes, reset effsync_test"`.
- `thesis/` is read-only.
- English in code, docs and git.

## 4. Milestones

### Standard checks

- **S1 Frontend:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build`, `test:coverage`.
- **S2 Cypress locally:** the preview build against the backend on the test DB, in Chromium (no Chrome or Edge installed on this machine).
- **S3 `act`:** `frontend-tests`, and `frontend-e2e` once per browser (`--matrix browser:chrome`, `--matrix browser:edge`).
- **S4 Docs:** the thesis alignment row and the READMEs match what the code does.

### Milestones

- [x] **EP1: Cypress against a preview build** (proposals P1, P2)
  - CI: `vite build` with the API addresses, then `vite preview --host 127.0.0.1 --port 5173 --strictPort`; the wait loop and the log on failure as before.
  - `cypress.config.js`: lower timeouts for the preview run; the comment names #158.
  - `package.json`: `test:e2e:dev` (and `test:e2e:open`) with the long timeouts through `--config`.
  - **Done when:** S1, S2 and S3 (Chrome) pass; deep links work; the per-spec times are logged; the lowered timeouts hold three `act` runs in a row.
- [ ] **EP2: Edge in a browser matrix** (proposal P3)
  - `strategy.matrix.browser: [chrome, edge]`, `fail-fast: false`, the job name shows the browser.
  - **Done when:** S3 passes in both browsers.
- [ ] **EP3: Vitest timeout, docs and final verification** (proposal P4)
  - Measure the slowest Vitest tests with and without load; lower `testTimeout` only where it holds.
  - Docs: T71, G8/G11 and the order in `FOLLOW_UP_PLAN.md`, the READMEs.
  - Push and open the PR; check the GitHub run.
  - **Done when:** every box in section 2 is ticked.

## 5. Workflow per milestone

1. **Tests first** where they apply; here mostly a failing or slow run before the change.
2. **Implement** the steps.
3. **Verify every "Done when" point**, including the standard checks.
4. **Review:** the `code-review` skill on the milestone's diff; fix the findings in the same milestone.
5. **Log it** in E2E_PREVIEW_PROGRESS.md: date and milestone, Done (commit hashes), Verified (commands and numbers), Learned, Failed or open.
6. **Tick the checkbox** in this file.
7. **Commit like a human:** `#158: <type>: <description>`, no trailers.
8. **Next milestone.** Push only at the end of EP3.

When the plan is silent, decide, log the decision below with its reason, and go on.

## Proposals

- **P1 The preview build in CI.**
  - Same address and port as the dev server (`127.0.0.1:5173`), so `CYPRESS_baseUrl`, the backend's `FRONTEND_URL` and the cookie setup stay as they are.
  - The build is the production build (`vite build`), so `/ui-katalog` is absent; no spec uses it.
- **P2 Timeouts by script, not by guessing the server.**
  - The defaults in `cypress.config.js` fit the preview build; the values are found by measuring, starting from Cypress's own defaults (4 s and 5 s).
  - `test:e2e:dev` and `test:e2e:open` pass `--config defaultCommandTimeout=15000,requestTimeout=20000`. That works the same on every OS, unlike an environment variable in an npm script.
- **P3 Edge on every CI run.** Decided by the user: a matrix next to Chrome, on every push and pull request. `fail-fast: false`, so a failure in one browser still shows the other's result.
- **P4 Vitest only with numbers.** The FE17 limit came from cold imports under load. It is lowered only if the slowest test stays well under the new limit while the machine is busy (e.g. during an `act` run); otherwise it stays, and the log says why.
- **Not in scope:** the screenshot script in Edge (`--browser msedge`). Edge isn't installed on this machine and the script is a development tool; T71 is covered by the CI run.

## Decisions log

- 2026-12-09 (user): O1, an Edge run on Linux in CI is enough for T71.
- 2026-12-09 (user): Q15 revised, CI tests a preview build; the dev server stays for local runs.
- 2026-12-09 (user): Edge runs on every CI run.
- 2026-12-09 (user): push and PR allowed for this issue once everything is green locally; no merge.

## Open questions

None.
