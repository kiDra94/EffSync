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
