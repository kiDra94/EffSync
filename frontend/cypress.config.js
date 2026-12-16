import { defineConfig } from 'cypress';

// #149 (decision C4): the newest refresh cookie per role for the whole run
const sessionCookies = new Map();

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    // FE2: a common laptop size instead of the 1000x660 default
    viewportWidth: 1280,
    viewportHeight: 800,
    // FE2: the API of the test backend; CYPRESS_apiUrl overrides it.
    // #176: Cypress 16 hands public values to the specs through `expose`
    // (Cypress.expose); CYPRESS_* variables only fill the private `env`
    expose: { apiUrl: process.env.CYPRESS_apiUrl || 'http://localhost:3001/api' },
    supportFile: 'cypress/support/e2e.js',
    specPattern: 'cypress/e2e/**/*.cy.js',
    fixturesFolder: 'cypress/fixtures',
    screenshotsFolder: 'cypress/screenshots',
    videosFolder: 'cypress/videos',
    video: false,
    // #158 (G11): CI tests a preview build, where a page loads in well under a
    // second, so the timeouts are Cypress's own defaults again. Against the cold
    // dev server the first visit of a spec took 7 to 18 s (#147 FE16), so
    // `npm run test:e2e:dev` and `test:e2e:open` raise them to 15 s and 20 s.
    defaultCommandTimeout: 4000,
    requestTimeout: 5000,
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