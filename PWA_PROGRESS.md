# PWA Progress – EffSync

Log of issue #170; the plan is [PWA_GOALS.md](PWA_GOALS.md).

## 2026-12-11 – PW1: Manifest, icons and head tags

**Done:**
- `public/manifest.webmanifest`:
  - `id`, `name` and `short_name` EffSync, a description, `lang` de
  - start URL and scope `/` (D5), `display: standalone`
  - theme colour `#004aad` (the brand blue) and background `#f3f5f9` (the canvas)
  - icons 192 and 512 and a maskable 512
- `scripts/render-icons.mjs` (`npm run icons`) renders `public/icons/` from `EffSync.svg` with Playwright's Chromium:
  - ImageMagick drew the logo's filters wrong (a blue square)
  - the maskable icon holds the logo at 80 % on white, so the arrow stays inside the circle a launcher may cut (D4)
  - an Apple touch icon of 180 px
- `index.html`: the manifest link, `theme-color`, a description, `apple-touch-icon` and `apple-mobile-web-app-title`.
- **Review (`code-review`, medium):** no findings.

**Tests:** new `tests/pwa/manifest.spec.js` (5 tests): the manifest's fields, each icon a PNG of its stated size, the head tags, the Apple icon's size.

**Verified:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build` green (the build copies the manifest and the icons into `dist/`); `test:coverage` 170 files, 1193 tests green.

**Learned:** Chromium is the reliable renderer for this logo; the Playwright the screenshots already use does the job without a new tool.

## 2026-12-11 – PW2: Service worker and offline page

**Done:**
- `public/sw.js` (D2):
  - on install it stores `/offline.html` and takes over at once; on activation it deletes its own older caches (`effsync-*`), not those of others
  - a page load goes to the network; when that fails, the stored offline page answers
  - every other request passes untouched, and page loads under `/api/` and `/socket.io/` too (the Google sign-in, downloads)
- `public/offline.html`: "Keine Verbindung" in German with an English line, "Erneut versuchen" as a plain link to the same address (`href=""`), no script and no other file; the colours of `tokens.css`, light and dark.
- `src/pwa.js` `registerServiceWorker()`: in the production build only (D3), after the page's `load`, scope `/`, `updateViaCache: 'none'` so the browser checks `sw.js` on every visit; a failure is logged and the app runs on. `main.js` calls it after mounting.
- `knip.jsonc` ignores `public/sw.js`, which the browser loads by its URL.
- **Review (`code-review`, medium):** when the browser had cleared the cache while the worker stayed, a failed page load got `undefined` and the browser's error. Fixed: a short built-in page (503) says the same.

**Tests:**
- New `tests/pwa/sw.spec.js` (8 tests): runs `sw.js` with fake `caches` and `fetch` and checks install, activation, the network first, the offline page, the built-in fallback, and that requests other than page loads and page loads of the API and sockets are left alone. It also reads `offline.html`.
- New `src/pwa.spec.js` (4 tests): production only, after `load`, no service-worker support, a failed registration.

**Verified:**
- `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build` green; `test:coverage` 172 files, 1205 tests green.
- The preview build in Chromium (Playwright, CDP): `Page.getInstallabilityErrors` gives none, `Page.getAppManifest` no errors. Offline, a page load shows "EffSync – Keine Verbindung".

**Learned:** `respondWith` needs a response on every path; a cache can vanish under a registered worker.

## 2026-12-11 – PW3: Cypress, docs and final verification

**Done:**
- New `cypress/e2e/pwa.cy.js`: the manifest, every icon as PNG, `sw.js` as JavaScript and the offline page are served; `index.html` links the manifest; on the preview build the active service worker is `/sw.js` (the dev server, `test:e2e:dev`, registers nothing and skips that check).
- **Found by the spec:** the app registered nothing in Cypress. The page had already loaded when the app ran, so the `load` listener never fired. `registerServiceWorker()` now registers at once when `document.readyState` is `complete`, otherwise after `load` (a new unit test).
- Docs:
  - `README.md` and `README.de.md`: a feature row, and in the production section that installing needs HTTPS (or `localhost`) and the proxy serves `sw.js`, the manifest and the offline page from the root
  - `frontend/README.md` and `README.de.md`: `npm run icons`
  - `FOLLOW_UP_PLAN.md`: G17, done in #170
  - `THESIS_ALIGNMENT.md`: a note at F7, which stays future work
- **Review (`code-review`, medium):** no findings.

**Verified:**
- S2: `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build` green; `test:coverage` 1206 tests green.
- S3: all Cypress specs in Chromium against the preview build and the test backend, 110 of 110 (with the service worker active in every spec).
- S4 `act`: `frontend-tests` (1206) and `frontend-e2e` in Chrome and Edge (110 of 110 each) succeeded.

**Learned:** a module script can run after the `load` event; code that waits for it must check `readyState` first.

**Manual check (2026-12-11):** passed on a Samsung Galaxy S23 with Samsung Internet. The phone reached the production build on the laptop as `localhost` (wireless debugging, `adb reverse` of the ports 5173 and 3000), as installing needs a secure origin. EffSync installed from the browser and starts in its own window with its icon; with the Wi-Fi off it shows "Keine Verbindung". You didn't need the laptop install. Nothing open.
