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

## 2026-11-17 – FE2: Cypress in CI

**Done:**
- New CI job `frontend-e2e`. It runs in the container `cypress/browsers:node-22.21.0-chrome-141…` with a PostgreSQL 17 service. It migrates and seeds the test database, starts the backend (`.env.test`, port 3001) and Vite (`127.0.0.1:5173`), then runs `npx cypress run --browser chrome`.
- `cypress/support/commands.js`:
  - `cy.login(role)`: a real login through the API with the seed users from `scripts/seed-users.mjs`, shared with the screenshot script.
  - `cy.isolateFromBackend()`: every unstubbed `/api` call fails.
  - `cy.visitAs(path, user)`: a fake session, with a WebSocket that never connects.
  - `cy.cleanUpTask` with `/api` and a token.
- Specs rewritten for the routes and session format since #144:
  - `create-task` runs against the real backend.
  - `documents` and `oauth-callback` are isolated.
  - `notifications` and `email-preferences` were rewritten: they faked `effsync_auth` and `effsync_notifications` in localStorage, which the app no longer uses. Same intent: show, filter, read and delete notifications; load and save preferences.
- `cypress.config.js`: viewport 1280×800, `env.apiUrl`.
- Screenshot script: a role's login is reused for up to 8 minutes, without the refresh token, with clear errors for throttling, failed logins and 2FA.
- `check:colors`: reads only declarations, not selectors; `--write-baseline` refuses an existing baseline.

**Verified:**
- Locally, `npx cypress run --browser chromium`: 5 specs, 12 tests, all pass. Before: 1 of 21.
- `act -j frontend-e2e`: green twice in a row, about 2.5 minutes per run.
- `npx vitest run scripts`: 20 tests pass. Lint and knip are clean. `check:colors`: 85 files, 2,375 literals, unchanged.
- A stubbed spec opened no socket connection on the running backend (backend log unchanged).
- Code review (medium): 10 findings, all fixed:
  - socket isolation
  - weak assertions in `create-task` and `notifications`
  - stale refresh tokens and unclear login errors in the screenshot script
  - the token check in `cy.login`
  - the task id reset
  - selectors read as colors
  - the `--write-baseline` guard
  - the duplicated seed users

**Learned:**
- Cypress's Electron paints no frames in this headless setup (no text, transitions never finish), so the specs run in Chrome or Chromium.
- `cy.intercept` can't stop WebSockets; stubbed specs need a fake `window.WebSocket`.
- A catch-all `**/api/**` intercept also catches Vite's modules under `/src/api/`.
- After a reload the app loads the user from `/users/profile`.
- The `cypress/browsers` image has no `curl`, and `localhost` resolved differently for Vite and Node there.

**Failed / open:**
- The image also contains Edge, a possible way to settle O1 (T71) in FE17.

## 2026-11-18 – FE3: Design tokens, theme switch and base components

**Done:**
- `src/styles/tokens.css`, taken from `documents/redesign/mockups/tokens.css`:
  - light, and dark under `[data-theme="dark"]`
  - new: `--primary-rgb`/`--primary-text-rgb` for Bootstrap, and six avatar colors
  - the font is `Inter Variable` from `@fontsource-variable/inter`
- `src/styles/base.css` (font, colors, focus ring, selection, scrollbars, `.num`, `.sr-only`, the Lucide stroke, reduced motion) and `src/styles/bootstrap-theme.css` (`--bs-*` pointing at the tokens). `main.js` imports them after `style.css`.
- New dependencies: `@fontsource-variable/inter` 5.3.0 and `@lucide/vue` 1.74.0 (decisions Q5, Q18). The lockfile was regenerated with Node 22's npm.
- `settingsStore.apply()` sets `data-theme` and `data-bs-theme` on `<html>`. The `dark-mode` body class stays until FE17.
- `src/config/taskStatus.js` holds the statuses (Offen, In Arbeit, In Prüfung, Pausiert, Erledigt) and the priority traffic light; an unknown priority gives `null`. Also new:
  - `src/utils/dueLabel.js`: "heute/morgen fällig", "in n Tagen", "Überfällig seit n Tagen", and `formatDue`
  - `src/utils/remaining.js`
  - `src/utils/initials.js`, the one rule for initials, now also used by `TaskMemberChips`, `TaskMembersList` and `UserProfileView`
  - `src/composables/useNow.js`, a shared minute clock
- 17 base components in `src/components/ui/`: `UiButton`, `UiIconButton`, `UiField`, `UiInput`, `UiSelect`, `UiTextarea`, `UiSegmented`, `UiFilterChip`, `StatusChip`, `PriorityFlag`, `DueChip`, `UiProgress`, `UiToggle`, `UiPanel`, `UiAvatar` (around `UserAvatar`), `UiDialog`, `UiMenu`.
- `src/views/UiCatalogView.vue` at `/ui-katalog`, registered only when `import.meta.env.DEV`. `src/assets/logo-mark.svg`.

**Verified:**
- Tests first: the specs for the utils, the config, `settingsStore` and the 17 components failed first, then passed.
- `npx vitest run`: 91 files, 624 tests pass (FE2: 70 files).
- `npm run test:coverage` thresholds hold. Lint: 0 errors. Knip: clean. `check:size`: ok.
- `check:colors`: ok; the new files hold no color literals. The baseline is unchanged: 85 files, 2,375 literals; no old file was touched except for initials.
- The build contains no catalog code (`grep -rl 'EffSync Designsystem' dist/`: 0 files).
- The `frontend-tests` job with `act`: succeeded.
- No emoji in the new files.
- C4 against frame 2-2 (`npm run screenshots -- --routes /ui-katalog --full`, `screenshots/FE3/`, 320, 375, 768 and 1440 in both themes):
  - Matching: the color swatches, the status, due-date and priority chips, the type scale, buttons (all variants, disabled, loading), the form fields including the error state, the segmented controls, the filter chips and the toggle.
  - Not yet shown: the task card of frame 2-2, which comes with FE8.
- C5: 0 overflowing shots. C6: 0 axe violations. C7: 0 focus stops without a visible style, plus the keyboard tests of `UiSegmented`, `UiDialog` and `UiMenu`.
- The old screens (`screenshots/FE3-old/`, `/dashboard` and `/tasks`) don't break. The dark-blue project names on the dark dashboard were the same before FE3 (`FE1-before`); FE7 replaces them.
- Code review (medium): 10 findings, all fixed with tests first:
  - a `UiSelect` value that matches no option
  - `UiMenu` Escape closing a surrounding dialog
  - `UiMenu` ref order
  - `UiSegmented` without a tab stop
  - the `UiDialog` trap when the panel has the focus
  - link hover in Bootstrap
  - the select chevron in dark mode (`data-bs-theme`)
  - `DueChip` without a clock
  - the made-up "Mittel" priority
  - four rules for initials

**Learned:**
- **Never use Bootstrap class names in new components:** a `.row` in the catalog took Bootstrap's grid rule, `> * { width: 100% }`.
- Bootstrap 5.3's `a:hover` reads `--bs-link-hover-color-rgb`, not `--bs-link-hover-color`.
- Its select chevron only switches with `data-bs-theme`.
- Lucide's Vue package uses the new names: `CircleExclamationPoint`, `TriangleExclamationPoint`, `ClockExclamationPoint`.

**Failed / open:**
- The `TaskMembersList` spec pinned the old fallback `'UD'` for a missing first name; the shared rule shows `'D'`. Changed deliberately (FE3 review, one rule).

## 2026-11-18 – FE4: German and English, language saved per user

**Done:**
- **Backend** (the only approved backend change, decision L2), in the `identity-access` context:
  - `user_settings.language VARCHAR(5)`, nullable, with the migration `20261118100000_user_settings_language`. Null means "not chosen yet".
  - The domain has `LANGUAGES` and `UserSettings`.
  - The port's `save` answers the stored settings, so a `PATCH` is one round trip.
  - `UpdateUserSettingsDto` takes `theme` and `language`, both optional. `null` gives 400 (`ValidateIf` instead of `IsOptional`).
  - Swagger texts updated. `GET/PATCH /users/me/settings` answers `{ theme, language }`. No other route or table changed.
- **Frontend:**
  - `vue-i18n` 11.4.22 with `src/i18n.js` (Composition API, German as default and fallback, `setLocale` sets `<html lang>`, `intlLocale` gives `de-AT`/`en-GB`).
  - `src/locales/de.json` and `en.json`: 24 keys.
  - `settingsStore` handles the language:
    - Before login, the browser's last choice applies.
    - After login, the server's language wins. If the server has none, the choice from before login is stored for the user.
    - With overlapping saves only the newest counts.
    - The language has its own error (`language.saveError`).
    - At logout the language stays as this browser's choice.
  - `LanguageSwitch` (Deutsch / English) is in the account menu (`LayoutView`, until FE5 moves it), in `GeneralSettings` and on the login page (`local`).
  - The FE3 texts became keys: statuses, priorities (`PRIORITIES` labels now follow the language on the old screens too), `dueLabel`, `remaining`/`formatRemaining`, `formatDue` per language, and `UiDialog`'s close button.
  - `check:i18n` (`scripts/check-i18n.mjs`) checks key parity, unused keys and a stale baseline.
  - ESLint `@intlify/vue-i18n/no-raw-text` runs for every `.vue` file not on `scripts/check-i18n.baseline.json` (82 of 111 files; `UiCatalogView` is exempt as a development tool).
  - CI step "Both languages complete (check:i18n)". The screenshot script got `--lang`.
  - `frontend/README.md` got a "Design system and languages" section, and the German twin `frontend/README.de.md` is new.
- **Old login page:** the "oder" divider uses `--text-muted` (axe color-contrast, also present before), and the old global login button rules skip the new `ui-` components.

**Verified:**
- Tests first, except for `LanguageSwitch.vue`: its spec and the component were written together.
- Backend:
  - `npx jest`: 709 tests pass.
  - `npm run test:e2e`: 35 suites, 191 tests, on the test database `effsync_test`, reset with your consent (decision T1).
  - lint, knip, depcruise (errors and context cycles) and `tsc` are clean; the build passes.
- Frontend:
  - 94 files, 651 tests pass, with the coverage thresholds.
  - Lint: 0 errors, which includes the raw-text rule. Knip: clean. Build: passes.
  - `check:size` ok; `check:colors` ok, baseline 2,375 → 2,373; `check:i18n` ok, 24 keys, 82 files with raw text left.
  - The raw-text rule bites: raw text added to `UiPanel` gave `no-raw-text`.
- C4–C6 in both languages (`npm run screenshots -- --routes /ui-katalog,/login --lang de|en`, `screenshots/FE4/`): 0 overflow, 0 axe violations, 0 focus stops without a style. The English chips read Open, In progress, In review, On hold, Done, "Overdue by 4 days", "due tomorrow", "in 3 days", and Low to Urgent.
- Code review (medium): 10 findings, all fixed with tests first:
  - the catalog's status menu
  - `null` getting past the DTO
  - "never chose" versus "chose de", which made the column nullable
  - overlapping language saves
  - a shared, untranslated error
  - the logout behavior, now documented as part of L2
  - two sources of priority labels
  - the fragile `:not([class^="ui-"])`, now `[class*=…]`
  - two round trips per `PATCH`
  - an e2e test depending on the order of tests
- The CI jobs `frontend-tests`, `backend-tests`, `backend-e2e` (35 suites, 191 tests) and `frontend-e2e` all succeeded with `act` on the final state. `backend-e2e` first failed at "Set up job": its database service binds port 5433, which the local test database was using ("port is already allocated"). With the local database stopped it succeeded.

**Learned:**
- `@IsOptional()` also skips `null`; `@ValidateIf((_, v) => v !== undefined)` rejects it.
- A column default `'de'` would turn every theme save into a stored language choice. Null keeps "not chosen" apart.
- The `act` jobs copy the working tree when each job starts: don't edit files while they run. Before `act -j backend-e2e`, stop the local test database, because both use port 5433.
- After an e2e run the test database holds the test seed. Recreate the container and run `prisma db seed` before taking screenshots.

**Failed / open:**
- Nothing open.
