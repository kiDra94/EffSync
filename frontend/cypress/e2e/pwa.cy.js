// #170 (PWA_GOALS.md PW3): what makes EffSync installable is served, and the
// production build (the preview CI tests) registers the service worker
describe('Als App installierbar (#170)', () => {
  it('liefert das Manifest, die Icons und den Service Worker aus', () => {
    cy.request('/manifest.webmanifest').then(({ status, body }) => {
      expect(status).to.eq(200);
      const manifest = typeof body === 'string' ? JSON.parse(body) : body;
      expect(manifest).to.include({ name: 'EffSync', display: 'standalone', start_url: '/' });
      manifest.icons.forEach((icon) =>
        cy.request(icon.src).its('headers.content-type').should('contain', 'image/png'));
    });
    cy.request('/sw.js').its('headers.content-type').should('contain', 'javascript');
    cy.request('/offline.html').its('body').should('contain', 'Keine Verbindung');
  });

  it('registriert den Service Worker im Production-Build', () => {
    cy.isolateFromBackend();
    cy.visit('/login');
    cy.get('link[rel="manifest"]').should('have.attr', 'href', '/manifest.webmanifest');
    // the dev server (test:e2e:dev) serves /src/main.js and registers nothing
    cy.document().then((doc) => {
      if (!doc.querySelector('script[type="module"][src^="/assets/"]')) return;
      cy.window()
        .then({ timeout: 15000 }, (win) => win.navigator.serviceWorker.ready)
        .its('active.scriptURL')
        .should('match', /\/sw\.js$/);
    });
  });
});
