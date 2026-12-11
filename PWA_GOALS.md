# PWA Goals – EffSync

Issue #170, branch `170-install-effsync-as-an-app-pwa` (from `development` at `6f3f305`). Analysis date: 2026-12-11.

EffSync can be installed from the browser as an app (phone home screen, desktop). Found in the manual phone check of #166.

Progress is logged in [PWA_PROGRESS.md](PWA_PROGRESS.md), created in milestone PW1.

Status: **you said to start 2026-12-11. D1–D6 are mine, for your check. PW1–PW3 done; your manual check passed 2026-12-11.**

## Summary

- A web app manifest, icons from the logo and the iOS home-screen tags make the app installable.
- A small service worker shows an offline page when there is no connection, and does nothing else.
- No offline data: caching tasks and syncing changes stays future work F7.
- Frontend only, no new dependency.

## 1. Analysis

### 1.1 What exists

- `index.html` links only the SVG favicon (`public/EffSync.svg`); no manifest, no `theme-color`, no Apple tags.
- No service worker; the frontend has no PWA plugin.
- Colours: `--brand-blue` / `--primary` `#004aad`, the light canvas `--bg-canvas` `#f3f5f9` (`src/styles/tokens.css`).
- The logo SVG uses filters that ImageMagick can't render; Chromium (Playwright, already a dev dependency for the screenshots) renders it correctly.
- Production runs behind a reverse proxy with HTTPS (T62); browsers install only from a secure origin (HTTPS or `localhost`).
- Cypress tests the preview build (production) in CI; `test:e2e:dev` the dev server.

### 1.2 Thesis claims touched

- None directly. **F7** (`10_Ausblicke.tex:32`, full offline support) stays future work; this issue adds only an offline page, which the THESIS_ALIGNMENT row notes.

## 2. Definition of done

- [x] `manifest.webmanifest` with name, short name, description, `id`, start URL, scope, `display: standalone`, colours, icons 192 and 512 and a maskable 512; `index.html` links it with `theme-color`, description and the Apple tags. (Cypress)
- [x] Icons rendered from `EffSync.svg` by a committed script (`npm run icons`), so they can be made again.
- [x] A service worker that answers a failed page load with the cached offline page and leaves every other request alone, `/api` and `/socket.io` included. (unit)
- [x] Registered in the production build only. (unit, Cypress on the preview build)
- [x] Chrome finds no installability error on the preview build (checked with `Page.getInstallabilityErrors`).
- [x] CI green: the frontend jobs and Cypress in Chrome and Edge, run locally with `act`.
- [x] Docs: READMEs (installing needs HTTPS or localhost), `THESIS_ALIGNMENT.md` (F7 note), `FOLLOW_UP_PLAN.md`.
- [x] Your manual check: installed on the laptop, and on the phone where a secure origin is at hand. (Done on the phone, 2026-12-11; you didn't need the laptop.)

## 3. Constraints

- Frontend only. A backend change needs your approval.
- No new npm dependency.
- The service worker must never cache or answer API or socket requests: stale data or a stale session would be worse than none.
- `thesis/` is read-only.
- English in code, docs and git; German UI texts with English translations.

## 4. Milestones

### Standard checks

- **S2 Frontend:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build`, `test:coverage`.
- **S3 Cypress:** the preview build against the backend on the test DB, in Chromium.
- **S4 `act`:** the frontend jobs, `frontend-e2e` in both browsers.

### Milestones

- [x] **PW1: Manifest, icons and head tags**
  - `scripts/render-icons.mjs` (Playwright) renders `public/icons/` from the logo.
  - `public/manifest.webmanifest`; `index.html` tags.
  - **Done when:** points 1 and 2 of section 2 pass; S2 green.
- [x] **PW2: Service worker and offline page**
  - `public/sw.js`, `public/offline.html` (de and en), `src/pwa.js` registers it in production.
  - **Done when:** points 3–5 pass; S2 green.
- [x] **PW3: Cypress, docs and final verification**
  - A Cypress spec: manifest, icons, the service worker served and registered on the preview build.
  - The docs of point 7.
  - **Done when:** every box in section 2 is ticked except your manual check; S2–S4 green.

## 5. Workflow per milestone

1. **Tests first.**
2. **Implement.**
3. **Verify every "Done when" point.** If one fails, fix it and verify again.
4. **Review:** the `code-review` skill on the milestone's diff. Fix the findings.
5. **Log it** in PWA_PROGRESS.md.
6. **Tick the checkbox.**
7. **Commit like a human:** `#170: <type>: <description>`, no trailers. Never push.

**Stop and ask** when a milestone hits a decision this file doesn't cover, or needs a backend change.

## Decisions log

- 2026-12-11: you asked for the PWA next, after the phone check of #166.
- **D1 (mine) Written by hand, no plugin.** `vite-plugin-pwa` would bring Workbox and a generated service worker for a job of about thirty lines. A hand-written manifest and service worker in `public/` add no dependency and stay readable.
- **D2 (mine) The service worker caches only the offline page.** No app shell, no API answers: a cached app could run an old version against a new backend, and cached answers could show stale or someone else's data. Navigations go to the network; only when that fails the offline page answers.
- **D3 (mine) Registered in production only.** The dev server's hot reload and the dev workflow stay as they are; the preview build and production register it.
- **D4 (mine) Icons.** The logo on white, as it is; the maskable icon scales it to 80 % so the arrow stays inside the circle a launcher may cut out.
- **D5 (mine) Start URL `/`.** The router sends a signed-in user to the dashboard and anyone else to the login.
- **D6 (mine) No install button in the app.** The browsers offer installing in their menus (Samsung Internet and Chrome also in the address bar); a button would need `beforeinstallprompt`, which Safari and Firefox don't have.
