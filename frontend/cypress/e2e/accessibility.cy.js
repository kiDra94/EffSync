// #147 follow-up (issue #47, AP 8.5): the WCAG check runs in CI too. Every
// route of the app (as in the FE17 screenshot run) against the seeded
// backend, in the light and the dark theme on a laptop and light on a phone;
// axe-core with the WCAG 2.0/2.1 A and AA rules must find nothing.
const ROUTES = {
  public: ['/login', '/register', '/forgot-password', '/reset-password?token=x', '/verify-email', '/gibt-es-nicht'],
  teacher: [
    '/dashboard', '/tasks', '/tasks?ansicht=liste', '/tasks/1', '/calendar', '/chat', '/documents', '/notes',
    '/templates', '/classes', '/classes/1', '/schedules', '/profile/2', '/settings', '/permissions',
  ],
  student: ['/dashboard', '/tasks', '/grades', '/profile/7'],
  admin: ['/admin/users', '/admin/audit-log', '/departments', '/subjects', '/rooms'],
};
const LOOKS = [
  { name: 'light', width: 1280, height: 800 },
  { name: 'dark', width: 1280, height: 800 },
  { name: 'light phone', width: 375, height: 812 },
];

// the page is there: its heading shows and nothing is still busy
const settle = () => {
  cy.get('h1', { timeout: 20000 }).should('be.visible');
  cy.get('[aria-busy="true"]').should('not.exist');
};

describe('Barrierefreiheit (WCAG 2.0/2.1 A und AA)', () => {
  for (const look of LOOKS) {
    const dark = look.name === 'dark';

    describe(look.name, () => {
      beforeEach(() => cy.viewport(look.width, look.height));

      for (const path of ROUTES.public) {
        it(`public ${path}`, () => {
          cy.visit(path);
          settle();
          // before login the theme is this page's alone: the tokens switch by data-theme
          if (dark) cy.document().then((doc) => Object.assign(doc.documentElement.dataset, { theme: 'dark', bsTheme: 'dark' }));
          cy.checkA11y(`${path} (${look.name})`);
        });
      }

      for (const role of ['teacher', 'student', 'admin']) {
        for (const path of ROUTES[role]) {
          it(`${role} ${path}`, () => {
            // one login per role for the whole run: the login route allows 3 a minute
            cy.loginAs(role);
            // the user's theme comes from the server; dark without changing the seed
            if (dark) {
              cy.intercept('GET', '**/api/users/me/settings', (req) => {
                // a fresh answer, not a 304 without a body, so the theme can be set in it
                delete req.headers['if-none-match'];
                req.headers['cache-control'] = 'no-cache';
                req.continue((res) => {
                  const body = typeof res.body === 'string' ? JSON.parse(res.body || '{}') : (res.body ?? {});
                  // never cached: with the server's ETag, the next test's request got
                  // a 304 and the browser reused this dark body (the light pass stayed dark)
                  delete res.headers.etag;
                  res.headers['cache-control'] = 'no-store';
                  res.send({ ...body, theme: 'dark' });
                });
              });
            }
            cy.visit(path);
            settle();
            // the theme has switched before axe measures (light after the dark pass too)
            cy.get('html').should('have.attr', 'data-theme', dark ? 'dark' : 'light');
            cy.checkA11y(`${role} ${path} (${look.name})`);
          });
        }
      }
    });
  }
});
