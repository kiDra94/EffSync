// decision Q9 (M9), #149: the Google callback sets the httpOnly refresh cookie
// and redirects without tokens; the page takes the session from the cookie
// (POST /auth/refresh, stubbed here) and loads the user from /users/profile
describe('OAuth Callback E2E', () => {
  const user = {
    userId: 20,
    id: 20,
    username: 'oauth.user@gmail.com',
    email: 'oauth.user@gmail.com',
    role: 'student',
    firstname: 'OAuth',
    lastname: 'User',
  };

  beforeEach(() => {
    // FE2: no backend; a stray call to a real one would answer 401 and end the session
    cy.isolateFromBackend();
    cy.intercept('GET', '**/api/users/profile', { statusCode: 200, body: user }).as('usersProfile');
    cy.intercept('GET', '**/api/users/me/settings', { statusCode: 200, body: { theme: 'light' } });

    cy.intercept('GET', '**/api/metrics/status-distribution', {
      statusCode: 200,
      body: { labels: ['Offen', 'In Bearbeitung', 'In Review', 'Abgeschlossen', 'In Wartestellung'], data: [0, 0, 0, 0, 0], total: 0 },
    }).as('metricsStatus');

    cy.intercept('GET', '**/api/metrics/task-progress', {
      statusCode: 200,
      body: {
        totalTasks: 0,
        completedTasks: 0,
        completionRate: 0,
        averageProgress: 0,
        overtasks: 0,
        percentageOverdue: 0,
      },
    }).as('metricsProgress');

    cy.intercept('GET', '**/api/metrics/tasks-by-status', {
      statusCode: 200,
      body: {
        TODO: [],
        IN_PROGRESS: [],
        IN_REVIEW: [],
        COMPLETED: [],
        ON_HOLD: [],
      },
    }).as('metricsTasksByStatus');
  });

  it('verarbeitet OAuth Callback und leitet auf Dashboard weiter', () => {
    // no real socket either (cy.intercept can't stop WebSockets)
    cy.on('window:before:load', (win) => { win.WebSocket = class extends win.EventTarget { send() {} close() {} }; });
    cy.intercept('POST', '**/api/auth/refresh', { statusCode: 201, body: { token: 'cookie.access' } }).as('refresh');
    // an old-style token in the fragment is never used, only removed
    cy.visit('/auth-callback#token=test.oauth.jwt');

    cy.wait('@refresh');
    cy.wait('@usersProfile').its('request.headers.authorization').should('eq', 'Bearer cookie.access');
    cy.url({ timeout: 10000 }).should('include', '/dashboard');
    cy.url().should('not.contain', 'test.oauth.jwt');

    // nothing of the session is stored in the browser
    cy.window().then((win) => {
      expect(win.localStorage.getItem('authToken')).to.eq(null);
      expect(win.localStorage.getItem('userId')).to.eq(null);
      expect(win.sessionStorage.length).to.eq(0);
    });

    // #147 FE7: the dashboard greets the user by first name
    cy.get('h1').should('be.visible').and('contain', 'OAuth');
  });

  it('leitet ohne Sitzungs-Cookie auf Login um', () => {
    cy.intercept('POST', '**/api/auth/refresh', { statusCode: 401, body: {} });
    cy.visit('/auth-callback');
    cy.url({ timeout: 10000 }).should('include', '/login');
    // the login page shows the failure and drops ?error=google from the address
    cy.get('[role="alert"]').should('contain', 'Google');
  });
});
