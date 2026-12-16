#!/usr/bin/env node
// Smoke test of the Docker setup (#173, DOCKER_GOALS.md DK3): talks to the
// running stack only through the frontend's nginx, as a browser behind the
// reverse proxy would.
//
//   SMOKE_USER=schuladmin SMOKE_PASSWORD=… node scripts/docker-smoke.mjs
//   node scripts/docker-smoke.mjs --again   # after down/up: the data is still there
//
// SMOKE_URL (default http://127.0.0.1:8080) is the published port; PUBLIC_URL
// the address in .env.prod. Every request says it came over HTTPS, as the
// outer proxy would (X-Forwarded-Proto), except the one that checks the redirect.
// Needs Node 22 or later (fetch, WebSocket); CI runs it on Node 24.

const BASE = (process.env.SMOKE_URL ?? 'http://127.0.0.1:8080').replace(/\/$/, '');
const PUBLIC_URL = (process.env.PUBLIC_URL ?? '').replace(/\/$/, '');
const USER = process.env.SMOKE_USER;
const PASSWORD = process.env.SMOKE_PASSWORD;
const AGAIN = process.argv.includes('--again');
const FILE_NAME = 'docker-smoke.txt';
const FILE_TEXT = 'EffSync Docker smoke test\n';
const TASK_TITLE = 'Docker smoke test';
const HTTPS = { 'X-Forwarded-Proto': 'https' };

if (!USER || !PASSWORD) {
  console.error('Set SMOKE_USER and SMOKE_PASSWORD (the initial Superuser).');
  process.exit(2);
}

let failed = 0;
async function check(name, run) {
  try {
    const detail = await run();
    console.log(`ok   ${name}${detail ? ` (${detail})` : ''}`);
  } catch (error) {
    failed += 1;
    console.log(`FAIL ${name}: ${error instanceof Error ? error.message : error}`);
  }
}

function expect(condition, message) {
  if (!condition) throw new Error(message);
}

const call = (path, init = {}) =>
  fetch(`${BASE}${path}`, { ...init, redirect: 'manual', headers: { ...HTTPS, ...init.headers } });

async function waitForHealth(seconds = 120) {
  const end = Date.now() + seconds * 1000;
  for (;;) {
    try {
      const res = await call('/api/health');
      if (res.ok) return;
    } catch {
      // nginx not up yet
    }
    if (Date.now() > end) throw new Error(`no healthy backend behind ${BASE} after ${seconds} s`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
}

// Socket.IO 4 over a plain WebSocket: the open packet, then the connect
// packet with the token. The gateway disconnects ("41") a client whose token
// it refuses, right after the connect, so that must not come.
function socketConnects(token) {
  const url = `${BASE.replace(/^http/, 'ws')}/socket.io/?EIO=4&transport=websocket`;
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    let connected = false;
    const fail = (message) => {
      clearTimeout(timer);
      ws.close();
      reject(new Error(message));
    };
    const timer = setTimeout(() => (connected ? done() : fail('no connect within 10 s')), 10000);
    const done = () => {
      clearTimeout(timer);
      ws.close();
      resolve('authenticated over WebSocket');
    };
    ws.onerror = () => fail('WebSocket error');
    ws.onmessage = ({ data }) => {
      const packet = String(data);
      if (packet.startsWith('0{')) ws.send(`40${JSON.stringify({ token })}`);
      else if (packet === '2') ws.send('3'); // ping → pong
      else if (packet.startsWith('40{')) {
        connected = true;
        setTimeout(() => done(), 1500);
      } else if (packet.startsWith('41') || packet.startsWith('44')) fail(`refused: ${packet}`);
    };
  });
}

await check('the backend is healthy through nginx', async () => {
  await waitForHealth();
  const body = await (await call('/api/health')).json();
  expect(body.status === 'ok', JSON.stringify(body));
});

await check('the app and its routes are the SPA', async () => {
  for (const path of ['/', '/tasks', '/login']) {
    const res = await call(path);
    const html = await res.text();
    expect(res.status === 200 && html.includes('id="app"'), `${path}: ${res.status}`);
  }
  const sw = await call('/sw.js');
  expect(sw.status === 200, `/sw.js: ${sw.status}`);
});

// #174 SR4 (L10): every page of the app carries the security headers, also
// where a location sets its own (nginx drops the server's add_header there)
await check('the app sends its security headers', async () => {
  for (const path of ['/', '/tasks', '/index.html', '/sw.js', '/manifest.webmanifest']) {
    const res = await call(path);
    const csp = res.headers.get('content-security-policy') ?? '';
    expect(/script-src 'self'(;|$)/.test(csp) && csp.includes("frame-ancestors 'none'") && csp.includes("object-src 'none'"),
      `${path}: CSP "${csp}"`);
    expect(res.headers.get('x-content-type-options') === 'nosniff', `${path}: no nosniff`);
    expect(res.headers.get('x-frame-options') === 'DENY', `${path}: no X-Frame-Options`);
    expect(Boolean(res.headers.get('referrer-policy')), `${path}: no Referrer-Policy`);
  }
  const html = await (await call('/')).text();
  const asset = html.match(/\/assets\/[^"]+\.js/)?.[0];
  expect(asset, 'no script in index.html');
  const res = await call(asset);
  expect(res.headers.get('x-content-type-options') === 'nosniff', `${asset}: no nosniff`);
  // the API keeps the backend's headers alone, not a second copy from nginx
  const api = await call('/api/health');
  expect(!(api.headers.get('x-frame-options') ?? '').includes(','), 'two X-Frame-Options on /api');
  expect(!(api.headers.get('content-security-policy') ?? '').includes(','), 'two CSPs on /api');
});

// #49, #50 (DOCS_GOALS.md H2, H3, H7): the manuals' container behind nginx,
// with its own CSP, the help API, and no operations manual in production
await check('the manuals and the help API answer through nginx', async () => {
  const start = await call('/help/');
  const csp = start.headers.get('content-security-policy') ?? '';
  expect(start.status === 200 && (await start.text()).includes('EffSync'), `/help/: ${start.status}`);
  expect(/script-src 'self' 'sha256-/.test(csp) && csp.includes("frame-ancestors 'none'") && !csp.includes(','),
    `/help/: CSP "${csp}"`);
  const bare = await call('/help');
  expect(bare.status === 301 && bare.headers.get('location') === '/help/', `/help: ${bare.status} ${bare.headers.get('location')}`);
  const api = await call('/help/api/v1/pages.json');
  expect(api.status === 200 && api.headers.get('access-control-allow-origin') === '*', `pages.json: ${api.status}`);
  const { version, pages } = await api.json();
  expect(version === 1 && pages.length > 0, `pages.json: version ${version}, ${pages.length} pages`);
  for (const page of pages) {
    const res = await call(page.url);
    expect(res.status === 200, `${page.url}: ${res.status}`);
  }
  const operations = await call('/help/en/operations/');
  expect(operations.status === 404, `the operations manual is served: ${operations.status}`);
  return `${pages.length} pages`;
});

await check('plain HTTP is redirected to PUBLIC_URL', async () => {
  const res = await fetch(`${BASE}/api/tasks`, { redirect: 'manual' });
  expect(res.status === 308, `status ${res.status}`);
  const location = res.headers.get('location') ?? '';
  expect(!PUBLIC_URL || location === `${PUBLIC_URL}/api/tasks`, `location ${location}`);
  return location;
});

let token = '';
await check('the Superuser signs in', async () => {
  const res = await call('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: USER, password: PASSWORD }),
  });
  const body = await res.json();
  expect(res.status === 201 && body.token, `status ${res.status}: ${JSON.stringify(body)}`);
  token = body.token;
  const cookie = res.headers.get('set-cookie') ?? '';
  expect(/effsync_rt=.*Secure/i.test(cookie), 'the refresh cookie is not Secure');
});

const auth = () => ({ Authorization: `Bearer ${token}` });

await check('the live connection (Socket.IO) authenticates', () => socketConnects(token));

if (!AGAIN) {
  await check('a task is created', async () => {
    const res = await call('/api/tasks', {
      method: 'POST',
      headers: { ...auth(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: TASK_TITLE, deadline: new Date(Date.now() + 7 * 864e5).toISOString() }),
    });
    expect(res.status === 201, `status ${res.status}: ${await res.text()}`);
  });

  await check('a file is uploaded', async () => {
    const form = new FormData();
    form.append('file', new Blob([FILE_TEXT], { type: 'text/plain' }), FILE_NAME);
    const res = await call('/api/documents/upload', { method: 'POST', headers: auth(), body: form });
    expect(res.status === 201, `status ${res.status}: ${await res.text()}`);
  });
}

await check(AGAIN ? 'the task is still there' : 'the task is listed', async () => {
  const res = await call('/api/tasks', { headers: auth() });
  const body = await res.json();
  const tasks = Array.isArray(body) ? body : (body.data ?? body.tasks ?? []);
  expect(tasks.some((task) => task.title === TASK_TITLE), `no task "${TASK_TITLE}"`);
});

await check(AGAIN ? 'the file is still there and downloads' : 'the file downloads', async () => {
  const list = await (await call('/api/documents', { headers: auth() })).json();
  const docs = Array.isArray(list) ? list : (list.data ?? []);
  const doc = docs.find((d) => (d.original_name ?? d.name ?? d.filename ?? '').includes('docker-smoke'));
  expect(doc, `no document "${FILE_NAME}" among ${docs.length}`);
  const id = doc.document_id ?? doc.id;
  const res = await call(`/api/documents/${id}/download`, { headers: auth() });
  const text = await res.text();
  expect(res.status === 200 && text === FILE_TEXT, `status ${res.status}, ${text.length} bytes`);
  // #174 SR4: text comes as plain text, sandboxed
  expect(res.headers.get('content-type') === 'text/plain; charset=utf-8', `type ${res.headers.get('content-type')}`);
  expect(res.headers.get('content-security-policy') === 'sandbox', 'no sandbox on the download');
});

console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
