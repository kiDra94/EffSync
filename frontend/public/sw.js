// #170 (PWA_GOALS.md D2): EffSync's service worker. It makes the app
// installable and keeps one thing: the offline page. A page load that fails
// for lack of a connection gets that page instead of the browser's error.
// Nothing else is cached or answered here: an old app against a new backend,
// or a stored API answer, would be worse than no answer.
// Change the offline page? Raise the version, so the new one is stored.
const CACHE = 'effsync-offline-v1';
const OFFLINE_PAGE = '/offline.html';
// page loads the server answers itself: the Google sign-in, downloads
const SERVER_PATHS = ['/api/', '/socket.io/'];

// review PW2: the browser may clear the cache while the worker stays; then a
// short page of its own still says what is wrong
const fallback = () =>
  new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>EffSync</title>' +
      '<h1>Keine Verbindung</h1><p>EffSync braucht eine Internetverbindung.</p><p lang="en">No connection.</p><a href="">Erneut versuchen</a>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([OFFLINE_PAGE])));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('effsync-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.mode !== 'navigate') return;
  const { pathname } = new URL(request.url);
  if (SERVER_PATHS.some((path) => pathname.startsWith(path))) return;
  event.respondWith(fetch(request).catch(async () => (await caches.match(OFFLINE_PAGE)) ?? fallback()));
});
