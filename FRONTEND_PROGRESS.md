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

## 2026-11-18 – FE5: App shell (sidebar, top bar, search, phone navigation)

**Done:**
- `src/views/LayoutView.vue` went from 705 to 118 lines. It keeps only the grid, the loading of settings, profile picture, notifications and tasks, and `<router-view>`. The new parts are in `src/components/layout/`:
  - `AppSidebar.vue`: per role from `src/config/navigation.js`, the one source for sidebar, bottom bar and sheet. It has the "Neue Aufgabe" button, the main areas with the open-task count (counted as the dashboard does) and the unread chat messages, "Schule", and "Verwaltung" with the gear (only admin and superuser, T76).
  - `AppTopbar.vue`: logo mark and wordmark, the search ("Aufgaben, Projekte und Personen suchen", "Suchen" on phones, `/` focuses it), the theme toggle top right (`06_…:68`), `NotificationMenu.vue` and `AccountMenu.vue`. The account menu has profile, settings, "Meine Rechte" (`/permissions`, W3), the language and logout.
  - `BottomNav.vue`, `MoreSheet.vue` (a `UiDialog` with the new `placement="bottom"`) and `NewTaskFab.vue`, below 900 px (Q12).
  - `SearchResults.vue` restyled: Lucide icons per type, texts from the message files; `searchStore` returns message keys.
- "Neue Aufgabe" opens `/tasks?new=1`. `TaskView` opens the empty form at once and takes `new` out of the address.
- New composables: `usePopover`, `useMediaQuery`, `useNewTask`. `taskStore.getTasks()` shares one request between calls that overlap.
- A skip link "Zum Inhalt springen". The shell is a fixed screen: only the content scrolls, as in the old layout. Routes with `meta.fill` (the chat) get the full height.
- 52 new keys in `de.json` and `en.json` (76 in all).

**Verified:**
- Tests first. Specs: `AppSidebar`, `AppTopbar`, `BottomNav`, `MoreSheet`, `navigation`, `usePopover`, `LayoutView`, plus additions to `SearchResults`, `searchStore`, `TaskView`, `UiDialog` and the task store.
- C1:
  - Vitest: 101 files, 685 tests (before 94 / 651), coverage thresholds hold.
  - lint 0 errors, knip clean, build passes.
- C2: `check:size` ok; `LayoutView.vue` 118 lines (target ≤ 150).
- C3: `check:colors` ok, baseline 2,373 → 2,281 literals (85 → 83 files). Every new shell file has 0 literals.
- C4–C6:
  - Command: `npm run screenshots -- --routes /dashboard,/tasks,student:/tasks,admin:/dashboard,/chat --widths 320,375,768,1440 --lang de|en`, giving `screenshots/FE5/de/` and `screenshots/FE5/en/`, 40 shots each.
  - Shell regions (top bar, sidebar, bottom bar, FAB, menus, sheet): 0 elements past the edge, 0 axe violations and 0 focus stops without a style, in both languages and themes.
  - The open states were checked with axe as well: account menu, notification menu, search results and the "Mehr" sheet at 1440 and 375 px, light and dark. All clean after the fixes below.
- Checklist against 1-2, 4-2, 14-2 and 16-2 (shell regions): it matches.
  - Logo and wordmark top left; search centered; toggle, bell with badge and avatar top right.
  - Sidebar groups with labels and the "Neue Aufgabe" button; the active item as a tinted pill; content on a white sheet with radius 20.
  - On phones: no sidebar, the bottom bar with 5 items, the floating "+".
- C7: the Tab order is skip link, logo, search, toggle, bell, account, "Neue Aufgabe", then the sidebar items. Escape closes the menus and the sheet and returns the focus to their button, tested in `usePopover.spec.js`, `MoreSheet.spec.js` and in the browser.
- C8: all 5 Cypress specs pass locally. The CI jobs `frontend-tests` and `frontend-e2e` succeed with `act` on the final state (the backend is unchanged in FE5).
- C9: T43, T67, T68 and T76 in THESIS_ALIGNMENT.md now point into the new files, with the tests that pin them.
- C10: the shell files have no emoji and no raw text; `check:i18n` ok, 80 files left on the baseline (before 82).
- Code review (medium): 8 findings, all fixed with tests where they can be tested:
  - the lost fixed height (chat)
  - `:global(body.dark-mode) .x` halves still coloring `<body>`
  - two `GET /tasks` at once
  - `?new=1` waiting for the list
  - the sidebar sticking under a scrolled-away top bar
  - `/` escaping an open dialog
  - `aria-haspopup="true"` on panels that aren't menus
- Bugs found on the way:
  - The wordmark's gray failed contrast; it now uses `--text-muted` instead of `--brand-gray`.
  - The bell badge in dark was white on light pink; it now uses `--danger` with `--text-on-danger`.
  - "Abmelden" uses `--st-overdue` as text.
  - The shell didn't handle a failed task load, which broke 3 stubbed Cypress specs.

**Learned:**
- `:global(X) .y` in a scoped style compiles to a bare `X` rule (also noted in M26). Here it painted the new shell's background from `TaskMembersList` and `SubtaskBuilder`. A plain `X .y` in a scoped block is scoped correctly. The pattern is still in 14 old files (dashboard, chat, login and password views), which their milestones rewrite.
- axe flags `label-content-name-mismatch` for an `aria-label` next to visible initials, even when they are `aria-hidden`. A hidden text inside the button avoids it.
- With the content scrolling inside `<main>`, the screenshot script's `--full` only captures the screen. FE7 needs a fix there if full pages are needed.

**Failed / open:**
- The old dashboard and task views inside the new shell still have overflow at 320/375 px and their own axe findings. The axe findings are progress bars without names, contrast, canvases without text, unnamed selects and a scroll area that can't be focused; on `/tasks` there are also 6 controls without a focus style. The plan expects this ("old views sit inside the new shell and look mixed"); FE7 (dashboard) and FE8 (board) replace them.
- C3/C10 exception: `TaskView.vue`, `TaskMembersList.vue` and `SubtaskBuilder.vue` got only small FE5 fixes and stay on the color and i18n baselines with their emoji until FE8 and FE9.

## 2026-11-18 – FE6: Login and account pages

**Done:**
- `src/components/auth/AuthLayout.vue` frames all account pages (frames 9-2, 8-2):
  - the full logo (`src/assets/logo-full.svg`, a copy of `logos/EffSync.svg`, I5) centered above the heading
  - language and theme top right: only for this browser before login, saved when signed in (the 404 page)
  - "EffSync · Diplomarbeit HTL BULME Graz" below the card
  - on phones the card has no shadow
  - shared form styles in `src/components/auth/auth-form.css`
- Rewritten on it, all texts in German and English:
  - `LoginView` (395 → 137 lines): labels above the fields, an eye button for the password, "Passwort vergessen?" right-aligned, a full-width primary button, "oder", "Mit Google anmelden" without a logo (I3), "Noch kein Konto? Registrieren", and the 2FA step with one numeric 6-digit field.
  - `RegisterView`: the backend's rules (`CreateUserDto`) as help and attributes, first and last name side by side.
  - `ForgotPasswordView` (the Google-colored "G" removed, I3), `ResetPasswordView`.
  - `AuthCallbackView`: a loading state; a failure, or an arrival without a token, goes back to the login with "Die Anmeldung mit Google hat nicht geklappt."
  - `NotFoundView`.
- New parts:
  - `ThemeToggle.vue` (shared with the FE5 top bar).
  - `UiPasswordInput.vue`.
  - `utils/serverMessage.js` (`serverMessage`, `messageText`: a message key or the server's German text, decision L3).
  - `utils/withoutKeys.js`.
  - `settingsStore.setTheme(theme, { save })` and `toggleDark({ save })`: before login the toggle only switches the page.
- `httpClient` marks a 429 as `rateLimited`. The login shows its own translated text and, without an answer, "Der Server ist gerade nicht erreichbar."
- Registration bug fixed: the page read `error.response.data.errors`, which NestJS never sends, so every rejected registration said only "Ein Fehler ist aufgetreten." It now shows the server's message.
- Global CSS: the old login and switch rules are deleted from `style.css` (144 lines fewer). The old global element rules with `!important` (`body.dark-mode input`, `label`, `h1`, `h2`, tables, and the global `text-decoration: none`) now skip everything inside `.ds`. Specificity is unchanged, via `:not(:where(.ds *))`.
  - In dark mode, these rules had colored the new fields, headings and the FE5 search field.
  - The class `ds` is on the shell parts, `UiDialog` and `AuthLayout`. New screens put it on their root until FE17 removes the old rules.
- Screenshot script: `public:/path` for any path without a login. Public pages switch through their own theme toggle, which is only clicked when the page shows the other theme.

**Verified:**
- Tests first. New specs: `AuthLayout`, `ThemeToggle`, `UiPasswordInput`, `RegisterView`, `ForgotPasswordView`, `NotFoundView`, `serverMessage`, `withoutKeys`. Additions to `LoginView`, `AuthCallbackView`, `ResetPasswordView`, `settingsStore` and `httpClient`.
  - The "Done when" cases are covered: the 2FA field with `inputmode="numeric"` and `maxlength="6"`, the 401 text "Der Code ist falsch oder abgelaufen.", username or e-mail (T49), and the Google button text.
- C1:
  - Vitest: 109 files, 719 tests (before 101 / 685), coverage thresholds hold.
  - lint 0 errors, knip clean, build passes.
- C2: `check:size` ok.
- C3: `check:colors` ok, baseline 2,281 → 2,187 (83 → 77 files). The six views and all new files have 0 literals. `style.css` stays on the baseline with 59 literals, which FE17 removes.
- C4–C6:
  - Command: `npm run screenshots -- --routes /login,/register,/forgot-password,/reset-password,public:/gibt-es-nicht --widths 320,375,768,1440 --lang de|en`, giving `screenshots/FE6/de/` and `screenshots/FE6/en/`, 40 shots each.
  - 0 overflow, 0 axe violations, 0 focus stops without a style.
  - The shell (`/dashboard`, `/tasks` in dark) was checked again after the `.ds` change: clean.
- Checklist against 9-2 and 8-2: it matches. The full logo is centered above the card; the heading "Anmelden" and "Willkommen zurück bei EffSync"; labels above the fields; "Passwort vergessen?" right-aligned; a full-width primary button; the divider "oder"; the Google button; "Noch kein Konto? Registrieren" underlined; the toggle top right; on phones the card has no shadow.
  - One addition to the frame: the language switch next to the toggle (decision L1).
- C7: the Tab order is language, theme, identifier, password, eye, "Passwort vergessen?", "Anmelden", Google, "Registrieren". The eye button is a toggle with `aria-pressed` and `aria-controls`.
- C8: all 5 Cypress specs pass locally, `oauth-callback.cy.js` included. The CI jobs `frontend-tests` and `frontend-e2e` succeed with `act` on the final state (no backend change in FE6).
- C9: T31, T48, T49 and T52 in THESIS_ALIGNMENT.md name the new frontend tests. The code references point into the backend and the API modules, which didn't move.
- C10: no emoji and no raw text in the touched files. Six views are off the i18n baseline (80 → 74 files); 132 keys.
- Code review (medium): 10 findings, all fixed with tests:
  - the 429 and network texts
  - the reset success that was never visible (logout navigated at once)
  - reset messages that didn't follow the language
  - unsaved choices on the 404 page when signed in
  - `?error=google` staying in the address
  - the callback without a token giving no message
  - the screenshot script's blind toggle click
  - `class`/`style` of `UiPasswordInput` landing on the input
  - the duplicated "key or text" rule
  - a login-page toggle outranking the user's theme during the login

**Learned:**
- The old global CSS isn't only colors: element rules with `!important` (`input`, `label`, `h1`, `h2`) reach into every new component. `:not(:where(.ds *))` excludes the new parts without changing the old rules' specificity.
- `authStore.logout()` navigates to the login itself. A message before it needs the delay in front of the logout, not after it.

**Failed / open:**
- Nothing open for FE6.

## 2026-11-18 – FE7: Dashboard, with P1

**Questions and decisions:**
- K1: the student tiles. The plan named only teachers and admins.
- K2: the user's own lessons, a second approved backend change next to L2. Both are recorded in the Decisions log.

**Done:**
- **Backend (K2):** `GET /lesson-slots/mine` (permission `view_schedules`).
  - Teachers get their slots (`teacher_id`), students the slots of their class's schedule; everyone else gets an empty list.
  - Each slot carries `subject_name`, `room_name` and `class_name`.
  - Code: port `LessonSlotRepository.findForUser`, `PrismaLessonSlotRepository`, `LessonSlotService.findMine`, and the controller route before `:id`.
  - No schema change; the existing routes are unchanged.
- **`DashboardView.vue`** (443 → 82 lines) is split into `src/components/dashboard/` (frames 1-2, 4-2):
  - `DashboardGreeting`: the greeting by time of day, the date, and "n Abgaben warten auf deine Bewertung" for teachers. **P1**: "Neue Aufgabe" and "Chat öffnen".
  - `KpiStrip`: 4 tiles, 2×2 on phones (T83, K1).
  - Left column: `DueSoonList` (next 5 by deadline, date tiles, `DueChip`), `ProjectProgressList` (`UiProgress`), `TrendChart` (`UiSegmented` weekly/monthly).
  - Right column: `TodayLessons` (the running lesson highlighted, `aria-current="time"`), `StatusDistributionChart` (donut in board order with a legend; "Überfällig" opens `/tasks?due=overdue`), `TaskProgressChart` (4 figures), `TopMembersList`, `QuickNote`.
  - The old tiles Stundenplan, Abteilungen, Fächer and Räume are gone; they're in the sidebar since FE5 (W3).
- **Charts:** colors come from the tokens through the new `useTokenColors`, read again when `data-theme` changes (T131).
- **Data:**
  - `metricsStore.loadDashboardCounts({ userId, role })` loads only what the role's tiles show. "To grade" is defined as on `/documents`: may grade, no grade, no feedback.
  - `getMetric` shares overlapping identical requests.
  - `lessonSlotStore.fetchMine`; `utils/lessons.js` (`todaysLessons`, using the calendar's `timeOfDay`).
- The dashboard route has `meta.fab: false`: the greeting carries "Neue Aufgabe" (frame 4-2).
- `TaskView` reads `?due=` from the address.
- **Calendar bug fixed on the way:** it placed every lesson one day late. `day_of_week` counts Monday as 1 (DTO, seed), the columns start at 0.
- 56 new keys in `de.json` and `en.json` (188 in all).

**Verified:**
- Tests first.
  - New specs: `DashboardGreeting` (P1: both actions, "Neue Aufgabe" opens the form, "Chat öffnen" routes to `Chat`, the greeting follows the clock), `KpiStrip` (4 tiles per role, links), `DueSoonList` (sorted, at most 5, chips from `dueLabel`), `TrendChart` (weekly to monthly reloads, colors from CSS variables, theme switch), `TodayLessons`, `StatusDistributionChart`, `QuickNote`, `DashboardView`, `useTokenColors`, `lessons`, `lessonSlotStore`.
  - Updated: `dashboardMetrics.spec.js`, `metricsStore.spec.js`, `CalendarView.spec.js` (Monday column), `TaskView.spec.js`.
- Backend:
  - 711 unit tests (`findMine`: query shape and names).
  - E2E: 35 suites, 192 tests. The new test covers teacher, student and admin on the test database (decision T1).
  - lint, knip, depcruise and context cycles are clean; the build passes.
- C1:
  - Vitest: 120 files, 759 tests (before 109 / 719), coverage thresholds hold.
  - lint 0 errors, knip clean, build passes.
- C2: `check:size` ok.
- C3: `check:colors` ok, baseline 2,187 → 2,042 (77 → 71 files). All dashboard files are off the baseline.
- C4–C6:
  - Command: `npm run screenshots -- --routes teacher:/dashboard,student:/dashboard,admin:/dashboard --widths 320,375,768,1440 --lang de|en`, giving `screenshots/FE7/de/` and `screenshots/FE7/en/`, 24 shots each.
  - 0 overflow, 0 axe violations, 0 focus stops without a style.
  - The highlight of the running lesson was checked with a slot created briefly in the test database at the current time and deleted afterwards.
- Checklist against 1-2, 4-2, 14-2 and 16-2: it matches.
  - The greeting at 28 px with the date line; the quick actions right on desktop, full width on phones.
  - The KPI strip of 4 in one bordered row, 2×2 on phones.
  - Left: Demnächst fällig with date tiles and chips, Aktive Projekte with bars, Trends with the segmented control.
  - Right: Heute with the current lesson highlighted, the Statusverteilung donut with legend and 4 metrics, Top 5, Schnelle Notiz.
  - One column on phones, left then right.
  - Deviations: the legend lists "Überfällig" as its own entry with a note (the backend counts overdue tasks only there). The right column is 1.55 : 1, as in the frame.
- C7: the KPI tiles, due rows, legend entries, the segmented control (arrow keys, FE3 tests) and the quick note are reachable with Tab, all with a visible focus.
- C8: all 5 Cypress specs pass locally. `oauth-callback.cy.js` now checks the greeting instead of the old "Willkommen zurück". The CI jobs `frontend-tests`, `backend-tests` (711), `backend-e2e` (192) and `frontend-e2e` succeed with `act` on the final state.
- C9:
  - F8 is marked done in THESIS_ALIGNMENT.md.
  - T38, T39, T79 and T83 point into the new files with their tests. T39's bars are in `ProjectProgressList`.
- C10: no emoji and no raw text in the dashboard files. 6 files are off the i18n baseline (74 → 68).
- Code review (medium): 9 findings, all handled with tests.
  - Fixed:
    - "Überfällig" opened an empty list.
    - The status counts didn't match the linked list; now explained by the note.
    - Greeting and "Heute fällig" didn't follow the clock.
    - The figures showed 0 on an error.
    - `task-progress` was requested twice.
    - The dashboard and the calendar each had their own time parsing.
    - The calendar's weekday.
  - Kept: the "Klassen" tile counts the school's classes, as `/classes` and the old dashboard do. The class list has no teachers per class, so "my classes" would need another backend change; the comment now says so.

**Learned:**
- vue-chartjs gives the canvas `role="img"`. Its `aria-label` prop names it; a wrapper with its own `role="img"` doesn't count for axe.
- Grid items keep `min-width: auto`. A `nowrap` text inside widens the whole column on phones until the item gets `min-width: 0`.
- The shared clock `useNow` starts one interval for all users. Specs that change the time with fake timers need `enableAutoUnmount`, so no real interval from an earlier test keeps running.

**Failed / open:**
- The demo seed has one schedule for all classes, so a lesson's class name lists all of them. The panel cuts it off with an ellipsis and shows the full text as a tooltip.

## 2026-11-18 – FE8: Task board with drag and drop, with P2

**Questions and decisions:**
- K3: comment and file counts in `GET /tasks`, a third approved backend change.
- K4: "Privat" derived in the frontend: created by me, nobody else assigned or a member.
- Both are recorded in the Decisions log.

**Done:**
- **Backend (K3):** `TASK_RELATIONS` also reads `_count` of `comments` and `task_documents`. Every task read with relations carries the counts; no schema change.
- **`TaskView.vue`:**
  - The header has "Aufgaben", the subtitle, the Board/Liste switch (`UiSegmented`, icons only on phones) and "Neue Aufgabe" (the FAB on phones).
  - The view is kept in the address: `/tasks?ansicht=liste`; the board is the default.
  - The error texts are language keys; the emoji logs are gone.
- **New in `src/components/tasks/`:**
  - `TaskBoard.vue` and `TaskColumn.vue`: five columns from `taskStatus.js`, one card per project (Q8). A subtask that matches while its project is filtered out becomes a card of its own. Each column has a "+"; "Aufgabe hinzufügen" sits under Offen.
  - `TaskToolbar.vue` (replaces `TaskFilters.vue`): text, Meine Aufgaben, Priorität, Fälligkeit, Tags and sorting, still computed by `useTaskFilters`.
  - `TaskCard.vue` rewritten (590 → 170 lines):
    - priority flag, title, the deadline at 13 px semibold, `DueChip` (**P2**)
    - subtask progress, which opens the subtask list with checkboxes and the rule (`RuleVisualizer`)
    - tags, comment and file counts (K3), members, "Privat" (K4), "Gesperrt"
    - the menu: the moves (the keyboard path) and the role's actions
  - `TaskList.vue` and `TaskListRow.vue`: the list view with a `StatusChip` per row, the subtasks indented under their project.
- **Composables:**
  - `useBoardDragDrop`: pointer events. The mouse drags the whole card; a finger only the grip handle (`touch-action: none`), so a finger elsewhere scrolls. It highlights the drop target, scrolls the board sideways and the page up and down near the edges, cancels on Esc, and swallows the click after a drop.
  - `useTaskActions`: the menu shared by card and row.
  - `useTaskFilters` gained Meine Aufgaben and Tags; tasks without a deadline sort last.
- **On the board:**
  - A drop into Erledigt below 100 % is refused with "Erst bei 100 % Fortschritt erledigt" before the store is called (T100).
  - Locked tasks can't be dragged.
  - A refusal from the server shows its message; the store puts the card back.
- **Phones (R1, R2):** the columns stack; the status chips wrap, stay pinned and jump to their column; an `IntersectionObserver` highlights the chip of the column in view.
- **Fixed on the way:**
  - The `TaskForm` heading and template/members checks now use `task?.task_id`, so the column's "+" opens a real new task.
  - `taskStore.editTask` keeps the relations the update answer lacks.
  - `UiMenu` got the chip look and checked items (`menuitemradio`).
  - The screenshot script counts a focus ring on `::before` or `::after` that appears with focus (stretched links).

**Verified:**
- Tests first, with two exceptions: `TaskToolbar.spec.js` and the "no click after a drop" test were written together with their code.
  - New specs: `useBoardDragDrop` (a drag across columns emits a move; the same column emits nothing; Esc cancels; touch from the handle; autoscroll sideways and down; no click after a drop), `TaskBoard` (5 columns in order with counts; subtasks aren't cards; a drop into Erledigt at 60 % shows the message without calling the store; the keyboard status menu moves a card; a 403 shows the server's message; a locked card isn't draggable; "+"; the jump chips), `TaskToolbar`, `TaskList`, `utils/tasks`.
  - Rewritten: `TaskCard.spec.js` (**P2**: date and chip for tomorrow, 3 days, overdue and no deadline; the four priority classes; private and locked; no emoji; plus the T100, tag and chat cases of the old spec).
  - Updated: `useTaskFilters.spec.js`, `TaskView.spec.js`, `TaskForm.spec.js`, `UiMenu.spec.js`, `taskStore.test.js`.
  - `taskStore.js` coverage: 98.6 % lines, 91.6 % branches.
- Backend: 712 unit tests; E2E 35 suites, 193 tests, with the new count test.
- C1: Vitest 125 files, 815 tests (before 120 / 759); lint 0 errors, knip clean, build passes.
- C2: `check:size` ok; `TaskCard.vue` 170 lines (≤ 300).
- C3: `check:colors` ok, baseline 2,042 → 1,956 (71 → 67 files). `TaskCard`, `TaskList`, `TaskView` and `TaskFilters` (removed) are off it; the new files have 0 literals.
- C4–C6:
  - Command: `npm run screenshots -- --routes "teacher:/tasks,student:/tasks,teacher:/tasks?ansicht=liste,student:/tasks?ansicht=liste" --widths 320,375,768,1440 --lang de|en`, giving `screenshots/FE8/de/` and `screenshots/FE8/en/`.
  - 0 overflow, 0 axe violations, 0 focus stops without a style.
- In the browser (Playwright on the test database):
  - A mouse drag from Offen to In Arbeit sends `PATCH {status: IN_PROGRESS}`, the card is in the new column, and the click after the drop opens nothing.
  - Erledigt below 100 % shows the message without a request; a locked card doesn't move.
  - On a phone (Pixel 7 emulation, CDP touch events), the grip appears, a finger drag over it moves the card, and the page scrolls along to the target column.
  - The moved tasks were put back afterwards.
- Checklist against 3-2, 5-2, 22-2 and 23-2: it matches.
  - The title "Aufgaben" with subtitle, the view switch and "Neue Aufgabe" top right.
  - The toolbar row with the filter field, chips and the sort order on the right.
  - Five tinted columns with a status chip, count and "+"; the cards as listed; "Aufgabe hinzufügen" under Offen.
  - On phones: an icon-only view switch, a wrapping filter row, pinned wrapping status chips, stacked full-width columns, nothing past the edge.
  - The Tags chip only appears when tasks have tags (none in the demo data).
- C7: card title (stretched link), menu, grip, "+" and the toolbar chips are reachable with Tab, all with a visible focus. The status menu is the keyboard path of drag and drop.
- C8: all 5 Cypress specs pass locally. `create-task.cy.js` now looks for the new card in the Offen column. The CI jobs `frontend-tests`, `backend-tests` (712), `backend-e2e` (193) and `frontend-e2e` succeed with `act` on the final state.
- C9:
  - F9 is marked done in THESIS_ALIGNMENT.md.
  - T20 now points to `PriorityFlag`, T57 to `TaskToolbar` and `useTaskFilters`, and T100 to the status menu, the drop check and the subtask box, each with its tests.
- C10: no emoji and no raw text in the new and touched task files. 4 files are off the i18n baseline (68 → 64); 242 keys.
- Code review (medium): 10 findings, all fixed with tests:
  - The column's "+" showed the edit form.
  - A matching subtask disappeared with a filtered-out project.
  - The list hid all subtasks.
  - Touch dragging lost the gesture to the browser.
  - Autoscroll didn't move the page on phones.
  - A refused subtask tick stayed ticked.
  - The upload was offered to every non-teacher, and the subtask list to everyone (now as before FE8).
  - Edited tasks lost their counts, tags and members.
  - A tag filter whose tag was gone couldn't be cleared.
  - A missing user id matched unassigned tasks as "mine" and "private".

**Learned:**
- `.row` is a Bootstrap class (`.row > *` gets `width: 100%`), the same trap as in FE3: the list rows are `trow`, the cards `tcard`.
- Touch drag and drop needs a handle with `touch-action: none`. Without one the browser takes the gesture (pan, pointercancel, context menu).
- A stretched link (`::after` over the card) draws its focus ring on the pseudo-element; the focus check has to look there.

**Failed / open:**
- Touch dragging is verified in emulation, not on a real device. The status menu stays the dependable path on phones.
- The subtask list inside the card is the interim place until the detail panel (FE9) takes it over.

## 2026-11-18 – FE9: Task detail panel, with P3 (deadline box)

**Done:**
- **Route `/tasks/:id`** (name `TaskDetail`) as a child of `/tasks`: the board stays behind the panel (Q10).
  - Cards and list rows open it; `/tasks?task=<id>` redirects to it before the list loads.
  - `searchStore.targetOf` returns `TaskDetail`.
  - Deleting the task closes its panel.
- **`TaskDetailPanel.vue`** (frames 6-2, 7-2):
  - On desktop a 560 px panel over the dimmed board; on phones full screen with four tabs (R2).
  - Header: close, project or parent, "Chat zur Aufgabe", copy link, and a menu with Bearbeiten, Als Vorlage speichern and Löschen by right.
  - Tabs Übersicht, Teilaufgaben, Abgaben and Kommentare scroll to their sections.
  - Body: the title at 22 px, `TaskLockNotice` when locked, `DeadlineBox`, the meta list (status and priority in place through the store; progress, creator, tags), the description, the subtasks, members, submissions, grading remarks and comments.
  - The focus moves in, stays in (Tab), and goes back to the card. Escape closes it, but not when pressed in a field or an inner dialog.
  - The sections are keyed by task, so another task in the same panel loads its own. Only the newest load fills the panel. An unknown or invalid id says "Aufgabe nicht gefunden".
- **New components:**
  - `DeadlineBox.vue` (P3): "Noch 1 Tag, 9 Std." or "Überfällig seit 276 Tagen" and "Abgabe Mi, 18.11.2026, 23:59". Yellow where the due chip warns, red when overdue, as in frame 6-2.
  - `SubtaskList.vue`: the ticks (T100: only at 100 %) and the rule written out by `utils/ruleText.js` (T105), with "Regel bearbeiten" and "+ Teilaufgabe".
  - `TaskSubmissions.vue`: the task's documents (`linked_task_ids`). Students upload to the task with the documents page's check (25 MB, formats, now as message keys through `fileProblem`); teachers grade with `DocumentGradeDialog`.
- **Restyled with message keys:** `TaskMembersList.vue` (687 → 347 lines; R/W/X with explaining tooltips in both languages), `TaskMemberFlags.vue`, `TaskComments.vue`, `TaskGradeRemarks.vue`.
- **Shared parts:**
  - `utils/tasks.js taskRights`: card, row and panel decide the same way. Edit is for those who may see the structure and only when unlocked; delete for the creator or an admin; a template for teachers or the creator.
  - `composables/useTaskChat.js`.
  - `formatDue(…, { year })` with `formatDeadline`.
  - `useTaskThread` names the deleted author and the date per language.
- The card's interim subtask list from FE8 moved into the panel; `RuleVisualizer.vue` is gone.

**Verified:**
- Tests first, except `SubtaskList.spec.js` and the panel's task-chat test, which were written with their code.
  - New: `TaskDetailPanel.spec.js` covers:
    - loading by id, also from the server
    - "Aufgabe nicht gefunden"
    - Escape closes and the focus returns to the card
    - the tabs scroll
    - the menu by permission
    - template, status and priority in place, the task chat
    - after the review: sections anew per task, no stale task, an invalid id, Escape in fields
  - Also new: `DeadlineBox.spec.js` (soon, overdue, calm, none, done, the chip's boundaries), `SubtaskList.spec.js`, `TaskSubmissions.spec.js` (student's own and the upload, teacher's "Bewerten", the `task_id` filter, the 25 MB message), `ruleText.spec.js`.
  - Updated: `searchStore.spec.js`, `router.spec.js`, `TaskView.spec.js`, `TaskCard.spec.js`, `dueLabel.spec.js`, `documentFiles.spec.js`, `TaskComments.spec.js`, `utils/tasks.spec.js`.
  - `TaskMembersList.spec.js`, `TaskComments.spec.js`, `TaskGradeRemarks.spec.js`, `TaskLockNotice.spec.js`, `TaskMemberFlags.spec.js`, `tests/integration/TaskMembers.integration.spec.js` and `guards.spec.js` pass. The member tests now expect the new labels (Ersteller, Zugewiesen, Mitglieder) instead of the emoji ones.
- C1:
  - Vitest: 130 files, 851 tests (before 125 / 815), coverage thresholds hold (`taskStore.js` 98.6 %).
  - lint 0 errors, knip clean, build passes.
- C2: `check:size` ok; `TaskDetailPanel.vue` 269 lines.
- C3: `check:colors` ok, baseline 1,956 → 1,848 (67 → 62 files); all touched files are off it.
- C4–C6:
  - Command: `npm run screenshots -- --routes "teacher:/tasks/25,student:/tasks/25" --widths 320,375,768,1440 --lang de|en`; project 25 "Server aufsetzen" has four subtasks.
  - 0 overflow, 0 axe violations, 0 focus stops without a style.
- Checklist against 6-2 and 7-2: it matches.
  - The panel over a dimmed board, the header actions as listed.
  - The title at 22 px, the deadline box with "Noch …"/"Überfällig seit …" and the date.
  - The meta list of five rows; Teilaufgaben with the rule box and checkboxes; Mitglieder with R/W/X; Abgaben with the grade or "Bewerten".
  - On phones full screen with the four tabs.
- C7: Tab cycles inside the panel; Escape and the focus return are tested. The status and priority menus are `UiMenu` (arrow keys, FE3 tests).
- C8: all 5 Cypress specs pass locally, `documents.cy.js` included. The CI jobs `frontend-tests` and `frontend-e2e` succeed with `act` on the final state (no backend change in FE9).
- C9: T09, T29, T74, T99 and T105 name the new tests in THESIS_ALIGNMENT.md. Their code references point into the backend or into files that kept their place.
- C10: no emoji and no raw text in the touched files. 3 files are off the i18n baseline (64 → 61); 329 keys.
- Code review (medium): 10 findings, 9 fixed with tests:
  - stale comments and submissions for another task in the same panel
  - a late answer showing an earlier task
  - a blank panel instead of "not found"
  - Escape in a grading dialog or a comment closing the whole panel
  - the deadline box's own day boundaries
  - German-only author and date in the threads
  - rights and the task chat copied between board and panel, delete offered to everyone on the board
  - `formatDeadline` copying `formatDue`
  - the old address waiting for the task list
- **Data found on the way:** the seed stores rule task ids as strings ("21"). `ruleText` compares them as numbers, so the rule reads "(Nginx installieren UND SSL Zertifikat einrichten) ODER (…)".

**Learned:**
- A routed child keeps its instance when only its param changes: sections that load on mount need a `:key` per task.
- vue-i18n reads `@` as a linked message: a literal `@` in a text is `{'@'}`.
- Grid children keep `min-width: auto`; a `textarea`'s default width (20 columns) widens a narrow section until its children get `min-width: 0`.

**Failed / open:**
- The submissions load all documents the user may see and filter by task in the browser. The API has no task filter; adding one is a backend change that hasn't been approved.
- `DocumentGradeDialog` and `TaskMemberRemoveDialog` keep their old look until FE13 (documents) and FE17.
- F10 (P3 in the task form) follows in FE10, as planned; the deadline box is the panel's part of P3.

## 2026-11-19 – FE10: Task form, templates, rules and dialogs, with P3 (form hint)

**Done:**
- **`TaskForm.vue`** (707 → 338 lines) is a `UiDialog` ("Neue Aufgabe" / "Aufgabe bearbeiten"), in both languages:
  - Sections: template, title, description (required from priority Hoch), priority and status, tags; deadline and progress; subtasks; members.
  - Edit opens from the panel's "Bearbeiten". A click beside it doesn't close it, and neither does Escape from a field.
  - The validation messages are keys (`validation.*`), translated where they are shown.
  - The comments and grading remarks moved to the detail panel in FE9. Only the calendar, which has no panel yet, still shows them in the form (prop `thread`, until FE11).
- **`DeadlineField.vue`** (new, P3, F10):
  - A date and a required time, with the live hint "noch 2 Tage, 4 Std.", which turns red once the deadline is past ("liegt 1 Tag in der Vergangenheit").
  - A date without a time shows "Bitte auch eine Uhrzeit angeben."
  - A full deadline is checked as soon as it is entered.
- **Decision K5:** the form and the unlock read and write the deadline in local time, as board, panel and calendar show it. Before, the form read the input as UTC.
- **Restyled with `UiDialog`, the tokens and message keys:**
  - `TaskDeleteDialog`: "Löschen" stays disabled until the exact title is typed, case-sensitive (T109).
  - `RuleBuilder` and `RuleNode` (T105):
    - The operators are written out ("UND: alle müssen erledigt sein").
    - The rule tree is one-way: each change builds a new tree. The old local copies lost a sibling's change.
    - Removing a rule with conditions asks inline first.
  - `GradeModal` (606 → 101 lines): the task's submissions by `linked_task_ids`. The old filter used `task_documents`, which the API never sends, so the list was always empty.
  - `TaskMemberRemoveDialog`, `TaskTemplateSelector`, `SubtaskBuilder` (one-way, labelled inputs).
  - `TaskLockNotice`: a new deadline with `DeadlineField`; messages inline instead of `alert()`.
  - The "set a completion rule now?" prompt in `TaskView`.
- **`UiDialog`:**
  - The footer wraps; at 320 px three buttons pushed the dialog past the edge.
  - New prop `keepOnFieldEscape`: Escape from a field leaves the dialog open, as in the panel (FE9).
- **Dark mode:** `--primary-hover` changed from #3a7ce3 to #2463c9 and `--primary-pressed` from #2462c2 to #1f5bbf. White text on the old hover color had a contrast of 4.06:1 (axe), below 4.5:1.
- **`documentFiles.js`:** new helpers `documentList` and `submissionsOf`, shared by the panel's submissions and `GradeModal`.
- **Screenshot script:**
  - `role:path|selector|selector:=text!label` clicks and fills after the load, so it can open dialogs.
  - Unlabelled shots are named by step count and a hash of the steps.
  - The seed users' theme and language are put back after a run, also when a step fails. A run in English had left the teacher and the student in English and dark, which broke Cypress locally.

**Verified:**
- Tests first:
  - New:
    - `DeadlineField.spec.js` (+2 days 4 h, +0 days, the past, a time typed before the date)
    - `TaskDeleteDialog.spec.js` (T109)
    - `RuleBuilder.spec.js`
    - `GradeModal.spec.js`
    - `SubtaskBuilder.spec.js`
  - Rewritten: `useTaskValidation.spec.js`, `TaskLockNotice.spec.js`, `TaskMemberRemoveDialog.spec.js`.
  - Updated and passing: `TaskForm.spec.js` (P3 hint, missing time, local time, the deadline checked at once, the calendar's thread) and `TaskForm.templates.spec.js` (a template prefills, T110).
  - `TaskDetailPanel.spec.js`: the inner dialog in the Escape test is now teleported, as in the app.
  - Also passing: `taskStore.rules.spec.js`, `TaskTemplateSelector.spec.js`, `UiDialog.spec.js` (+ Escape from a field) and `documentFiles.spec.js` (+ the helpers).
- C1:
  - Vitest: 135 files, 878 tests (before 130 / 851).
  - lint 0 errors, build passes.
- C2: `check:size` ok; `GradeModal.vue` 101 lines (at most 400).
- C3: `check:colors` ok, baseline 1,848 → 1,558 (62 → 53 files).
- C4–C6:
  - Command: `npm run screenshots -- --routes "teacher:/tasks?new=1|#title!new, …|[data-test=submit]!errors, teacher:/tasks/3|…!rule-tree, …!rule-confirm, …!edit, …!delete"`, at 320, 375, 768 and 1440 px, light and dark, `--lang de` and `en`. Project 3 "Informatik Projekt" has one subtask.
  - 96 shots: 0 overflow, 0 axe violations, 0 focus stops without a style.
- Design-system checklist (dialogs have no approved frame):
  - Header with title and close; sections divided by lines; labels above fields, help and errors below.
  - Footer actions on the right, primary last; on phones a bottom sheet.
- C7:
  - Focus trap, Escape and return are tested in `UiDialog.spec.js`.
  - The Tab walk measures without transitions now: a border fading in was read as no change.
- C8: Cypress `create-task.cy.js` uses the date and time inputs and checks the hint; it passes locally. The CI jobs `frontend-tests` and `frontend-e2e` succeed with `act` (no backend change in FE10). `frontend-tests` first failed on the panel's Escape test, which still built an inner dialog with the removed `.modal-overlay` class; after the fix it passes, locally also with `TZ=UTC` as in CI.
- C9:
  - F10 is marked done in THESIS_ALIGNMENT.md.
  - T72, T105, T109 and T110 name the new tests.
- C10: no emoji and no raw text in the touched files. 9 files are off the i18n baseline (61 → 52); 428 keys.
- Code review (high): 10 findings, all fixed, with tests where behaviour changed:
  - A time typed before the date was dropped.
  - The calendar lost the comments and remarks.
  - Escape from a field threw away a half-written form.
  - `GradeModal` could grade twice and close a later dialog.
  - The screenshot settings were restored only after a clean run.
  - A wrong deadline showed only on submit.
  - One click removed a whole rule.
  - Unlabelled shot names could collide.
  - The document filter was copied in two places, and the date formatting duplicated `formatDateKey`.
  - The panel's Escape guard named `.modal-overlay`, which no longer exists.

**Learned:**
- `getComputedStyle` right after a focus change returns a transition's start value. Measuring focus styles needs transitions off.
- A `<select>` is as wide as its longest option until it may shrink (`min-width: 0`). Nested grids need `minmax(0, 1fr)` columns for that too.
- Cypress's default Electron paints no text here (see FE2); a failure screenshot from it shows forms without labels. Use `--browser chromium` locally.

**Failed / open:**
- On phones at 320 px the panel's tab labels break inside a word ("Teilaufgabe n 1"). This is FE9's four-column tab grid; it passes C5.
- `calendar.css` still has rules for `.calendar-task-modal.modal-overlay`, which match nothing now. FE11 replaces that file.
- A deadline saved with the old form (read as UTC) shows 1 to 2 hours later in Austria (K5).
- Firefox at 1280 px (not a checked width) counts the board's clipped columns behind a dialog as overflow; the page itself doesn't scroll.

## 2026-11-19 – FE11: Calendar

**Done:**
- **Decisions K6–K9** (asked and recorded):
  - K6: completed tasks show.
  - K7: the own lessons from `/lesson-slots/mine`.
  - K8: in the month, lessons only on today.
  - K9: a chip opens the form dialog.
- **`CalendarToolbar.vue`** (frame 10-2):
  - Heute, back and forward, the title as `h1`.
  - "Stunden einblenden" (`aria-pressed`), and Tag, Woche, Monat, Jahr as `UiSegmented`.
  - In the day view, a task dropped on an arrow moves a day (M28).
- **`CalendarMonthView.vue`:**
  - Six weeks from the Monday before the first, with the days around the month in grey.
  - Tinted weekends and today as a filled circle.
  - At most three chips per day, then "+n weitere", which opens the day.
  - Today's lessons as plain rows ("08:55 POS 4AHIF", K8).
  - On phones each day is a button with up to three coloured dots.
- **`CalendarChip.vue`:**
  - Completed: green with a check. Overdue: red with a warning. In review: purple with an eye. Otherwise the priority's flag on an 8 % tint.
  - Completed and locked tasks can't be dragged; a graded submission only by its creator.
  - A `div role="button"` with Enter and Space, so Firefox starts the drag.
- **`CalendarAgenda.vue`:** one day as a list of lessons and tasks. On phones it shows under the month for the selected day, and serves as the week (seven days) and the day view.
- **`CalendarWeekView.vue`** now draws the week and the day: the day heads with today, the tasks row as drop targets, and the time grid with hour lines and the lessons as plain rows. `CalendarDayView.vue` is gone.
- **`CalendarYearView.vue`:** twelve months with a dot on days with tasks and the month's count; today filled.
- **Legend row:** Dringend, Hoch, Mittel, Niedrig, and on desktop the hint "Aufgaben per Ziehen auf einen anderen Tag verschieben".
- **`utils/calendar.js`:** `calendarEvent`, `monthCells`, `myLessons`, `lessonsOn`, `weekdayNames`, `calendarTitle`.
  - Titles and weekdays come from Intl in the UI language: "16.–22. November 2026", "Jänner" in de-AT.
  - `todaysLessons` (dashboard) now builds on `myLessons`.
- **`timetable.js`:**
  - Lessons are placed by their minutes; a start such as 08:55 used to land above the grid.
  - The grid's hour height comes from `SLOT_HEIGHT_PX`.
  - The priority colours and `tasksOnDay` are gone.
- **Removed:** `calendar.css` (962 lines), the German `WEEKDAY_NAMES`, and `lessonSlotStore.fetchAll`. `fetchAllLessonSlots` stays for the schedules area (M36).
- **Errors are messages in both languages:**
  - Loading the tasks and the lessons fail separately: without lessons the tasks still show.
  - Move errors appear in the banner.
  - Save errors show inside the open form (`TaskForm` prop `serverError`).

**Verified:**
- Tests first:
  - `utils/calendar.spec.js` (new, 8 tests).
  - `CalendarView.spec.js`, rewritten (23 tests). It keeps every case from M28: views, local date, drag in month, week and day, the save without a reload, the locked submission. New cases:
    - The toolbar views (T12).
    - Completed chips (K6).
    - The lessons on today and the toggle (K8).
    - The legend and the load error.
    - Phones: dots, today's and a tapped day's agenda, the week and day as agendas, the agenda of a month opened from the year.
    - After the review: lessons failing alone, the creator moving a submission, and the save error in the form.
  - `useCalendarDragDrop.spec.js` and `useCalendarUtils.test.js` pass; the latter no longer checks the removed `dayName`.
  - Updated: `TaskForm.spec.js` (`serverError`), `domainStores.spec.js`, `lessonSlotStore.spec.js`.
  - `utils/lessons.spec.js` passes unchanged.
- C1:
  - Vitest: 136 files, 896 tests (before 135 / 878).
  - lint 0 errors, knip clean.
- C2: `check:size` ok; the largest calendar file is `CalendarView.vue` with 205 lines.
- C3: `check:colors` ok, baseline 1,558 → 1,407 (53 → 50 files). `calendar.css`, `timetable.js` and `CalendarView.vue` are off it.
- C4–C6:
  - Command: `npm run screenshots -- --routes 'teacher:/calendar!month, …|[role=radio]:has-text("Woche")!week, …"Tag"…!day, …"Jahr"…!year, student:/calendar!month'`, in German and English.
  - 80 shots: 0 overflow, 0 axe violations, 0 focus stops without a style.
  - The first run found three issues, all fixed:
    - chip text at 4.46:1 on the 12 % tint
    - the time grid, a scroll region, couldn't take the focus
    - the year view's month buttons had a label that didn't start with their visible name
- Checklist against 10-2 and 13-2:
  - The toolbar as listed, and the month grid with tinted weekends and today as a filled circle.
  - Chips by priority or state with icons; lessons as plain rows; the legend row.
  - On phones: dots and the agenda panel.
- C7:
  - Chips are reachable by Tab and open with Enter and Space; the views are a radio group with arrow keys (FE3).
  - The time grid takes the focus and scrolls with the arrows.
  - Moving a task by keyboard is not offered; the form's deadline does the same.
- Drag-and-drop in the real app (Playwright on the test DB): a chip dragged to the next day and back, in **Chromium and Firefox**: PATCH 200 both ways, and the chip shows on the new day.
- C8: no Cypress spec covers the calendar. `frontend-tests` and `frontend-e2e` succeed with `act` (no backend change).
- C9: T12 and T60 name the new tests in THESIS_ALIGNMENT.md.
- C10: no emoji and no raw text left in the calendar. 5 files are off the i18n baseline (52 → 47); 458 keys.
- Code review (high): 10 findings, all fixed:
  - The lessons failing blocked the whole calendar.
  - Locked tasks looked draggable.
  - The creator check compared a number with a text.
  - A draggable `<button>` doesn't start a drag in Firefox.
  - The year's month and "+n weitere" left the phone agenda on another day.
  - Save errors showed behind the dialog.
  - Every cell filtered all tasks, now a map by day.
  - `myLessons` copied `todaysLessons`.
  - The grid height was set in two places.
  - Dead code: `fetchAll`, `WEEKDAY_NAMES`, `dayName`.

**Learned:**
- `Intl.DateTimeFormat#formatRange` writes a week as "16.–22. November 2026" and drops the repeated month and year by itself. de-AT says "Jänner".
- axe's `label-content-name-mismatch`: a control's `aria-label` must contain its visible text. A visually hidden addition after the visible name gives both the full name and the match.
- `color-mix()` tints keep the colour tokens as the only source; the tint level decides the contrast.

**Failed / open:**
- Moving a task in the calendar needs a mouse. On touch and keyboard the deadline is changed in the form.
- The seed's lessons name many classes per slot ("IT-Projekte 1AHITM, 2AHITM, …"); the week grid cuts them off with an ellipsis (the full name is in the title). This is the same long seed data noted in FE7.
- `TaskView` still reports save, delete, move and rule errors with `alert()`. The calendar shows save errors in the form; the board follows in FE17.

## 2026-11-19 – FE12: Chat

**Done:**
- **Decisions K10–K12** (asked and recorded):
  - K10: the newest message per room, a backend change.
  - K11: unread counted in the browser session.
  - K12: attachments as documents, readable by the room's members. Corrected the same day: my first recommendation would have left students without access. Approved along with it: the sender must be able to read the document, and `chat:send` takes the `file_path`.
- **Backend** (approved; no schema change):
  - `GET /chat-rooms` names each room's newest message in `chat_messages[0]`, with its author (K10).
  - A message's `file_path` must be `document:<id>` of a document the sender may read by their own rights (400 or 403 otherwise), checked after the membership. Before, `createMsg` dropped `file_path` entirely.
  - The document access rules let an active room member read a document sent in that room. `GET /documents/:id` then answers only the card's data: name, size, type and date, with no grade, feedback or tasks.
  - The room rule doesn't count for the sender check, so nobody passes a document on to another room.
  - The query starts from the user's own rooms (room index instead of a scan by `file_path`).
  - `chat:send` takes `file_path` and answers with an acknowledgement (`ok`, or the error).
  - communication reaches documents-notes through the port `AttachmentAccess`; `DocumentsNotesModule` is global and exports `DocumentAccessService` (rule `context-via-application`, no cycle).
- **`ChatView.vue`** (frames 12-2, 11-2):
  - The 300 px room list next to the conversation; the open room is in the address (`/chat?room=<id>`).
  - On phones one pane at a time, the conversation with "Zurück"; no "Neue Aufgabe" button over the composer (`meta.fab: false`).
  - Rooms are no longer left over the socket: the server joins the socket to all of them on connect, and leaving one cut off its live messages.
- **`ChatRoomList.vue`:**
  - "Chat" with "Neu" (a group or a direct message) and the search.
  - Groups (group, task and class chats) and direct chats as two lists, the newest message first.
- **`ChatRoomItem.vue`:**
  - An avatar for direct chats, the kind's icon for groups; the kind is also read out.
  - The newest message as "Felix: …" or "Du: …", a file as "Datei plan.pdf".
  - The time: 09:12 today, "gestern", the weekday within a week, else the date.
  - The unread count of this session (K11), read out as "2 ungelesen".
- **`ChatWindow.vue`:**
  - Header: "5 Mitglieder · Felix, Lukas, Julia, Peter und du", "Zur Aufgabe" (`TaskDetail`) for a task chat, and a menu with Mitglieder and, for the creator, "Chat löschen" with a confirmation.
  - Timeline: day separators (Heute, Gestern, "Montag, 16. November"); "Felix schreibt …".
- **`ChatMessage.vue`:**
  - Compact bubbles: others' on the left with avatar, name and time at the start of a run; own ones on the right in primary with the time at the end of a run.
  - Edit and delete in place.
  - **`ChatFileCard.vue`**: name, size ("412 KB") and download.
- **`ChatInput.vue`:**
  - Attach, the text (grows to 160 px) and send; Enter sends, Shift+Enter starts a new line.
  - A file goes through the documents page's check (25 MB, formats) and is uploaded as a document, then sent as `document:<id>`.
  - A refused message shows its error, and its upload is deleted again.
- **Dialogs:**
  - `CreateDirectModal` and `CreateGroupModal` are `UiDialog`s.
  - Both use the shared **`ChatPeoplePicker.vue`**: searchable, without the user themselves, multiple choice for a group.
- **Shared pieces:**
  - `utils/chat.js`: `roomKind`, `roomName`, `lastMessageOf`, `sortRooms`, `messageTime`, `dayLabel`, `timeline`, `attachmentId`.
  - `chatStore`: `unreadByRoom` and `closeRoom`; the newest message follows new and deleted messages.
  - `useSocket.socket_emit_ack`; `documentStore.fetchDocument`.

**Verified:**
- Tests first:
  - Backend: `test/chat-attachments.e2e-spec.ts` (new, 4 tests):
    - the newest message per room
    - room members reading, a non-member and the reduced view
    - no passing on, a foreign document, a wrong path
    - the socket with acknowledgement
  - Backend unit: `chat-messages.service.spec.ts` checks the membership first, the 400, and the 403 asked with the role.
  - Frontend, new: `utils/chat.spec.js` (11), `ChatWindow.spec.js` (5), `ChatMessage.spec.js` (3), `ChatInput.spec.js` (4), `ChatPeoplePicker.spec.js` (2), `ChatView.spec.js` (3), `chatStore.spec.js` (3).
  - Frontend, rewritten: `ChatRoomItem.spec.js` (7).
  - `api/chat.spec.js` passes unchanged.
- Backend:
  - 715 unit tests (before 712).
  - lint, `tsc`, `depcruise` (no violation) and `depcruise:contexts` (no cycles) are clean; the build passes.
- C1:
  - Vitest: 143 files, 930 tests (before 136 / 896).
  - lint 0 errors, knip clean.
- C2: `check:size` ok.
- C3: `check:colors` ok, baseline 1,407 → 1,281 (50 → 42 files).
- C4–C6:
  - Command: `npm run screenshots -- --routes 'teacher:/chat!list, teacher:/chat?room=7!task, teacher:/chat?room=4!group, teacher:/chat|.room-list__head .ui-menu__button|[role=menuitem]:has-text("Gruppe erstellen")!newgroup, student:/chat!list'`, in German and English.
  - Room 7 is a task chat for "Informatik Projekt", created over the API with a message and a PDF on the test DB.
  - 80 shots: 0 overflow, 0 axe violations, 0 focus stops without a style.
- Checklist against 12-2 and 11-2:
  - The 300 px list with search and "Neu"; rooms with the last message, time and unread badge.
  - The conversation header with members and "Zur Aufgabe"; date separators.
  - Compact bubbles, own ones on the right in primary; the file card; the composer with attach and send.
  - On phones one pane at a time.
- In the real app with two browsers (Playwright, test DB):
  - Anna opened room 3, then switched to room 4.
  - Peter wrote in room 3; Anna's list showed badge 1 and the new preview, and the badge cleared when she opened the room.
  - A PDF sent through Anna's composer appeared at Peter's live as a card "plan.pdf 1 KB".
- C8: the CI jobs `backend-tests` (715), `backend-e2e` (197, before 193), `frontend-tests` and `frontend-e2e` succeed with `act`.
- C9:
  - T29, T112 and T113 name the new tests.
  - New future-work item F12 (read tracking across devices and "gelesen", from K11).
- C10: no emoji and no raw text left in the chat. 8 files are off the i18n baseline (47 → 39); 522 keys.
- Code review (high): 10 findings, all fixed:
  - Leaving a room over the socket stopped its live messages, so its unread count and preview froze.
  - A deleted newest message stayed in the preview.
  - The room grant could be passed on from room to room.
  - Room members saw grades and feedback through `GET /documents/:id`.
  - A refused socket message went unnoticed and left its upload behind.
  - A module-wide cache of document data outlived a logout.
  - The room query scanned all messages by `file_path`.
  - The attachment was checked before the membership.
  - The role was looked up again for every attachment.
  - Creating a group loaded the room list twice.

**Learned:**
- NestJS returns a `@SubscribeMessage` handler's value as the Socket.io acknowledgement; `emitWithAck` and `timeout()` read it on the client.
- A grant that also counts for the check that creates it spreads by itself: the sender check needs the user's own rights only.
- In jsdom a click on a submit button doesn't submit a form that isn't in the document; the test submits the form.

**Failed / open:**
- Unread counts live only in the browser session (K11); real read tracking and "gelesen" are F12.
- The seed's chat messages all carry the same time (the seed run), so the screenshots show no day separator other than "Heute".
- A group's new members are invited over the socket without waiting for an answer, so the header may list them only after the next list refresh.

## 2026-11-19 – FE13: Documents, grades, notes and templates

**Done:**
- **`UiEmptyState.vue`** (new): an empty list says what belongs here and how to start, with an action.
  - "Noch keine Notizen. Halte deinen ersten Gedanken fest."
  - "Noch keine Dokumente. Lade deine erste Datei hoch, zum Beispiel eine Abgabe zu einer Aufgabe."
  - "Noch keine Bewertungen. Sobald eine Lehrkraft eine Abgabe von dir bewertet, …"
  - "Noch keine Vorlagen. …"
- **Documents** (UC-13, UC-23; T08, T73, T74): `DocumentView.vue` went from 796 to 237 lines, split into three parts:
  - **`DocumentUploadPanel.vue`**:
    - "Datei auswählen" or drop the file into the zone.
    - The rules in sight (T08: 25 MB, the formats).
    - Linking to a task, with the task's title in the hint.
  - **`DocumentList.vue`**:
    - A table with name and date, type, size, uploader, the grade as a chip, and icon actions by the document's permissions (T96).
    - On phones each document is a card.
    - Renaming in place keeps its editor open with the error and refuses an empty name.
  - **`DocumentGradeRow.vue`** and **`DocumentGradeDialog.vue`** (a `UiDialog`; a click beside it doesn't close it).
  - Deleting asks in a dialog that stays open until the request is done, with its error inside.
  - The logic is unchanged: the browser's check before the upload, opening or downloading by type, grading.
- **`documentFiles.js`**:
  - `simpleType`, `uploaderRole` and `gradeSummary` return message keys; `formatDate` follows the language.
  - New: `formatDay` and `personName`.
  - `validateFile` is gone (`fileProblem` returns the key).
- **Grades** (`GradesView.vue`, UC-13):
  - Cards with name, task, a large grade, date and teacher, and the first lines of the feedback.
  - The whole feedback opens in a dialog; a load error offers "Erneut laden".
- **Notes** (`NoteView.vue`, `NoteForm.vue`, `NoteDeleteDialog.vue`; T111):
  - Cards with title, text, the priority flag and the date; search and a priority filter.
  - The four priorities of T58 as `priority_id`. Before, the form sent `priority: 'medium'` and the filter compared `priority_id` with "high", so it never matched.
  - Form and question are `UiDialog`s, with their errors inside.
- **Templates** (`TemplateView.vue`, `TemplateList.vue`, `TemplateCard.vue`, `TemplateForm.vue`, `TemplateDeleteDialog.vue`; T110):
  - Cards; the form asks for a name.
  - Deleting needs the exact name, or "löschen" for a template without one. The button stays disabled until then (as T109); the old dialog only showed an error after the click.
  - Errors appear in the dialogs, not with `alert()`.
- **Bug found:** the student's hint said "deine eigenen Uploads", but the list also shows documents shared with them; corrected.

**Verified:**
- Tests first:
  - New: `DocumentView.spec.js` (10), `NoteView.spec.js` (8), `TemplateView.spec.js` (5). They cover:
    - the empty states, the 25 MB message (T08)
    - upload with a task, rename, delete with the question, grading
    - errors in the dialogs, a load error with retry instead of the empty state
  - Rewritten: `DocumentGradeDialog.spec.js`, `GradesView.spec.js`.
  - Updated: `DocumentGradeRow.spec.js`, `documentFiles.spec.js` (keys), `TemplateForm.spec.js` (+ the name and the id).
  - `TaskSubmissions.spec.js` passes; the panel reuses the grade dialog.
- C1:
  - Vitest: 146 files, 956 tests (before 143 / 930).
  - lint 0 errors, knip clean.
- C2: `check:size` ok; `DocumentView.vue` 237 lines (at most 500).
- C3: `check:colors` ok, baseline 1,281 → 942 (42 → 30 files).
- C4–C6:
  - Command: `npm run screenshots -- --routes 'teacher:/documents!list, student:/documents!list, student:/grades!list, teacher:/notes!list, teacher:/notes|[data-test=new-note]!new, teacher:/templates!list, teacher:/templates|[data-test=new-template]!new'`, in German and English.
  - 112 shots: 0 overflow, 0 axe violations, 0 focus stops without a style.
  - The first run found two issues, both fixed:
    - the hidden table header on phones still widened the page
    - the grade cards' label didn't contain their visible text
- Design-system checklist:
  - Page title with a short line; primary action top right.
  - Cards and table on the tokens; chips for states; icon buttons with names.
  - Dialogs for forms and questions; empty states with an action; phones in one column.
- C7:
  - Every action is a button with a name; dialogs trap and return the focus (FE3).
  - The drop zone also works with the "Datei auswählen" button.
- C8: `documents.cy.js` (new texts, the delete question, `.grade-row`) passes locally with Chromium. The CI jobs `frontend-tests` and `frontend-e2e` succeed with `act` (no backend change).
- C9: T08, T73, T74, T110 and T111 name the new tests in THESIS_ALIGNMENT.md.
- C10: no emoji and no raw text left on the four pages. 12 files are off the i18n baseline (39 → 27); 659 keys.
- Code review (high; resumed once after a usage limit): 10 findings, all fixed:
  - Save errors showed behind the open dialog.
  - Rename closed its editor before the request and dropped an empty name silently.
  - A click beside the grade dialog threw away the feedback.
  - A load error showed the empty state too.
  - A template without a name could be deleted unconfirmed.
  - Delete closed its question before the request.
  - The drop zone flickered over its children.
  - The hint named a task id the select doesn't show.
  - The date and name helpers were copied; the grade chip was computed three times per row.

**Learned:**
- A table becomes cards on phones with `display: block` and `data-label`. Its header must be `display: none`: positioned out of view, its row still widens the page.
- A heading inside a `button` is invalid (only phrasing content); a card that is a button names itself by its content.
- `dragleave` also fires over a drop zone's children; `relatedTarget` tells whether the pointer really left.

**Failed / open:**
- Documents are always sorted by upload date; there is no sorting or filtering by task or grade yet.
- `TaskView` still reports errors with `alert()` (noted in FE11; FE17).

## 2026-11-19 – FE14: School organisation

**Done:**
- **Shared pieces** (new):
  - **`UiNameConfirmDialog.vue`**: deleting needs the exact name, case included, as T109 for tasks; the word "löschen" for an entry without a name. It stays open with the request's error, and Enter does nothing while the request runs. Classes, timetables, departments and templates use it; `ClassDeleteDialog`, `ScheduleDeleteDialog`, `DepartmentDeleteDialog` and `TemplateDeleteDialog` are gone.
  - **`useCrudDialogs`**: the form and the delete question stay open until their request is done and show its error; a load error offers a retry.
  - **`RowActions.vue`**: "Bearbeiten" and "Löschen", named after the entry.
- **`SchoolCatalog.vue`** now serves subjects, rooms and, new, departments:
  - Header with a short line, search, and a table that becomes cards on phones.
  - The form as a `UiDialog`, with required fields checked and Escape from a field keeping the form.
  - Extra read-only columns (a department's classes) and `confirmName`.
  - `DepartmentForm.vue` is gone.
- **Classes:**
  - `ClassListView.vue`: cards with department, form teacher and the counts. Admins create, edit and delete; teachers open a class.
  - `ClassForm.vue`: a `UiDialog` with name, department, form teacher and timetable.
  - `ClassDetail.vue`:
    - Back to the list; name with department and form teacher; "Klassenchat" for members.
    - Tabs Übersicht, Schüler (n), Lehrkräfte (n), Stundenplan: a tablist with the arrow keys, Home and End, wrapping on phones.
    - Members with avatars. The member editor is searchable and marks "wechselt die Klasse"; the class's teachers and admins may edit, everyone else reads.
    - "Klasse nicht gefunden" instead of loading forever.
- **Timetables** (`SchedulesView.vue` 640 → 204 lines):
  - Cards with the validity, "Aktuell" (by the local date) and the classes.
  - The detail with the new **`ScheduleWeekGrid.vue`**: the lessons Monday to Friday, the weekend only when it has lessons, with time, subject (short name) and room.
  - Before, the detail showed only "Die Stundenplan-Inhalte … nach Implementierung der erweiterten Features"; the lessons came with the API all along.
  - `ScheduleForm.vue`: a `UiDialog`; the end can't lie before the start.
  - Read-only for students and teachers; `?today=true` opens the current timetable.
- **`schoolStores`:**
  - Errors are `{ text }` (the backend's) or `{ key }` (`school.error.*`), so they follow the language.
  - A failed reload after a successful write keeps its error but doesn't fail the write, so nothing is saved twice.

**Verified:**
- Tests first:
  - New: `ClassDetail.spec.js` (6), `ClassListView.spec.js` (4), `SchedulesView.spec.js` (7), `UiNameConfirmDialog.spec.js` (3). They cover:
    - a teacher of the class adds and removes students; read-only for another class's teacher; an admin edits any class
    - the tabs by keyboard; a class that doesn't exist
    - the week grid with weekend lessons; deleting after the name; a delete still running when the question closes
  - Rewritten: `SchoolCatalog.spec.js` (9).
  - Extended: `schoolStores.spec.js` (error keys, the reload after a write), `TemplateView.spec.js` (shared dialog).
- C1:
  - Vitest: 150 files, 983 tests (before 146 / 956).
  - lint 0 errors, knip clean.
- C2: `check:size` ok; `SchedulesView.vue` 204 lines (at most 450).
- C3: `check:colors` ok, baseline 942 → 648 (30 → 19 files).
- C4–C6:
  - Command: `npm run screenshots -- --routes 'admin:/classes!list, teacher:/classes/1!overview, …|[role=tab]:has-text("Schüler")!students, admin:/schedules!list, …|.schedule-card__open:has-text("2024SS")!grid, student:/schedules!list, admin:/departments!list, …|button[title="Löschen"] >> nth=0!delete, admin:/subjects!list, admin:/rooms!list, teacher:/templates|…!delete'`, in German and English.
  - 176 shots: 0 overflow, 0 axe violations, 0 focus stops without a style.
  - The first run found the class tabs cut off on phones (they scrolled sideways); they wrap now.
- Design-system checklist:
  - Page title with a short line; the primary action top right; cards and tables on the tokens.
  - Icon actions named after the entry; dialogs for forms and questions; empty states that say how to start; one column on phones.
- C7: tabs, cards and row actions by keyboard; dialogs trap and return the focus (FE3).
- C8: no Cypress spec covers these pages. `frontend-tests` and `frontend-e2e` succeed with `act` (no backend change).
- C9: T26 names the new tests in THESIS_ALIGNMENT.md.
- C10: no emoji and no raw text left on these pages. 11 files are off the i18n baseline (27 → 16); 767 keys.
- Code review (high): 10 findings, all fixed:
  - A timetable deleted while its question was closed read a cleared value and reported an error.
  - Sunday lessons were dropped from the grid.
  - "Aktuell" used the UTC date.
  - A missing class showed "loading" forever.
  - Three form dialogs closed on Escape from a field.
  - Enter in the name question sent a second delete while the first ran.
  - A failed reload after a successful write offered a second save.
  - The tabs couldn't be reached by keyboard beyond the first.
  - The name question was copied in the template dialog.
  - The row actions, the CRUD state and the lookups in the grid were copied three times.

**Learned:**
- A roving tabindex (only the selected tab focusable) needs the arrow keys; without them a keyboard user only reaches the first tab.
- An async handler that reads the dialog's state after an `await` must take what it needs before it: the dialog may close meanwhile.

**Failed / open:**
- Lessons can't be entered in the app (only through the API); the empty timetable says so. The lesson editor is not part of this redesign.
- The week grid shows no teachers: lesson slots point to `teachers`, which the frontend has no list of.

## 2026-11-19 – FE15: Administration

**Done:**
- **`AdminView.vue`** (732 → 230 lines):
  - Tabs **Konten**, **Rollen & Rechte** and, for the Superuser, **Systemkonfiguration**, on the new `UiTabs`.
  - The user list (search, avatar, e-mail, roles) next to the chosen person, who stays across the tabs.
  - Konten shows the account; Rollen & Rechte the roles and the time-limited permissions.
  - "Neues Konto" opens the form as a dialog; a load error offers a retry.
  - A change that worked stays a success when only the reload fails.
  - Errors are messages in both languages.
- **`UiTabs.vue`** (new): a tablist with a roving tabindex, the arrows, Home and End; focus by id. `ClassDetail` uses it too (FE14's own copy is gone).
- **The cards:**
  - **`UserAccountCard`**:
    - username and e-mail; edit; delete with the note on the ghost user
    - "Abbrechen" is locked while the delete runs
  - **`UserRolesCard`**:
    - the last holder of Superuser or Admin keeps the role
    - the reason is visible under it, not only in a tooltip
  - **`UserPermissionsCard`**:
    - Gültig ab and Gültig bis; the end must lie after the start, because "bis" counts up to the start of that day in the backend
    - a hint says so
  - **`UserAccountForm`**: a `UiDialog` with first and last name, username, e-mail and, for a new account, a password with the eye button.
  - **`SystemConfiguration`**:
    - roles × permissions with R/W/X on the tokens
    - on phones narrower cells, so all columns fit
    - kept alive between the tabs, so unsaved flags stay
- **Removed:** `admin-card.css` and `admin-card-dark.css`; `admin-panel.css` holds the shared card rules on the tokens.
- **`AuditLogView.vue`:** the filter as fields, the table (cards on phones), "gelöscht" for a deleted task, the pager. The store's errors are message keys.
- **`PermissionsDetailView.vue`** ("Meine Rechte"):
  - Roles with their permissions as chips.
  - Direct permissions with validity and state ("Gültig", "Abgelaufen", "Noch nicht gültig") and a summary.
  - The permissions from the roles.
  - A shared `utils/validity.js` words the validity as the admin card does.
- **`base.css` defines `.visually-hidden`.** The new components used Bootstrap's class (FE5 onwards); it now holds without Bootstrap too.
- **Screenshot script:** a step `selector:=value` on a `<select>` chooses that option.

**Verified:**
- Tests first:
  - New: `UiTabs.spec.js`, `PermissionsDetailView.spec.js` (4).
  - `AdminView.spec.js` +3: the tabs, the retry, the reload after a role.
  - Updated: `UserAccountForm.spec.js` (dialog), `UserRolesCard.spec.js` (+ the visible reason), `UserPermissionsCard.spec.js` (de-AT dates, + the end after the start).
  - `AuditLogView.spec.js` and `auditLogStore.spec.js` expect message keys; `SystemConfiguration.spec.js` passes unchanged.
- C1:
  - Vitest: 152 files, 993 tests (before 150 / 983).
  - lint 0 errors, knip clean.
- C2: `check:size` ok; `AdminView.vue` 230 lines (at most 400).
- C3: `check:colors` ok, baseline 648 → 434 (19 → 12 files); both admin CSS files are gone.
- C4–C6:
  - Command: `npm run screenshots -- --routes 'admin:/admin/users|.user-card >> nth=1!accounts, …|[role=tab]:has-text("Rollen")|…!access, …|.btn-new-user!newaccount, superuser:/admin/users|[role=tab]:has-text("System")|select[name=role]:=1!system, admin:/admin/audit-log!list, admin:/permissions!list, superuser:/permissions!list'`, in German and English.
  - 112 shots: 0 overflow, 0 axe violations, 0 focus stops without a style.
  - The first run found the permissions table wider than a phone; it fits now.
- Design-system checklist:
  - Title with a short line; tabs; the list next to the detail (stacked on phones); cards on the tokens.
  - Dialogs for forms; chips for states; the gear item "Benutzer & Rechte" is active on `/admin/users`.
- C7: the tabs by keyboard (`UiTabs.spec.js`); every action is a button with a name; dialogs trap and return the focus.
- C8: no Cypress spec covers these pages. `frontend-tests` and `frontend-e2e` succeed with `act` (no backend change).
- C9: T33, T75, T76 and T77 name the new tests in THESIS_ALIGNMENT.md.
- C10: no emoji and no raw text left in the administration. 8 files are off the i18n baseline (16 → 8); 872 keys.
- Code review (high): 10 findings, 9 fixed; the 10th (`.visually-hidden` undefined) was defined by Bootstrap, now also by `base.css`. The fixed ones:
  - A same-day permission was never valid.
  - A role change counted as failed when only the reload failed.
  - The tab focus followed an unordered ref array.
  - The validity text was copied and had diverged.
  - Errors were stored as text and didn't follow a language switch.
  - The system configuration refetched and lost its draft on every tab change.
  - `admin-panel.css` was imported two ways.
  - The last-holder reason was only a tooltip on a disabled button.
  - "Abbrechen" stayed active while the delete ran.

**Learned:**
- Vue's ref arrays in a `v-for` aren't guaranteed to follow the list's order; focusing by id is safe.
- `KeepAlive` around a `v-if` element ends a `v-if`/`v-else-if` chain; the following elements need their own conditions.

**Failed / open:**
- The system configuration loads roles and permissions itself, besides the page's list; the data is the same but the two requests are not shared.
- The admin cards and the system configuration show the permissions' technical names (`manage_users`); their descriptions show on "Meine Rechte" only.

## 2026-11-19 – FE16: Profile, settings and notifications

**Done:**
- **Backend (approved, decisions K13 and K15):**
  - `PATCH /users/me` (`UpdateOwnProfileDto`, `UsersService.updateOwn`): the signed-in user changes their own first and last name with the registration's rules. Any other field and null are a 400; the ghost user is refused. The e-mail stays with the administration (K17, from the review). Before, "Profil bearbeiten" only wrote to localStorage.
  - `user_settings` gets `calendar_hide_completed`, `calendar_only_mine`, `calendar_show_lessons` and `calendar_day_start` (0–12), migration `20261119100000_user_settings_calendar`. `GET/PATCH /users/me/settings` answer them with their defaults.
  - The TOTP spec's QR test gets 15 s instead of 5 s; on a busy machine the QR code took about 4 s, and the test failed without any FE16 change.
- **`UserProfileView.vue`** (650 → 159 lines):
  - Header with the picture, and beside it name, username, role and the picture's buttons.
  - Tabs **Profil**, **Sicherheit**, **Benachrichtigungen** (with the unread count) and **E-Mail** on `UiTabs`; the tab follows `?tab=`.
  - Another person's profile (K14): admins see it read-only with a link to the administration; everyone else is sent to their own. Before, the page showed the signed-in user's data under the other id.
  - The "Aktivität" tab is gone: it showed a made-up login history.
- **`ProfileDetails.vue`** (new): the data as a list; "Bearbeiten" opens a form for the first and last name. Only changed fields are checked and sent (as the admin form, M35); the server's reason stays in the form.
- **`AvatarEditor`**: "Bild ändern" and "Entfernen" as buttons, the rules under them, errors in both languages.
- **`SecurityTab`**:
  - The password with the eye button and the length hint.
  - 2FA with a state chip, the setup in two steps with the QR code (on a white token, also in dark mode), the key for typing in, and "Abbrechen" (before, a started setup couldn't be left).
- **`NotificationsList`**:
  - Filters by the types the backend sends: Alle, Ungelesen, Aufgaben, Fristen, Dokumente, Chat. The old "Änderungen", "Kommentare" and "Fällig" never matched a type.
  - A click marks a notification as read and opens its area; select several or all shown and delete them; an empty state; "Ältere laden".
  - The new `utils/notifications.js` (group, icon, target, text, relative time) is shared with the bell.
- **`EmailPreferences`** (K16): only the deadline and the mention mails, each saved when switched; comment mails and the digest are hidden (future work F13).
- **Settings** (`SettingsView`):
  - **Darstellung**: Hell, Dunkel and System, and the language.
  - **Kalender** (K15): hide completed tasks, only my tasks, lessons when the calendar opens, and the hour the time grid opens at. All saved on the server and used by the calendar.
  - A note points to the profile for password, 2FA and notifications; the duplicates of those tabs on the settings page are gone.
- **`DeadlineToast`**:
  - Tone and icon by kind, the text in the UI language (a locked task).
  - It closes after its time but waits while the pointer or the focus is on it (WCAG 2.2.1).
  - The toasts stack in one corner; before, each one was fixed to the same spot over the others.
- **Stores:**
  - `notificationStore` has `actionError` for a failed read or delete. A notice made in the browser (a locked task) is read and deleted locally only.
  - The store no longer removes toasts itself.
  - Seven unused members are gone.
  - `settingsStore` has the calendar settings with `setCalendar`; the theme's error is a key.
- **Shared UI:** `UiTabs` shows a count beside a tab; `UiToggle` takes a description (read with the switch) and `disabled`.
- **`App.vue`:** the global `body { font-family: sans-serif }` is gone. It had the same weight as `base.css`'s rule and could replace Inter.

**Verified:**
- Tests first:
  - New: `ProfileDetails.spec.js` (5), `EmailPreferences.spec.js` (4), `DeadlineToast.spec.js` (5), `CalendarSettings.spec.js` (3), `SettingsView.spec.js` (1), `utils/notifications.spec.js` (4), `timetable.spec.js` (2).
  - Rewritten: `UserProfileView.spec.js` (7), `NotificationsList.spec.js` (12), `GeneralSettings.spec.js` (3).
  - Extended:
    - `settingsStore.spec.js` (+4: the calendar settings, a load during a switch, a failed save among others)
    - `notificationStore.spec.js` (+3), `CalendarView.spec.js` (+4), `SecurityTab.spec.js` (+1, cancel)
    - `authStore.spec.js`, `UiTabs.spec.js`, `UiToggle.spec.js`, `tasks.spec.js` (each +1)
  - `AvatarEditor.spec.js`, `UserAvatar.spec.js` and `emailPreferences.spec.js` pass unchanged.
  - Backend: `test/users-me.e2e-spec.ts` (new); `test/user-settings.e2e-spec.ts` (+ the calendar fields); `users.service.characterization.spec.ts` and `user-settings.service.spec.ts` (+1 each).
- C1:
  - Vitest: 159 files, 1049 tests (before 152 / 993); lint 0 errors, knip clean.
  - Backend: 717 unit tests (before 715); lint, dependency-cruiser and build clean.
- C2: `check:size` ok; `UserProfileView.vue` 159 lines (at most 450); the FE16 files went from about 3,500 to 1,150 lines.
- C3: `check:colors` ok, baseline 434 → 73 (12 → 3 files); `--qr-bg` is the one new token.
- C4–C6:
  - Command: `npm run screenshots -- --routes 'student:/profile/7!profile,…|[role=tab][data-tab=security]!security,…|.security__block button!twofa,…!notifications,…!email,student:/profile/7|.profile-details .ui-btn!edit,admin:/profile/7!other,student:/profile/1!redirect,teacher:/settings!settings,student:/settings!settings'`, in German and English.
  - 160 shots: 0 overflow, 0 axe violations, 0 focus stops without a style.
  - Looking at them, the picture's buttons stood between the picture and the name, the theme switch ran over the whole width, and the start-hour hint wrapped in a narrow field; all three fixed and checked again (16 shots, all clean).
- Design-system checklist:
  - Page title with a short line; tabs; panels on the tokens; switches with a line that explains them.
  - Chips for filters and states; an empty state; icon actions named after the entry; one column on phones.
- C7:
  - The tabs by keyboard (`UiTabs`); every switch and action is a button with a name; a switch is named by its label and described by its line.
  - The toasts wait under the pointer and the focus, and are read from a live region that is always there.
- C8:
  - `notifications.cy.js` and `email-preferences.cy.js` are rewritten for the new tabs and the real types.
  - The CI jobs succeed with `act`: `frontend-tests`, `frontend-e2e` (12 of 12), `backend-tests` (717) and `backend-e2e` (201).
  - The first `frontend-e2e` runs failed on time, not on behaviour. On a cold Vite dev server and a busy machine, the first page of a spec, or a lazy page after a click, took 7 to 18 s, past Cypress's 4 s and 5 s.
  - The FE15 state failed the same way, and the failing test changed from run to run.
  - `cypress.config.js` now waits 15 s per command and 20 s per request; the assertions are the same.
  - A leftover `act` container also served a second Vite on port 5173; it is removed.
- C9: T31, T44, T45, T46, T47, T60 and T68 name the new tests in THESIS_ALIGNMENT.md; F13 is new.
- C10: no emoji and no raw text left. The i18n baseline is empty (8 → 0 files); 985 keys.
- Code review (high): 10 findings; 9 fixed, 1 noted:
  - **The e-mail change.** `PATCH /users/me` let a user set any e-mail unconfirmed. Google sign-in links by e-mail and the reset mail goes to the stored address, so an address could be claimed for a future user, or a stolen session turned into a takeover. Decision K17: names only. This also settles two related findings: the case-insensitive uniqueness check, and `null` reaching the database (now `ValidateIf`).
  - A settings load still on its way undid a calendar switch made meanwhile.
  - A failed calendar save also undid later saves.
  - The week grid ignored a start hour that arrived after it.
  - Each toast was its own new live region, which screen readers often skip.
  - The profile kept its own list of admin roles instead of `authStore.isAdmin`.
  - An admin without `manage_users` got an error instead of the own profile.
  - The calendar defaults were picked by a `calendar_` prefix.
  - Noted, not fixed: the admin's read-only profile shows no role, because `GET /users/:id` sends none.

**Learned:**
- A timeout that fails a different test in each run is the environment, not the code. Checking the previous milestone's state the same way shows it quickly.
- A self-service e-mail change is an account-recovery change: wherever the e-mail logs in (Google) or resets the password, it needs a confirmation, or it must stay with an admin.
- Save-on-switch settings need a version per setting. A late load or a failed save must only write what nobody changed since.
- A live region has to exist before its content arrives; one inserted together with its text is often not read out.

**Failed / open:**
- The admin's view of another profile shows no role (`GET /users/:id` sends none); the administration shows it.
- The profile's "Aktivität" tab is gone. It showed a made-up login history; a real one would need the sessions with their devices.
- Comment mails and the e-mail digest are stored but not sent (F13).
- The Cypress specs run against the Vite dev server (Q15), whose cold start makes them slow; a build served by `vite preview` would start faster.

## 2026-11-20 – FE17: Clean-up and final verification

**Done:**
- **The old style layer is gone.**
  - The `dark-mode` body class (settingsStore, LayoutView), `src/style.css` (global `!important` rules, the old body font, forms of the old screens) and `src/assets/css/normalize.css` are deleted.
  - Bootstrap's reboot is the reset; `base.css` caps images at their box, which normalize.css did.
  - Dark mode is only the tokens' second value set (`data-theme` on `<html>`); no component has rules of its own for it.
  - The `ds` marker class, which only the old rules read, is removed from 37 files.
- **The checks are strict.**
  - `check-colors.baseline.json` and `check-i18n.baseline.json` are deleted.
  - `check:colors` fails on any color literal outside `tokens.css`.
  - The ESLint `no-raw-text` rule covers every `.vue` file.
  - `check:i18n` checks the keys only (same in both files, all used); the raw-text pass it used to run duplicated the lint step.
  - The last file with literals, `TaskMemberChips.vue`, now uses `UiAvatar` and `UiIconButton`, named after the person.
- **No `alert()` left.**
  - `TaskView` shows a failed save, delete or rule in its open dialog, and a failed move of the list above it.
  - A request that fails after its dialog closed reports above the list, never inside another dialog.
  - When the project was created but a subtask failed, the form closes and the list says so, so a second save can't create the project twice. `createTaskWithSubtasks` attaches the created parent to the error.
  - The list's message clears when the view or the filters change.
  - `TaskDeleteDialog` and `RuleBuilder` take an `error` prop.
- **Accessibility (WCAG 2.2, 2.5.8):** the dashboard panel links, "Zurück zu Klassen" and the task titles on cards and list rows are at least 24 px high (they were 17 to 20 px).
- **Design review:** the avatars on the board cards overlap by 2 px instead of 6 px, so both initials stay readable; "Regel festlegen" no longer wraps.
- **THESIS_ALIGNMENT.md:**
  - T131 is Implemented: 0 color literals outside the tokens, from 2,375 in 85 files; 788 `dark-mode` selectors gone.
  - The summary now has 124 Implemented and 1 Partial (T71, Edge, O1).
  - F8–F10 were already marked done in FE7, FE8 and FE10.
- **Screenshots:** all 29 routes in Chromium and Firefox, in German and English.
  - `documents/redesign/after/` holds 14 images: the 8 views of `before/` under the same names, plus documents, profile, settings, administration and two phone views.
  - `documents/screenshots/` is gone; the READMEs show `after/`.
- **READMEs:**
  - `README.md` and `README.de.md` have the new screenshots (board, task detail, calendar, chat dark, documents, login, two phone views) and name the design system and the two languages in the tech stack.
  - `frontend/README.md` and `README.de.md` describe the strict checks and the full set of base components.
- **Definition of done:** the backend item now lists the approved exceptions of the Decisions log (L2, K2, K3, K10, K12, K13/K17, K15) instead of L2 alone.
- **Vitest:** `testTimeout` 15 s. The first test of a file imports its views cold, which took 5 to 6 s on a busy machine; a different test failed in each run, while the following tests ran fast. Same assertions.

**Verified:**
- Tests first:
  - `settingsStore.spec.js` and `authStore.spec.js` check `data-theme` instead of the body class, plus one case that the class is never set.
  - `TaskView.spec.js` +6: errors in the form, the delete dialog and above the list; a save that fails after its form closed; a created project with a failed subtask; the message clearing on a view change. No `alert()`.
  - `taskStore.test.js` +1 (the created parent on the error); `TaskMemberChips.spec.js` +1 (the button's name).
  - `check-colors.spec.js` and `check-i18n.spec.js` lose the baseline cases.
- C1:
  - Vitest: 159 files, 1051 tests; coverage 84.3 % statements, 72.5 % branches, 78.5 % functions, 85.5 % lines, the thresholds hold.
  - lint 0 errors, knip clean.
  - Backend: 717 unit tests, dependency-cruiser clean (no backend change in FE17).
- C2: `check:size` ok.
- C3: `check:colors` ok with no baseline: every color comes from the tokens.
- C4–C6:
  - Command: `npm run screenshots -- --routes '<29 routes: 5 public, 15 teacher, 4 student, 5 admin>' --browser chromium|firefox --lang de|en --out screenshots/FE17-<browser>-<lang>`.
  - 928 shots (4 × 232): 0 overflow at 320, 375, 768 and 1440 px in both themes, 0 axe violations, 0 focus stops without a style.
  - After the fixes, 24 shots of the board, list, task detail, dashboard and class again: all clean.
- Accessibility review (WCAG 2.1 AA): no critical or major finding.
  - axe is clean on every route in both themes and both browsers.
  - Reflow at 320 px holds; every focus stop is visible.
  - A script over 44 page loads found exactly one `h1`, one `main` and the skip link on every page. It also found the four targets under 24 px (fixed) and a hidden file input, which is `aria-hidden` and reached through its button.
  - Every drag and drop has a keyboard way: the card's status menu, and the task form for a date in the calendar.
- Design review: two findings, both fixed (initials hidden under the next avatar, a wrapping link).
- C7: the keyboard ways above; the dialogs keep their errors inside (C7, C10).
- C8: the CI jobs succeed with `act`: `frontend-tests` (1051) and `frontend-e2e` (12 of 12 Cypress tests). No backend change in FE17; `backend-tests` and `backend-e2e` last ran green on FE16's state.
- C9: T131 Implemented with its evidence; the summary updated.
- C10: no emoji, no raw text (ESLint over every `.vue` file); 987 keys in both languages.
- Code review (high): 10 findings, all fixed:
  - **Wrong dialog.** A failed save could land in another dialog that opened meanwhile, or be lost.
  - **Duplicate project.** A failed subtask kept the form open after the project was created, so saving again duplicated it.
  - **Stale message.** The list's error stayed after a view change.
  - **Images.** Deleting normalize.css dropped their width cap.
  - **Double lint.** `check:i18n` linted every `.vue` file a second time.
  - **Copied parts.** The member chips copied the avatar and the icon button.
  - **Dead class.** The `ds` class was dead.
  - **Leftovers.** The screenshot script still set the old body class; one spec line was doubled; stale comments; a spec replaced `window.alert` without restoring it.

**Learned:**
- An error shown inline (instead of `alert()`) needs an owner. A request has to remember which dialog started it, or its message ends up in the next one.
- Deleting a reset stylesheet removes more than its colors: rules such as `img { max-width: 100% }` have to move to the base styles.
- A test that times out first in every file, while the rest are fast, is the cold import, not the code.

- Definition of done (section 3 of FRONTEND_GOALS.md): every box is ticked.
  - The backend item lists the approved exceptions.
  - T71 stays Partial by O1.

**Failed / open:**
- T71 (Edge) stays Partial: Playwright here runs Chromium and Firefox only (open question O1).
- From earlier milestones:
  - lessons can't be edited in the app
  - the week grid shows no teachers
  - chat read tracking (F12), comment mails and the digest (F13)
  - the admin's view of another profile shows no role

## 2026-12-08 – Follow-up: plan for the gaps, frontend rough edges

**Done:**
- **`FOLLOW_UP_PLAN.md`** (new):
  - Part 1 lists the fixed rough edges.
  - Part 2 is the plan for the remaining gaps (G1–G11): each with the problem, a design, tests, an effort and the decisions it needs.
  - Backend items are proposals only (ground rule 5).
- **Documents:** search, task filter ("Ohne Aufgabe" included), grade filter ("Bewertet", "Noch offen") and sort order. All of it runs in the browser on the loaded list (`filterDocuments` in `documentFiles.js`, `DocumentFilters.vue`).
  - Nothing found: an empty state with "Filter zurücksetzen".
  - A new upload the filters would hide clears them.
  - A task with no documents left drops out of the filter.
- **Administration:**
  - Permissions show their description ("Benutzer verwalten") with the technical name small beside it (`utils/permissions.js`), on the cards, in the list to add and in the system configuration.
  - The system configuration takes roles and permissions from the page (`v-model:roles`, `v-model:permissions`) instead of loading them a second time.
  - Roles and permissions load apart from the user list, so the system tab works when only the users fail, and it has a retry.
- **Task panel:**
  - Tab labels stay on one line; the count sits apart from the name, so a narrow tab shortens the name, never the count.
  - Below 520 px the four tabs form two rows of two. The full label is the tab's title.
  - At 320 px it showed "Teilaufgabe n 1".
- **Chat groups:**
  - Members are added through `POST /chat-rooms/:id/members` (which notifies them), in parallel and awaited before the room list reloads, so the header lists them at once.
  - A member who can't be added doesn't undo the group: the dialog names how many are missing and offers "Zur Gruppe" instead of a second create.
  - The socket invite (`invite:room`) is no longer used by the frontend; removing it from the backend is in the plan.

**Verified:**
- Tests first:
  - `documentFiles.spec.js` +4, `DocumentView.spec.js` +4
  - `SystemConfiguration.spec.js` (props, +3), `UserPermissionsCard.spec.js` +1, `AdminView.spec.js` +1, `utils/permissions.spec.js` (new)
  - `chatStore.spec.js` +2, `CreateGroupModal.spec.js` (new, 3), `TaskDetailPanel.spec.js` (count and title)
- C1: Vitest 161 files, 1070 tests; lint 0 errors, knip clean, build ok.
- C2, C3, C10: `check:size`, `check:colors` and `check:i18n` ok (1007 keys).
- C4–C6: `npm run screenshots` of the documents (also with no match), the access and system tabs, the task panel and the group dialog, at 320, 375, 414, 768 and 1440 px in both themes. German and English: 120 shots, 0 overflow, 0 axe violations, 0 focus stops without a style.
- Code review (high): 7 findings, all fixed:
  - the system tab hung on the user list
  - a failed member undid the group and invited a duplicate
  - tab counts cut off at 412–430 px
  - an upload hidden by the filters
  - a stale task filter
  - members added one after the other
  - a shadowed helper name
- C8: `frontend-tests` (1070) and `frontend-e2e` (12 of 12) succeed with `act`. No backend change.

**Learned:**
- Moving a component's loading to its parent moves its failure cases too. The parent has to load each part on its own and offer the retry.
- When a step after a create can fail, the created thing must survive it, or the user creates it twice.

**Failed / open:** see FOLLOW_UP_PLAN.md part 2.

## 2026-12-08 – Follow-up: the WCAG check in CI (issue #47)

**Done:**
- **`cypress/e2e/accessibility.cy.js`** (new), in the CI job `frontend-e2e` against the seeded backend:
  - Every route of the FE17 screenshot run (5 public, 15 teacher, 4 student, 5 admin), in the light and the dark theme on a laptop (1280 px) and light on a phone (375 px): 87 checks.
  - axe-core with the WCAG 2.0/2.1 A and AA rules, the same as the screenshot script. Any violation fails the job, and the log names the rule, its impact and the first elements.
  - One login per role and spec (`cy.session`), because the login route allows 3 a minute.
  - The dark theme comes from the settings answer (`cy.intercept`), so the seed stays unchanged.
- **`cy.checkA11y(label)`** in `cypress/support/commands.js`:
  - It loads `axe-core` from `node_modules`, which is now a direct dev dependency; before, it came only through `@axe-core/playwright`.
  - knip ignores it in `knip.jsonc`, since no import names it.
  - Transitions and animations are off while it measures, as in the screenshot script.
  - A failure lists each element with axe's summary (for contrast: the colours and the ratio).
- **The spec checks the theme** (`data-theme` light or dark) before axe measures.
- **Docs:** `frontend/README.md` and `README.de.md` name the spec. FOLLOW_UP_PLAN.md lists it as fixed and adds G13, a screen-reader pass with NVDA and VoiceOver, the part of #47 a script can't judge.

**Verified:**
- Local run (Chromium, test DB with the dev seed): 87 of 87 pass in 2 min 46 s.
- **The check fails when it should:** a throwaway test added an image without alt text to the login page and failed with `image-alt (critical): Images must have alternative text`.
- `act`:
  - The first run failed twice. `npm ci` refused the lockfile that `npm install axe-core` had rewritten (it dropped two optional `@emnapi` packages); the lockfile now changes by one line only.
  - knip called `axe-core` unused.
  - The second run: `frontend-tests` (1070) green, but 24 of the 87 checks failed. The light phone pass ran signed in in the dark theme: the browser had cached the rewritten dark settings answer with the server's ETag, and the next tests got a 304 and reused it. The rewritten answer is now `no-store` without an ETag.
  - Final: `frontend-tests` green (1070), `frontend-e2e` 99 of 99 (the accessibility spec 87 of 87 in 2 min 19 s).

**Learned:**
- A test that changes the theme must also check it. Dark pages pass axe too, so a theme leaking into later tests went unnoticed until the spec checked `data-theme`.
- Add a package with `npm install` and the lockfile may lose optional platform packages, which `npm ci` in CI then refuses. Check the lockfile diff; a package already locked needs only its root entry.
- An intercept that rewrites a JSON answer must stop the browser cache. A `304` arrives without a body, and setting an object on it crashed Cypress. The fix: drop `If-None-Match`, then send the new body with `res.send()`.

- **On GitHub (first CI run of the branch):** `create-task.cy.js` failed after 170 ms. The faster runner finished the accessibility spec in 1 minute, so its three logins and the fourth from `create-task.cy.js` fell within one minute. The login route allows 3 a minute and answered 429.
  - New `cy.loginAs(role)`: one `cy.session` per role for the whole run (`cacheAcrossSpecs`), checked against `/users/profile` before reuse and renewed if expired. Both specs use it, so a run signs in exactly three times.
  - `cy.cleanUpTask` reads the page's token.
  - Locally both specs in one run: 88 of 88.

**Failed / open:** the screen-reader pass (G13); backend texts stay German (decision L3).

## 2026-12-11 – Follow-up: touch dragging on a real phone (issue #166, G10)

**Done:** a manual check on a real phone, as FE8 had verified touch dragging in emulation only.
- **Device:** Samsung Galaxy S23, Samsung Internet.
- **Setup:** over the local network, no deployment:
  - Vite with `--host`, the API through its dev proxy (`VITE_API_URL=/api`)
  - the backend with `FRONTEND_URL` set to the laptop's address, so the Origin check accepts the phone
  - nothing of this is committed
- **Checked, all working:**
  - dragging a card by its grip between columns; it stays there after a reload
  - scrolling the board while dragging (autoscroll at the edge)
  - scrolling without starting a drag by accident; a tap opens the task
  - the status menu on a card as the fallback

**Failed / open:**
- No iPhone was at hand, so iOS (Safari) stays unchecked.
- Noticed on the way: EffSync can't be installed as an app (no web app manifest, no service worker). That is a new issue of its own.
