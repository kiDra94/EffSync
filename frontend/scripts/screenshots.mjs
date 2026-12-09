// FE1 (decision Q14): screenshots of routes at several widths and both themes,
// plus the checks C5 (nothing past the right edge), C6 (axe-core, WCAG 2.0/2.1
// A and AA) and the Tab walk of C7. Runs against a backend on the seeded test
// database (see frontend/README.md, "Screenshots"), never against the dev DB.
//
//   npm run screenshots -- --routes /login,/dashboard,student:/tasks --out screenshots/FE5
//
// A route is "path" or "role:path"; roles are the seed users below.
// FE10: "role:path|selector|selector:=text" clicks the selectors in turn after
// the load (a dialog, a menu), "selector:=text" fills a field; a closing
// "!label" names the shot (file "<role>-<path>-<label>-…"), else
// "-step<n>-<hash of the steps>". Selectors can't contain "," "|" or "!".
import { parseArgs } from 'node:util';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, firefox, request } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { SEED_USERS as USERS, SEED_PASSWORD as PASSWORD } from './seed-users.mjs';

const PUBLIC = ['/login', '/register', '/forgot-password', '/reset-password', '/ui-katalog'];

const { values: opts } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://localhost:5173' },
    api: { type: 'string', default: 'http://localhost:3001/api' },
    routes: { type: 'string', default: '/login,/dashboard' },
    role: { type: 'string', default: 'teacher' },
    out: { type: 'string', default: 'screenshots/run' },
    widths: { type: 'string', default: '320,375,768,1440' },
    themes: { type: 'string', default: 'light,dark' },
    'axe-widths': { type: 'string', default: '375,1440' },
    browser: { type: 'string', default: 'chromium' },
    // FE4: de or en; signed in through the user's setting, public pages through this browser's choice
    lang: { type: 'string', default: 'de' },
    full: { type: 'boolean', default: false },
    strict: { type: 'boolean', default: false },
  },
});

const widths = opts.widths.split(',').map(Number);
const themes = opts.themes.split(',');
const axeWidths = opts['axe-widths'].split(',').map(Number);
const engine = opts.browser === 'firefox' ? firefox : chromium;

function parseRoute(raw) {
  const [full, label] = raw.split('!');
  const [spec, ...steps] = full.split('|');
  const [role, path] = spec.includes(':/') ? spec.split(/:(?=\/)/) : [opts.role, spec];
  // FE6: "public:/path" opens any path without a login (e.g. a 404 route)
  const isPublic = role === 'public' || PUBLIC.includes(new URL(path, 'http://x').pathname);
  if (!isPublic && !USERS[role]) throw new Error(`unknown role "${role}" in ${spec}`);
  return { role: isPublic ? 'public' : role, path, steps, label };
}

// FE10: the clicks and entries after the load; each waits for its element
async function runSteps(page, steps) {
  for (const step of steps) {
    const [selector, ...text] = step.split(':=');
    const target = page.locator(selector).first();
    await target.waitFor({ state: 'visible', timeout: 10000 });
    // FE15: a select takes the value as its option, other fields are filled
    if (text.length && (await target.evaluate((el) => el.tagName)) === 'SELECT') await target.selectOption(text.join(':='));
    else if (text.length) await target.fill(text.join(':='));
    else await target.click();
    await page.waitForTimeout(300);
  }
}

// a short, stable name for unlabelled steps, so two such shots don't collide
const hash = (text) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
const slug = (role, path) => `${role}${path.replace(/[^a-zA-Z0-9]+/g, '-').replace(/-$/, '') || '-root'}`;

// #149: the session is the httpOnly refresh cookie; each page load takes its
// access token from it and rotates it (decision C4: keep the newest per role)
const COOKIE = 'effsync_rt';
const sessions = {};

/** Logs in through the form, as a user would, and returns the refresh cookie. */
async function login(browser, role, attempt = 1) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${opts.base}/login`);
  await page.locator('input[autocomplete="username"]').fill(USERS[role]);
  await page.locator('input[type="password"]').fill(PASSWORD);
  const answer = page.waitForResponse((res) => res.url().endsWith('/auth/login'));
  await page.locator('input[type="password"]').press('Enter');
  const response = await answer;
  // the login endpoint allows 3 requests a minute (T98): wait and try again
  if (response.status() === 429) {
    await context.close();
    if (attempt > 2) throw new Error(`login as ${USERS[role]} still throttled after ${attempt} attempts`);
    console.log(`screenshots: login throttled, waiting 60 s (${role})`);
    await new Promise((resolve) => setTimeout(resolve, 61000));
    return login(browser, role, attempt + 1);
  }
  if (!response.ok()) {
    await context.close();
    throw new Error(`login as ${USERS[role]} failed: HTTP ${response.status()}`);
  }
  if ((await response.json()).two_factor_required) {
    await context.close();
    throw new Error(`login as ${USERS[role]} asks for a 2FA code; use a seed user without 2FA`);
  }
  await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 15000 });
  const cookie = (await context.cookies()).find((c) => c.name === COOKIE);
  await context.close();
  if (!cookie) throw new Error(`login as ${USERS[role]} left no refresh cookie`);
  return cookie;
}

/** The role's newest refresh cookie; one login per role for the whole run. */
async function cookieOf(role) {
  sessions[role] ??= await login(browser, role);
  return sessions[role];
}

/** A browser state that holds only the role's session cookie. */
const stateOf = async (role) => ({ cookies: [await cookieOf(role)], origins: [] });

/** Keeps the cookie a page or request rotated, for the next one. */
async function keepCookie(role, cookies) {
  const rotated = cookies.find((c) => c.name === COOKIE);
  if (rotated) sessions[role] = rotated;
}

/**
 * An access token for API calls, through the refresh route like the app. A
 * cookie the server refuses (expired, or rotated by a page that failed) means
 * one new login.
 */
async function accessToken(role, retried = false) {
  // the cookie is accepted only from the frontend's origin (decision C2)
  const api = await request.newContext({ storageState: await stateOf(role), extraHTTPHeaders: { Origin: new URL(opts.base).origin } });
  try {
    const res = await api.post(`${opts.api}/auth/refresh`);
    if (res.status() === 401 && !retried) {
      delete sessions[role];
      return accessToken(role, true);
    }
    if (!res.ok()) throw new Error(`POST /auth/refresh as ${USERS[role]} failed: HTTP ${res.status()}`);
    await keepCookie(role, (await api.storageState()).cookies);
    return (await res.json()).token;
  } finally {
    await api.dispose();
  }
}

/**
 * Theme and language the real way: the user's settings on the server (T68, L2).
 * FE10: each role's settings before the run are kept and put back at the end,
 * so a run in English or dark leaves the seed users as they were (Cypress
 * expects them in German).
 */
const originalSettings = new Map();
async function setTheme(theme, role) {
  const api = await request.newContext({ extraHTTPHeaders: { Authorization: `Bearer ${await accessToken(role)}` } });
  try {
    if (role && !originalSettings.has(role)) {
      const before = await api.get(`${opts.api}/users/me/settings`);
      if (before.ok()) {
        // without a choice the language reads null, which the API can't set
        // back: then German, the app's default (L1)
        const { theme: t0, language } = await before.json();
        originalSettings.set(role, { theme: t0 ?? 'light', language: language ?? 'de' });
      }
    }
    const data = theme ? { theme, language: opts.lang } : originalSettings.get(role);
    const res = await api.patch(`${opts.api}/users/me/settings`, { data });
    if (!res.ok()) throw new Error(`PATCH /users/me/settings failed: ${res.status()}`);
  } finally {
    await api.dispose();
  }
}

/**
 * Without a user there is no setting: the page's own theme toggle (FE6), or
 * the theme switched directly where the page has none.
 */
async function applyPublicTheme(page, theme) {
  const toggle = page.locator('[data-test="theme-toggle"]');
  if (await toggle.count()) {
    // click only when the page shows the other theme (FE6 review)
    const shown = await page.evaluate(() => document.documentElement.dataset.theme || 'light');
    if (shown !== theme) await toggle.click();
    return;
  }
  await page.evaluate((dark) => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, theme === 'dark');
}

/** C5: the page is not wider than the viewport, and no element sticks out. */
function overflow(page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    // cut off counts as much as sticking out (decision R2); only a container
    // marked data-scroll-x (a deliberate horizontal scroller) excuses it
    const excused = (el) => Boolean(el.closest('[data-scroll-x]'));
    // invisible itself or through an ancestor (opacity 0, visibility hidden, display none)
    const hidden = (el) => (typeof el.checkVisibility === 'function'
      ? !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      : getComputedStyle(el).visibility === 'hidden');
    const describe = (el) => el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + (typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}` : '');
    const offenders = [...document.querySelectorAll('body *')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.right > width + 1 && !hidden(el) && !excused(el);
    });
    return { scrollWidth: document.documentElement.scrollWidth, clientWidth: width, offenders: offenders.slice(0, 10).map(describe), count: offenders.length };
  });
}

/** C7: the order of the first focus stops and whether each shows a focus style. */
async function focusWalk(page, steps = 40) {
  // FE10: without transitions, so a style measured in the Tab's own frame is
  // its end state (a fading border read as unchanged)
  await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
  const stops = [];
  for (let i = 0; i < steps; i += 1) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      // a focus style is anything that visibly changes on focus: a real outline,
      // a shadow, a border or a background (compared with the blurred element).
      // FE8: also the outline of ::before or ::after, where a stretched link
      // (a button covering its whole card) draws its focus ring
      const hasOutline = (s) => s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 && !/rgba\(.*,\s*0\)$|transparent/.test(s.outlineColor);
      const look = () => {
        const s = getComputedStyle(el);
        const pseudo = hasOutline(getComputedStyle(el, '::after')) || hasOutline(getComputedStyle(el, '::before'));
        return { outline: hasOutline(s), pseudo, shadow: s.boxShadow, border: s.borderColor, background: s.backgroundColor };
      };
      const focused = look();
      el.blur();
      const resting = look();
      el.focus({ focusVisible: true });
      const visibleFocus = focused.outline || (focused.pseudo && !resting.pseudo) || focused.shadow !== resting.shadow
        || focused.border !== resting.border || focused.background !== resting.background;
      const name = el.getAttribute('aria-label') || el.textContent?.trim().replace(/\s+/g, ' ').slice(0, 40) || el.getAttribute('placeholder') || '';
      return { element: el.tagName.toLowerCase(), name, visibleFocus };
    });
    if (!stop) break;
    if (stops.length && stops[0].element === stop.element && stops[0].name === stop.name) break;
    stops.push(stop);
  }
  return stops;
}

const browser = await engine.launch(process.env.SCREENSHOT_CHROMIUM && opts.browser !== 'firefox' ? { executablePath: process.env.SCREENSHOT_CHROMIUM } : {});
mkdirSync(opts.out, { recursive: true });
const results = [];
// the users' settings go back even when a step or a check fails (FE10 review)
try {
  for (const spec of opts.routes.split(',')) {
    const { role, path, steps, label } = parseRoute(spec);
    for (const theme of themes) {
      if (role !== 'public') await setTheme(theme, role);
      for (const width of widths) {
        const context = await browser.newContext({ viewport: { width, height: width < 600 ? 812 : 900 }, storageState: role === 'public' ? undefined : await stateOf(role) });
        // before login the language is this browser's last choice (FE4), kept
        // in the cookie effsync_lang (#149, decision C5)
        if (role === 'public') await context.addCookies([{ name: 'effsync_lang', value: opts.lang, url: opts.base }]);
        const page = await context.newPage();
        // the page rotates the cookie on load: keep the newest one even when a
        // step below fails, so the settings can still be put back (CK2 review)
        try {
          // the live socket keeps the network busy, so wait for the load and a
          // short quiet phase instead of networkidle
          await page.goto(`${opts.base}${path}`, { waitUntil: 'load' });
          await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
          if (role !== 'public' && new URL(page.url()).pathname.startsWith('/login')) {
            throw new Error(`${role} ${path}: the session cookie was refused, the page shows the login`);
          }
          if (role === 'public') await applyPublicTheme(page, theme);
          await runSteps(page, steps);
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(400);
          const file = `${slug(role, path)}${label ? `-${label}` : steps.length ? `-step${steps.length}-${hash(steps.join('|'))}` : ''}${opts.lang === 'de' ? '' : `-${opts.lang}`}-${theme}-${width}.png`;
          await page.screenshot({ path: join(opts.out, file), fullPage: opts.full });
          const result = { route: path, role, theme, width, file, overflow: await overflow(page), axe: null, focus: null };
          if (axeWidths.includes(width)) {
            const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
            result.axe = axe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
          }
          if (width === Math.max(...widths) && theme === themes[0]) result.focus = await focusWalk(page);
          results.push(result);
        } finally {
          if (role !== 'public') await keepCookie(role, await context.cookies());
          await context.close();
        }
      }
    }
  }
} finally {
  for (const role of originalSettings.keys()) {
    await setTheme(null, role);
  }
}
await browser.close();

const summary = {
  shots: results.length,
  overflowing: results.filter((r) => r.overflow.scrollWidth > r.overflow.clientWidth || r.overflow.count > 0).map((r) => r.file),
  axeViolations: results.reduce((n, r) => n + (r.axe ? r.axe.reduce((m, v) => m + v.nodes, 0) : 0), 0),
  axeRules: [...new Set(results.flatMap((r) => (r.axe ?? []).map((v) => v.id)))].sort(),
  focusWithoutStyle: results.flatMap((r) => (r.focus ?? []).filter((s) => !s.visibleFocus).map((s) => `${r.route}: ${s.element} "${s.name}"`)),
};
writeFileSync(join(opts.out, 'report.json'), JSON.stringify({ browser: opts.browser, base: opts.base, generatedAt: new Date().toISOString(), summary, results }, null, 2));
console.log(`screenshots: ${summary.shots} shots in ${opts.out}`);
console.log(`  overflow: ${summary.overflowing.length} shot(s)${summary.overflowing.length ? ': ' + summary.overflowing.join(', ') : ''}`);
console.log(`  axe: ${summary.axeViolations} violating node(s)${summary.axeRules.length ? ' (' + summary.axeRules.join(', ') + ')' : ''}`);
console.log(`  focus without a visible style: ${summary.focusWithoutStyle.length}`);
if (opts.strict && (summary.overflowing.length || summary.axeViolations || summary.focusWithoutStyle.length)) process.exit(1);
