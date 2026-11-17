# Frontend Redesign Progress – EffSync

This file is the running log for the frontend redesign planned in [FRONTEND_GOALS.md](FRONTEND_GOALS.md) (issue #147). The backend refactor (#144) has its own log in [PROGRESS.md](PROGRESS.md).

Each work session adds one entry at the bottom (newest last) with:

- **Date and milestone(s)** worked on (e.g. `2026-11-17 – FE1`)
- **Done:** what was changed, with commit hashes
- **Verified:** which checks were run and their results (tests, lint, knip, size, colors, screenshots with their paths, axe, overflow)
- **Learned:** anything surprising about the code that later sessions should know
- **Failed / open:** what didn't work, was rolled back or is left unfinished, and why

Tick the milestone checkbox in FRONTEND_GOALS.md only when its "Done when" condition is verified.

---

<!-- Session entries go below this line. -->

## 2026-11-17 – FE1: Tooling, checks and baselines

**Done:**
- `frontend/scripts/check-size.mjs` (`npm run check:size`): fails when a `.vue` file in `src/` has more than 800 lines.
- `frontend/scripts/check-colors.mjs` (`npm run check:colors`), with the baseline `scripts/check-colors.baseline.json`:
  - It finds hex, `rgb()`/`hsl()` and named colors (also camelCase style objects and `:style` bindings) outside `src/styles/tokens.css`.
  - It ignores comments (issue numbers like `#147`), anchors like `#feed`, and `rgb(var(--token))`.
  - The baseline stores a count per file. A count may not grow, and a lower count must be written with `--lower-baseline`.
- `frontend/scripts/screenshots.mjs` (`npm run screenshots`), with the new dev dependencies `@playwright/test` 1.65.1 and `@axe-core/playwright` 4.14:
  - It logs in through the form as the seed users (a fresh login per route) and sets the theme through `PATCH /users/me/settings`.
  - It captures 320, 375, 768 and 1440 px in both themes.
  - It writes `report.json` with overflow (C5), axe WCAG 2.0/2.1 A and AA (C6) and the Tab walk with a visible-focus check (C7). `--browser firefox` and `--strict` are available.
  - `frontend/screenshots/` is gitignored.
- CI: the steps "File size (check:size)" and "Colors only from the tokens (check:colors)" in the `frontend-tests` job.
- ESLint: Node globals for `scripts/**/*.mjs`.
- `frontend/README.md`: a section on the checks and how to run the screenshots against the test database.
- THESIS_ALIGNMENT.md: new claim **T131** (`06_…:68`), status Partial; the summary now says Partial 2 and Total 130.

**Verified:**
- `npx vitest run scripts`: 19 tests pass (`check-size.spec.js` 3, `check-colors.spec.js` 16).
- `npm run test:coverage`: 70 files pass with the thresholds.
- `npm run lint:check`: 0 errors. `npm run knip`: clean. `npm run build`: passes.
- `npm run check:size`: no file over 800 lines. The largest are `DocumentView.vue` 796, `AdminView.vue` 732 and `TaskForm.vue` 707.
- `npm run check:colors`: ok. **Baseline: 85 files, 2,375 literals.**
- The CI job `frontend-tests` ran locally with `act` 0.2.89 (Node 22). All steps succeeded, including both new checks.
- **Before values** (`npm run screenshots -- --routes /login,/dashboard,/tasks,/reset-password?token=x --out screenshots/FE1-before`; 32 shots, backend on the test database `effsync_test`):

  | Route | Shots with overflow (of 8) | Most elements past the edge | axe violating nodes | Focus stops without a visible style |
  |---|---|---|---|---|
  | `/login` | 0 | 0 | 2 (color-contrast) | 4 |
  | `/dashboard` (teacher) | 4 (320 and 375, both themes) | 98 | 80 (aria-progressbar-name, color-contrast, role-img-alt, scrollable-region-focusable) | 6 |
  | `/tasks` (teacher) | 4 (320 and 375, both themes) | 66 | 145 (color-contrast, select-name) | 31 |
  | `/reset-password?token=x` | 0 | 0 | 6 | 0 |

- Code review (`code-review`, medium) on the diff: 10 findings, all fixed in this milestone. Four were in the color check: the baseline without counts, issue numbers read as colors, camelCase properties missed, `rgb(var())` counted. Six were in the screenshot script: token expiry on long runs, `networkidle` with the socket, focus styles made with a border or background, the missing token check and the leaked request context, public routes with a query string, and invisible ancestors. Each color-check finding got a test first.

**Learned:**
- npm 11 (local) writes optional `@emnapi/*` entries into the lockfile that CI's npm 10 (Node 22) rejects in `npm ci`. Regenerate the lockfile with `docker run node:22 npm install --package-lock-only` after adding dependencies.
- An overflow check that excuses ancestors with `overflow: hidden` finds nothing in this app, because the old shell clips everything. Content that is cut off counts as overflow (R2). Only a container marked `data-scroll-x` may scroll sideways.
- The login page has no user setting, so the script sets its theme in the page. Logged-in pages get it through the server setting.

**Failed / open:**
- Firefox runs of the script aren't part of FE1's "Done when"; they're used from the screen milestones on (C4) and in FE17.
