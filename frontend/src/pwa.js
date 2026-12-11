// #170 (PWA_GOALS.md D3): the production build registers the service worker
// (public/sw.js) once the page has loaded, so it doesn't compete with the
// app's first requests, or at once if it has loaded already. The dev server
// doesn't, so hot reload stays as it is.
// updateViaCache 'none': the browser checks sw.js itself on every visit.
export function registerServiceWorker({ production = import.meta.env.PROD, nav = navigator, win = window } = {}) {
  if (!production || !('serviceWorker' in nav)) return false;
  const register = () =>
    nav.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch((error) => {
      console.error('Service Worker konnte nicht registriert werden:', error);
    });
  // the app may start after the load event (PW3: it did in Cypress)
  if (win.document?.readyState === 'complete') register();
  else win.addEventListener('load', register, { once: true });
  return true;
}
