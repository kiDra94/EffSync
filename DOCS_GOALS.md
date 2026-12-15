# Manuals Goals – EffSync

Issues #49 (AP 9.2, operations manual: setup, start/stop, backup, security) and #50 (AP 9.3, user manual: quick start, workflows, troubleshooting), branch `49-50-operations-and-user-manual` (from `development` at `f2d0885`). Analysis date: 2026-12-14.

Both manuals are a website of their own, in a container of their own, and reachable over HTTP: as pages for people, and as a small JSON API that the app (and any other client) asks which page explains what. Above all the user manual.

Progress is logged in [DOCS_PROGRESS.md](DOCS_PROGRESS.md), created in milestone DO2.

Status: **you asked 2026-12-14 (going to sleep): do AP 9.2 and 9.3, reachable through an API, in a container of their own if that helps. I made decisions H1–H9 myself; each is marked "mine" and open for you to change.**

## 1. Analysis

### 1.1 What exists

- The operations knowledge is in `README.md` / `README.de.md`: "Production: HTTPS behind a reverse proxy", "Deployment with Docker", "Backup and restore (runbook)", "Two-factor authentication", the access rules of #174. `.env.prod.example` explains each variable. `documents/AP7-6.md` has the backup concept, `documents/GOOGLE_OAUTH_SETUP.md` the Google setup.
- There is no user manual. The app's own texts (`frontend/src/locales/de.json`, `en.json`) are the source for every label a manual names.
- Screenshots: `frontend/scripts/screenshots.mjs` (Playwright, the seeded test database).
- The production stack (#173): `db`, `backend`, `frontend` (nginx, the only port), `backup` (on demand).

### 1.2 Tools for a manual site (checked 2026-12-14)

| Tool | Stack | Search | Languages | Fit |
|---|---|---|---|---|
| **VitePress** 2.0.0-alpha.21 | Vue 3.5 and Vite 8, as the frontend | built in, local (no external service) | built in | Vue components in Markdown; `npm audit`: none |
| VitePress 1.6.4 (stable) | Vue 3.5, **Vite 5** | built in | built in | `npm audit`: 1 high, 2 moderate (Vite 5, esbuild), no fix in 1.x |
| Docusaurus 3.10 | React | plugin or Algolia | built in | a second UI framework in the repo |
| Starlight 0.43 (Astro) | Astro | built in (Pagefind) | built in | a third framework; good, but nothing shared with the app |
| MkDocs Material | Python | built in | plugin | a Python toolchain next to Node |

## 2. Decisions

- **H1 VitePress 2.0.0-alpha.21, pinned exactly** (mine). Same Vue and Vite as the frontend, Markdown with Vue components, a local search that needs no outside service (school data protection), German and English, light and dark. 1.6.4 is the stable line but brings Vite 5 with a high finding. The alpha is pinned to one version, and CI builds the site on every pull request, so an update can't break it unnoticed. Fallback: 1.6.4 (same config format).
- **H2 A container of its own, `docs`** (mine): nginx (unprivileged) serves the built site, no port of its own. The frontend's nginx forwards `/help/` to it: one origin, no second domain or certificate, and the app can link to it. Without the `docs` container the app works as before; only `/help/` answers 502.
- **H3 The API is static JSON, versioned** (mine): `GET /help/api/v1/pages.json` lists every page of both languages: id, language, title, description, URL, section, headings and the app routes it explains. Written at build time, so the container needs no server code. Public, like the manual itself (`Access-Control-Allow-Origin: *`), read-only.
- **H4 Help from the app** (mine; changed after the user's check 2026-12-15): a question mark in the top bar between the notifications and the account menu, third in the row (it was in the account menu, too hidden) and "Hilfe" on the login page. The app asks the API which page belongs to the current route and language and opens it in a new tab; if the API doesn't answer, it opens the manual's start page.
- **H5 App labels come from the app** (mine): the manual names buttons and menus through a component, `<Ui k="nav.tasks" />`, that reads the app's own `de.json` / `en.json`. A renamed button is renamed in the manual too, and an unknown key fails the build.
- **H6 Languages** (mine): the user manual in German (`/help/`, the app's default) and English (`/help/en/`), as the app (decision L2). The operations manual in English (repo rule since 2026-12-08).
- **H7 The operations manual stays internal by default** (mine): it names ports, paths, proxy trust and the backup routine, which school users don't need. The production image has the user manual only; `DOCS_OPERATIONS=true` builds both (e.g. for an internal instance). It is always in the repo (`docs/operations/`) and in `npm run dev`.
- **H8 Screenshots from the seeded test database only** (mine), never from the development one (S9): light theme, German and English, WebP to keep the repo small, made by a script that can be run again after a redesign.
- **H9 The README stays** (mine): its operations sections remain; it gets links to both manuals. Shortening it to links is your call (open question for the PR).

## 3. Milestones

Each milestone ends with its checks green and a local commit. No push before you say yes.

### DO1 – Plan
- [x] this file

### DO2 – The docs site and its container ✓
- [x] `docs/`: VitePress, German and English, base `/help/`, local search, the `<Ui>` labels (H5)
- [x] `docs/Dockerfile` (build, then nginx-unprivileged), security headers with a CSP for the site
- [x] `docker-compose.prod.yml`: service `docs`; `frontend/nginx.conf` forwards `/help/`
- [x] CI: a `docs` job (build, dead links fail it); the Docker smoke test checks `/help/` through nginx
- [x] `DOCS_PROGRESS.md`

### DO3 – The help API and the app's help links ✓
- [x] `pages.json` written at build time (H3), with a check that every page has a title, a description and valid app routes
- [x] the app: "Hilfe" in the account menu and on the login page, contextual (H4); unit tests and Cypress
- [x] Vite dev server forwards `/help` to the docs dev server

### DO4 – Operations manual (AP 9.2, #49) ✓
- [x] overview, requirements and setup (every variable), start/stop/update/rollback, backup and restore, security, monitoring and logs, mail and Google, troubleshooting, the help container and its API
- [x] every command checked against `docker-compose.prod.yml` and the scripts

### DO5 – User manual in German (AP 9.3, #50) ✓
- [x] quick start, the areas of the app, workflows per role (student, teacher, admin), troubleshooting and FAQ
- [x] screenshots from the test database (H8)

### DO6 – User manual in English ✓
- [x] the same pages and screenshots in English

### DO7 – Docs, CI, your check ✓
- [x] README (en/de), `THESIS_ALIGNMENT.md` where AP 9.2 / 9.3 are named
- [x] `act`: every CI job, including docs and the Docker smoke test
- [x] your check: open the help from the app, search the manual, read through it (2026-12-15; the changes it asked for are in DOCS_PROGRESS.md)
