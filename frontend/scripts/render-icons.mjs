// #170 (PWA_GOALS.md PW1, D4): renders the app icons in public/icons/ from the
// logo. Chromium draws the SVG's filters correctly, ImageMagick doesn't.
// Run again after a logo change: npm run icons
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const svg = readFileSync(resolve(root, 'public/EffSync.svg'), 'utf8');
const out = resolve(root, 'public/icons');

// scale: how much of the square the logo fills. A maskable icon may be cut to
// a circle of 80 %, so its logo shrinks to stay inside.
const ICONS = [
  { file: 'icon-192.png', size: 192, scale: 1 },
  { file: 'icon-512.png', size: 512, scale: 1 },
  { file: 'icon-maskable-512.png', size: 512, scale: 0.8 },
  { file: 'apple-touch-icon.png', size: 180, scale: 1 },
];

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
try {
  for (const { file, size, scale } of ICONS) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    const logo = Math.round(size * scale);
    const sized = svg.replace('<svg ', `<svg style="width:${logo}px;height:${logo}px;display:block" `);
    // the logo has a white background; the padding of the maskable one too
    await page.setContent(`<body style="margin:0;display:grid;place-items:center;width:${size}px;height:${size}px;background:#fff">${sized}</body>`);
    await page.screenshot({ path: resolve(out, file) });
    await page.close();
    console.log(`public/icons/${file} (${size} px)`);
  }
} finally {
  await browser.close();
}
