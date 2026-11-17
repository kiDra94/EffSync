import { SEED_USERS as USERS, SEED_PASSWORD } from '../../scripts/seed-users.mjs';

// FE2: shared commands. Two ways to run a spec:
// - against the real backend on the seeded test database: cy.login(role)
// - fully stubbed: cy.visitAs(path, user). Every /api call a spec doesn't stub
//   fails with a network error, so a stray call never reaches a backend (a 401
//   from a real one would end the fake session).

const API = () => Cypress.env('apiUrl') || 'http://localhost:3001/api';

/** Logs in through the API and stores the session the way authStore does. */
Cypress.Commands.add('login', (role = 'teacher') => {
  cy.request('POST', `${API()}/auth/login`, { identifier: USERS[role], password: SEED_PASSWORD }).then(({ body }) => {
    if (!body.token) {
      throw new Error(`cy.login(${role}): no token in the answer${body.two_factor_required ? ' (2FA is on for this user)' : ''}`);
    }
    const user = body.user || body;
    window.localStorage.setItem('authToken', body.token);
    if (body.refreshToken) window.localStorage.setItem('refreshToken', body.refreshToken);
    window.localStorage.setItem('userId', String(user.user_id ?? user.id));
    window.localStorage.setItem('userRole', String(user.role || '').toLowerCase());
    Cypress.env('authToken', body.token);
  });
});

/** Fails every /api call unless a later intercept answers it. */
Cypress.Commands.add('isolateFromBackend', () => {
  // only URLs whose path starts with /api/: Vite serves the app's own modules
  // under /src/api/, which must still load
  cy.intercept({ url: /^https?:\/\/[^/]+\/api\// }, { forceNetworkError: true });
});

/**
 * cy.intercept can't stop WebSockets, and the app's sockets use only that
 * transport: this one stays "connecting" forever and never reaches a server.
 */
function offlineWebSocket(win) {
  win.WebSocket = class OfflineWebSocket extends win.EventTarget {
    static CONNECTING = 0;
    static OPEN = 1;
    static CLOSING = 2;
    static CLOSED = 3;
    constructor(url) {
      super();
      this.url = url;
      this.readyState = 0;
    }
    send() {}
    close() {
      this.readyState = 3;
    }
  };
}

/**
 * Opens a page with a stubbed, signed-in user. Call cy.isolateFromBackend()
 * first in the spec's beforeEach: Cypress tries the newest intercept first, so
 * the catch-all must be older than every stub.
 */
Cypress.Commands.add('visitAs', (path, user) => {
  // after a reload the app loads the user from /users/profile, after a
  // Google sign-in from /auth/profile
  cy.intercept('GET', '**/api/auth/profile', { statusCode: 200, body: user }).as('authProfile');
  cy.intercept('GET', '**/api/users/profile', { statusCode: 200, body: user }).as('usersProfile');
  cy.intercept('GET', '**/api/users/me/settings', { statusCode: 200, body: { theme: 'light' } });
  cy.visit(path, {
    onBeforeLoad: (win) => {
      offlineWebSocket(win);
      win.localStorage.setItem('authToken', 'e2e-token');
      win.localStorage.setItem('userId', String(user.user_id));
      win.localStorage.setItem('userRole', user.role);
    },
  });
});

/** Deletes a task a spec created on the real backend. */
Cypress.Commands.add('cleanUpTask', (taskId) => {
  if (!taskId) return;
  cy.request({
    method: 'DELETE',
    url: `${API()}/tasks/${taskId}`,
    headers: { Authorization: `Bearer ${Cypress.env('authToken')}` },
  });
});
