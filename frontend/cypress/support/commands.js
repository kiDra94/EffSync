import { SEED_USERS as USERS, SEED_PASSWORD } from '../../scripts/seed-users.mjs';

// FE2: shared commands. Two ways to run a spec:
// - against the real backend on the seeded test database: cy.login(role)
// - fully stubbed: cy.visitAs(path, user). Every /api call a spec doesn't stub
//   fails with a network error, so a stray call never reaches a backend (a 401
//   from a real one would end the fake session).

const API = () => Cypress.env('apiUrl') || 'http://localhost:3001/api';

// #149: the refresh token lives in the httpOnly cookie effsync_rt; the app
// takes its access token from it on every page load (and rotates it)
const COOKIE = 'effsync_rt';
// the refresh route accepts the cookie only from the frontend (decision C2)
const FRONTEND_ORIGIN = () => new URL(Cypress.config('baseUrl')).origin;
const refreshWithCookie = (options = {}) =>
  cy.request({ method: 'POST', url: `${API()}/auth/refresh`, headers: { Origin: FRONTEND_ORIGIN() }, ...options });

// the role whose session the current test uses, so its newest cookie is kept
let currentRole = null;
const saveCookie = (role) =>
  cy.getCookie(COOKIE, { log: false }).then((cookie) => {
    if (cookie) cy.task('saveSessionCookie', { role, value: cookie.value }, { log: false });
  });

// The login allows 3 a minute (T49). When the specs of a run happen to sign
// in a fourth time within one minute, the login waits for the window the
// server names in Retry-After instead of failing the test (CI run of #169)
const requestLogin = (role, attempt = 0) =>
  cy.request({
    method: 'POST',
    url: `${API()}/auth/login`,
    body: { identifier: USERS[role], password: SEED_PASSWORD },
    failOnStatusCode: false,
  }).then((response) => {
    if (response.status === 429 && attempt < 2) {
      const seconds = Number(response.headers['retry-after']) || 60;
      cy.log(`cy.login(${role}): throttled, waiting ${seconds} s`);
      cy.wait((seconds + 1) * 1000, { log: false });
      return requestLogin(role, attempt + 1);
    }
    expect(response.status, `cy.login(${role}) status`).to.eq(201);
    return response;
  });

/** Logs in through the API; the browser keeps the refresh cookie the answer sets. */
Cypress.Commands.add('login', (role = 'teacher') => {
  requestLogin(role).then(({ body }) => {
    if (!body.token) {
      throw new Error(`cy.login(${role}): no token in the answer${body.two_factor_required ? ' (2FA is on for this user)' : ''}`);
    }
  });
  cy.getCookie(COOKIE).should('exist');
  saveCookie(role);
});

/**
 * One login per role for the whole run (#147 follow-up): the login route
 * allows 3 a minute. Every page load rotates the refresh cookie (#149,
 * decision C4), so a fixed cy.session would hold a used one; instead the
 * newest cookie of each role is kept (cy.task, after every test) and put
 * back. A cookie the server refuses means a new login.
 */
Cypress.Commands.add('loginAs', (role = 'teacher') => {
  currentRole = role;
  cy.task('sessionCookie', role, { log: false }).then((saved) => {
    if (!saved) {
      cy.login(role);
      return;
    }
    // host-only like the server's own Set-Cookie (no Domain), so a rotation
    // replaces it instead of adding a second cookie next to it
    cy.clearCookie(COOKIE, { log: false });
    cy.setCookie(COOKIE, saved, { domain: new URL(API()).hostname, hostOnly: true, path: '/api/auth', httpOnly: true, sameSite: 'strict', log: false });
    refreshWithCookie({ failOnStatusCode: false }).then(({ status }) => {
      if (status === 201) {
        saveCookie(role);
      } else {
        cy.clearCookie(COOKIE);
        cy.login(role);
      }
    });
  });
});

// the page may have rotated the cookie during the test: keep the newest one
beforeEach(() => { currentRole = null; });
afterEach(() => {
  if (currentRole) saveCookie(currentRole);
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
  // #149: the page load takes the access token from the (stubbed) refresh
  // cookie, then loads the user from /users/profile
  cy.intercept('POST', '**/api/auth/refresh', { statusCode: 201, body: { token: 'e2e-token' } }).as('refresh');
  cy.intercept('GET', '**/api/users/profile', { statusCode: 200, body: user }).as('usersProfile');
  cy.intercept('GET', '**/api/users/me/settings', { statusCode: 200, body: { theme: 'light' } });
  cy.visit(path, {
    onBeforeLoad: (win) => offlineWebSocket(win),
  });
});

/** Deletes a task a spec created on the real backend. */
Cypress.Commands.add('cleanUpTask', (taskId) => {
  if (!taskId) return;
  // #149: an access token from the session's cookie (which rotates with it)
  refreshWithCookie().then(({ body }) => {
    cy.request({
      method: 'DELETE',
      url: `${API()}/tasks/${taskId}`,
      headers: { Authorization: `Bearer ${body.token}` },
    });
  });
});

/** Deletes a comment a spec wrote on the real backend (#164). */
Cypress.Commands.add('cleanUpComment', (taskId, commentId) => {
  if (!commentId) return;
  refreshWithCookie().then(({ body }) => {
    cy.request({
      method: 'DELETE',
      url: `${API()}/tasks/${taskId}/comments/${commentId}`,
      headers: { Authorization: `Bearer ${body.token}` },
    });
  });
});

/**
 * #147 follow-up (issue #47): axe-core in the page with the same rules as the
 * screenshot script (WCAG 2.0/2.1 A and AA). Fails with every violation's
 * rule, impact and first elements, so the CI log says what to fix.
 */
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
// colours mid-transition (a theme switch, a hover) are no real contrast; the
// screenshot script turns transitions off before it measures, and so does this
const NO_MOTION = '*, *::before, *::after { transition: none !important; animation: none !important; }';
Cypress.Commands.add('checkA11y', (label) => {
  cy.document({ log: false }).then((doc) => {
    if (doc.getElementById('a11y-no-motion')) return;
    const style = doc.createElement('style');
    style.id = 'a11y-no-motion';
    style.textContent = NO_MOTION;
    doc.head.appendChild(style);
  });
  cy.readFile('node_modules/axe-core/axe.min.js', { log: false }).then((source) => {
    cy.window({ log: false })
      // one frame, so the styles without transitions have applied
      .then((win) => new Promise((resolve) => win.requestAnimationFrame(() => resolve(win))))
      .then((win) => {
        if (!win.axe) win.eval(source);
        return win.axe.run(win.document, { runOnly: { type: 'tag', values: AXE_TAGS } });
      })
      .then(({ violations }) => {
        const report = violations
          // with axe's own summary per element (for contrast: the colours and the ratio)
          .map((v) => `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.slice(0, 3)
            .map((n) => `${n.target.join(' ')}\n      ${(n.failureSummary ?? '').split('\n').join('\n      ')}`)
            .join('\n    ')}`)
          .join('\n');
        expect(violations, `axe on ${label}${report ? `:\n${report}` : ''}`).to.have.length(0);
      });
  });
});

// #149: the browser's storage holds nothing of the sign-in or the user.
// #176: Vue Router 5 keeps scroll positions in sessionStorage under
// vue-router:scroll ({ "<history index><path>": { left, top } }), without an
// option to turn it off; that key alone is allowed, and only with positions
const ROUTER_SCROLL_KEY = 'vue-router:scroll';
Cypress.Commands.add('expectNoAppStorage', () => {
  cy.window({ log: false }).then((win) => {
    expect(win.localStorage.length, 'localStorage entries').to.eq(0);
    const keys = Array.from({ length: win.sessionStorage.length }, (_, i) => win.sessionStorage.key(i));
    expect(keys.filter((key) => key !== ROUTER_SCROLL_KEY), 'sessionStorage entries besides the router\'s').to.deep.eq([]);
    const positions = JSON.parse(win.sessionStorage.getItem(ROUTER_SCROLL_KEY) ?? '{}');
    Object.entries(positions).forEach(([entry, position]) => {
      expect(Object.keys(position).sort(), `scroll position of ${entry}`).to.deep.eq(['left', 'top']);
      expect(position.left, `left of ${entry}`).to.be.a('number');
      expect(position.top, `top of ${entry}`).to.be.a('number');
    });
  });
});
