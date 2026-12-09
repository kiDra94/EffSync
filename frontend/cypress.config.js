import { defineConfig } from 'cypress';

// #149 (decision C4): the newest refresh cookie per role for the whole run
const sessionCookies = new Map();

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    // FE2: a common laptop size instead of the 1000x660 default
    viewportWidth: 1280,
    viewportHeight: 800,
    // FE2: the API of the test backend; CYPRESS_apiUrl overrides it
    env: { apiUrl: 'http://localhost:3001/api' },
    supportFile: 'cypress/support/e2e.js',
    specPattern: 'cypress/e2e/**/*.cy.js',
    fixturesFolder: 'cypress/fixtures',
    screenshotsFolder: 'cypress/screenshots',
    videosFolder: 'cypress/videos',
    video: false,
    // #147 FE16: the specs run against a cold Vite dev server (FE2, Q15); the
    // first visit of a spec, or of a lazy page, took 7 to 18 s on a busy
    // machine, past the 4 s / 5 s defaults. Longer waits, same assertions.
    defaultCommandTimeout: 15000,
    requestTimeout: 20000,
    setupNodeEvents(on, config) {
      on('task', {
        saveSessionCookie({ role, value }) {
          sessionCookies.set(role, value);
          return null;
        },
        sessionCookie(role) {
          return sessionCookies.get(role) ?? null;
        },
      });
      return config;
    },
  },
});