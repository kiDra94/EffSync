import { defineConfig } from 'cypress';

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
    setupNodeEvents(on, config) {
      // implement node event listeners here
      return config;
    },
  },
});