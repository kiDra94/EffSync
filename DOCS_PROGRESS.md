# Manuals Progress – EffSync

Issues #49 (AP 9.2) and #50 (AP 9.3); plan and decisions in [DOCS_GOALS.md](DOCS_GOALS.md).

## 2026-12-14 – DO1: Plan

`DOCS_GOALS.md` with the tool comparison and decisions H1–H9. You were asleep, so all of them are mine, marked so, and open for you to change.

## 2026-12-14 – DO2: The docs site and its container

**Tool:** VitePress 2.0.0-alpha.21, pinned exactly (H1).
- `npm audit`: none (1.6.4 brings Vite 5: 1 high, 2 moderate).
- It uses Vite 8.4.3 and Vue 3.5.47, the frontend's versions.
- No install scripts.

**Site (`docs/`):**
- German at `/help/`, English at `/help/en/`, the operations manual at `/help/en/operations/` (only with `DOCS_OPERATIONS=true`, H7).
- The local search and the fonts (Inter) are in the build: the site makes no request to another server.
- `<Ui k="…" />` shows an app label from `frontend/src/locales/*.json` in the page's language (H5). Checked: `nav.tasks` renders "Aufgaben" on the German page and "Tasks" on the English one. An unknown key throws, so the build fails.
- The app's blue for both themes.

**Help API (H3), started here:**
- `.vitepress/helpApi.ts` collects each page's front matter (`transformPageData`).
- At the end of the build (`buildEnd`) it reads the level-2 headings with their anchors from the built HTML and writes `api/v1/pages.json`.

**Container:**
- `docs/Dockerfile`: Node 24 build, then `nginxinc/nginx-unprivileged`, under `/help/`, with a health check.
- The app's language files come in as the build context `locales` (`additional_contexts` in Compose), so the image needs nothing else from the repo.
- `docs/nginx.conf`:
  - clean URLs (`$uri.html`), the 404 page, relative redirects
  - assets cached for a year
  - `/help/api/`: JSON, `no-cache`, `Access-Control-Allow-Origin: *`, GET only (POST: 403)
- **CSP:** VitePress puts two inline scripts in every page: the theme before the first paint, and the Mac check. `scripts/security-headers.mjs` allows exactly those by their SHA-256 hashes, and fails the build if there are none or more than four. Other directives: `frame-ancestors 'none'`, `form-action 'none'`, no outside sources.
- Checked in Chromium against the image: dark mode applied before the first paint, search finds "Aufgaben", no CSP or console errors.

**Stack:**
- `docker-compose.prod.yml`: service `docs`, no port, `DOCS_OPERATIONS` as a build argument.
- `frontend/nginx.conf`:
  - forwards `/help/` to `docs:8080` through Docker's DNS, like the backend, so a stack without `docs` still starts
  - `/help` redirects to `/help/`
  - redirects stay relative (`absolute_redirect off`)

**CI:**
- New job `docs` ("Manuals"): `npm ci`, then the build with both manuals (a dead link fails it).
- The Docker job checks that `docs` runs without root.
- `scripts/docker-smoke.mjs` checks through nginx:
  - `/help/` with the docs CSP, and the `/help` redirect
  - `pages.json` (version 1, CORS), and that every page listed in it answers 200
  - that the operations manual is not served

**`act`:**
- `docs`: succeeded.
- `docker`: succeeded. `docs` runs as 101, and the smoke test passed before and after `down`/`up`, including "the manuals and the help API answer through nginx (4 pages)".

## 2026-12-15 – DO3: The help API and the app's help links

**Check of the API (`docs/scripts/check-pages.mjs`, `npm run check:pages`, a CI step of the docs job):**
- every page has a title and a description, and its URL is under `/help/`
- each `appRoutes` entry is a route name in `frontend/src/router/index.js`
- every user manual page has its twin in the other language, with the same app routes
- `--complete` (from DO6 on): every screen of the app is explained in both languages; `AuthCallback`, `NotFound` and `UiCatalog` are no screens of their own
- Mutation checks: a misspelled route ("Dashbord") and a missing English twin each fail it.

**The app (H4):**
- `components/help/HelpLink.vue`: "Hilfe" / "Help" with an icon. It opens in a new tab (`rel="noopener"`) and its name says so for screen readers.
  - in the account menu, between "Meine Rechte" and the language; clicking it closes the menu
  - top left on every page in the sign-in frame (`AuthLayout`: login, registration, password, e-mail confirmation, 404). Below 400 px it shows the icon only, so language and theme keep one line; checked at 320, 375 and 420 px, no overflow.
- `stores/helpStore.js` asks the API once per page load. Components get data through a store (decision Q19); the lint rule found my first version calling the API from the component.
- `utils/helpPage.js`: the page whose `appRoutes` name the current route, in the app's language. If several pages name it, the one with the fewest routes (the most specific). Otherwise the start page of the language; that is also the link until the API answers, or when it can't.
- `config/urls.js`: `HELP_URL`, by default `/help/`. With `VITE_HELP_URL` on another host, the page paths are put on that host.
- The first version built absolute URLs from `window.location`. `ForgotPasswordView.spec.js` replaces `window.location`, and `new URL` threw there. Now a relative `HELP_URL` keeps the API's paths as they are, which needs no `window.location`.
- `vite.config.js`: the dev server forwards `/help` (with WebSocket for the docs' hot reload) to the docs dev server on 5174. The docs dev server serves the `pages.json` of the last build (a small middleware in `config.mts`), since only the build writes it.

**Tests:**
- New unit tests: `helpPage.spec.js` (6), `help.spec.js` (3), `helpStore.spec.js` (2), `HelpLink.spec.js` (4), `AccountMenu.spec.js` (2), and one more in `AuthLayout.spec.js`.
- Mutation checks, each caught:
  - no sorting by most specific page
  - no language filter (2 tests)
  - no retry after a failed request
  - two requests at the same time
- Cypress `help-link.cy.js` (3), with the API's answer stubbed in its real format: the login page links the sign-in page; the account menu on `/tasks` links the tasks page; the start page when the API answers 502. Against the backend on the test database: 3 of 3, and `accessibility.cy.js` all green with the new link in the frame.

**Frontend checks:** lint, knip, `check:size`, `check:colors`, `check:i18n` ok; Vitest 1260 of 1260 (was 1242) with the thresholds; build ok.

**Dev flow checked:** the docs dev server on 5174, the app's Vite on 5173. `/help/`, `/help/manual/quick-start` and `/help/api/v1/pages.json` answer through the app's port.

## 2026-12-15 – DO4: Operations manual (AP 9.2, #49)

**Pages** under `docs/src/en/operations/`, English (H6), in the image only with `DOCS_OPERATIONS=true` (H7):
- overview: what runs where, the scheduled jobs
- setup: every variable of `.env.prod`, the first start, the reverse proxy for nginx and Caddy, the first sign-in, checking the installation, Google sign-in
- operating: everyday commands, update, rollback, moving to another server
- backup and restore: schedule, off-site copy, restore, drill, and without Docker
- security: network, secrets with what a leak means and how to change each, roles, the 2FA reset, rate limits, headers, uploads, sessions (ending all of them), updates, data protection
- monitoring and logs: the health route, the containers' checks, the backend's log lines, log size limits, what to watch
- troubleshooting: 502, `/help/` 502, sign-in loops, 429, chat not live, mails, Google, 2FA codes, uploads, wrong hours, full disk
- the manuals' container and the help API

**Checked against the code, and corrected while writing:**
- Every limit, lifetime and job time: the throttle per route (sign-in, registration, "forgot password", password change and 2FA: 3/min; uploads: 5/min; others `THROTTLE_LIMIT`, counted per route and address); access token 15 min; refresh cookie 7 days; OAuth state 10 min; TOTP 30 s ± 30 s; jobs at 08:00, hourly, 07:00 Vienna time, 03:00.
- Changing the password ends all *other* sessions. Turning on 2FA ends *all* of them, not "the other ones" as I first wrote. An admin's change of an account ends none: roles are read on every request. Deleting an account moves messages and task work to a placeholder user.
- `JWT_SECRET` only signs the 15-minute tokens; the sessions are random tokens stored hashed. So a new secret signs nobody out, and "end all sessions" is `DELETE FROM refresh_tokens;`.
- Two upload error messages I had made up were replaced by the app's own texts.

**Found while writing (fixed in their own commit `#49: fix: …`):**
- The backend image runs on UTC. The deadline reminder "every day at 08:00" came at 09:00 or 10:00 Vienna time. The day boundaries of "due in n days", "overdue" and the date in reminder mails used UTC too: a deadline at 00:30 Vienna time showed the day before. Development runs on Vienna time, so it never showed.
- `docker-compose.prod.yml` now passes `TZ` to the backend, default `Europe/Vienna` (the digest already used it). `.env.prod.example` explains it. The CI Docker job checks the backend's time zone.

**Found while checking (fixed in the manual; the README follows in DO7):**
- Uploaded files are stored **in the database** (`documents.file_blob`; profile pictures in `user_avatars`), not in the `uploads` volume. That volume only holds files of older versions. The README (#173) says "Uploads are on the volume `uploads`".
- My first backup page had a tar backup of the volume as a must. Now: the dump holds the files, and the tar is only for older installations, with a check whether the volume holds anything.

**Every command tried on a real stack** (`docker-compose.prod.yml`, project `effsync` with the documented volume names, throwaway secrets, port 18081, `DOCS_OPERATIONS=true`), then removed with `down -v`:
- `up -d --build --wait`: all five services healthy; log lines as documented (41 migrations, roles, Superuser created). Health 200; `/help/`, `/help/en/operations/…` and `pages.json` (12 pages, 8 of them operations) 200; the app's CSP; backend time zone `Europe/Vienna`.
- Smoke test: task and upload created.
- `run --rm backup`: the dump in `BACKUP_HOST_DIR`, `-rw------- root`.
- Then `DELETE FROM documents;`, the documented restore (`stop backend`, `run --rm backup /scripts/restore.sh …`, `start backend`): the document is back with its 26 bytes, and the smoke test downloads it.
- The tar command for the volume works (the volume was empty, as found above).
- The SQL of the security page: the 2FA reset by username (`DELETE 0`, valid) and ending all sessions (`DELETE 2`). `grep ' 429 '` matches nginx's log format.

**Check of the site:**
- `check:pages` now also checks links to sections: VitePress checks only links to pages. It resolves relative links (`./setup#…`, `#…`) as the browser does: 83 links, all found. A mutation (`#moving-elsewhere`) fails it.
- `cron` is no language in VitePress's highlighter: `text` instead.
- Build with the operations manual: no warning.

## 2026-12-15 – DO5: User manual in German (AP 9.3, #50)

**14 pages** under `docs/src/manual/`, in four groups: Erste Schritte (Kurzanleitung, Anmelden und Konto, Übersicht und Navigation), Arbeiten (Aufgaben und Projekte, Abgaben und Bewertungen, Kalender und Stundenplan, Chat, Dokumente und Notizen), Schule (Klassen, Verwaltung), Mehr (Profil und Einstellungen, Als App installieren, Abläufe nach Rolle, Probleme und Fragen).
- Every route of the app except `AuthCallback`, `NotFound` and `UiCatalog` is named in the front matter of one page, so the app's help link lands on the right page.
- Every label of the app comes from `de.json` through `<Ui>` (H5): a renamed button changes the manual with it; an unknown key fails the build.
- Every rule in the text was read in the code, not guessed. Corrected while writing: Google sign-in also creates a new student account; an account created by an admin gets the Student role too; only the creator sees "Entsperren"; teachers see all classes, and only the admin moves a student out of another class; notes are private; a teacher can't delete documents; the reset link lives 30 minutes; the offline page doesn't reload by itself; the class chat is created when first opened; a student upload notifies every teacher and admin.

**Screenshots (H8):** 26, all from the test database (test backend on 3001, Vite on 5173, seed users), light theme, 1280 px (one at 390 px for the phone), taken with `frontend/scripts/screenshots.mjs`, converted to WebP (quality 80, about 1 MB together) under `docs/src/public/screenshots/de/`. A frame sets them apart from the page; the phone shot keeps phone width.

**Checked:**
- `check:pages`: all routes exist, all 14 pages resolve their links to sections; the only failures are the missing English twins (DO6).
- In Chromium on the preview: tables, labels and screenshots render, no console errors, no broken image, phone width (390 px) fine.
- `pages.json`: 14 German manual pages with their sections.

**Found (for the report, not fixed here):**
- The reset page always says "Google hat bestätigt, dass du es bist", also after the link from the mail.
- Every student upload notifies **every** teacher and admin, not only the teacher of the task.
- A teacher can't delete a document, not even their own upload (only admins and the student who uploaded it, before grading).
- The admin list shows role names from the database in English ("Teacher", "Student") in the German interface.
- There is no way in the interface to assign a person to a task (`assigned_to`); only members.

## 2026-12-15 – DO6: User manual in English

- The 14 twins under `docs/src/en/manual/`, the same sections, appRoutes and corrections as the German pages; links to sections point at the English anchors.
- 26 screenshots in English from the test database (the script switches the seed users' language and puts it back), same names under `screenshots/en/`.
- CI runs `check:pages -- --complete`: every screen of the app has a page in both languages, so a new route without a page fails the build. Mutation: `Chat` taken out of both chat pages → "app route Chat has no de/en manual page".
- `<Ui>` shows a whole sentence of the app (a hint, an error message: ends in `.`, `!`, `?` or `:` and has more than three words) as text, and only names (buttons, tabs, fields) as chips; long sentences in chips read badly.
- `docs/README.md`: how the screenshots are made.
- Checked: `check:pages --complete` ok (38 pages, 28 routes, 367 links to sections); every English page loads in Chromium without a console error or a broken image.

## 2026-12-15 – DO7: Docs and CI

- `README.md` / `README.de.md`: four containers with `docs`; uploads and profile pictures live in the database (the old sentence "Uploads are on the volume `uploads`" was wrong); `TZ`; a section "Manuals" (where, the help link, the help API, labels, the operations manual only with `DOCS_OPERATIONS=true`); VitePress in the tech stack; links in "Documentation".
- `frontend/README*`: the help link, the `/help` proxy to port 5174, `VITE_HELP_URL`.
- `.env.prod.example`: `DOCS_OPERATIONS` (commented, default false).
- `THESIS_ALIGNMENT.md`: the thesis names AP 9.2/9.3 nowhere, but AP 9.4 (`03_…tex:232-235`) promises an operations manual: new claim T132, Implemented (131 claims, 126 Implemented).
- The admin pages say the 2FA reset goes through the API (`DELETE /api/users/<id>/two-factor`) or the database; there is no button.
- `act push` on every job, all green: Manuals; Frontend Tests (179 files, 1260 tests); Backend Tests (126 suites, 951 tests); Backup Restore Drill; Backend E2E (62 suites, 378 tests); Frontend E2E Chrome and Edge (124/124 each); Docker Deployment (backend time zone Europe/Vienna, "the manuals and the help API answer through nginx (30 pages)").
- My test servers (backend 3001, Vite 5173, docs preview) stopped, the test database stopped.
- Open: the user's manual check.

## 2026-12-15 – The user's manual check

Started for the check: test database, backend against it (3001), Vite (5173), the manual's dev server (5174), and the Docker stack with `DOCS_OPERATIONS=true` plus a second docs container without it. The test database had been emptied by an `act` run; migrated and seeded again (test database only). Docker: `/help/en/operations/` answers 200 with the switch, 404 without; the help API lists 38 pages with it, 30 without; the backend runs in Europe/Vienna.

Changed after the user's feedback:
- **Help in the top bar** (H4 changed): "Hilfe" in the account menu was too hidden. It is now a question mark in the top bar, third in the row: theme, bell, help, account. `HelpLink` has an `icon` variant (round like `UiIconButton`, name for screen readers and as a tooltip). Tests: topbar order and no help in the account menu (Vitest), Cypress on the top bar.
- **Screenshots light and dark**: every screenshot exists twice, from the same run; the manual shows the one that fits the reader's theme (`.vitepress/screenshots.ts` renders both, the CSS hides one). The build fails without a dark twin, `check:pages` checks that every page shows both (54). All 52 pictures taken again from the test database.
- **Audit log filter**: action, from, to and the button were on different heights (only "Aktion" has a hint). The filter is a subgrid now: label, input and hint share rows. Cypress measures heights and order on a wide screen and the stacking on a phone; red with the old CSS.
- **Overview**: the quick note is first in the side column, its heading leads to the notes, and under it are the four newest notes (last change first); one opens its dialog on the notes page (`/notes?note=<id>`). `UiPanel` got a `title` slot for that.

New issue for later: #180, the operations manual rebuilt (Diátaxis, code reference from the doc comments with TypeDoc, REST reference from OpenAPI).
