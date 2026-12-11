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
