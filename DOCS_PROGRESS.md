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
