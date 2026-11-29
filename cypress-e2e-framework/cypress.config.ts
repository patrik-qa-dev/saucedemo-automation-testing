import { defineConfig } from 'cypress';
import mochawesome from 'cypress-mochawesome-reporter/plugin';
import imageDiff from 'cypress-image-diff-js/plugin';
import { combineEventHandlers } from './cypress/plugins/combine-events';
import { registerTasks } from './cypress/plugins/tasks';

/**
 * Cypress configuration for the saucedemo.com E2E suite.
 * Docs: https://docs.cypress.io/app/references/configuration
 */
export default defineConfig({
  // Mochawesome HTML report: cypress/reports/html/index.html
  reporter: 'cypress-mochawesome-reporter',
  reporterOptions: {
    reportDir: 'cypress/reports/html',
    reportPageTitle: 'Sauce Demo – Cypress E2E report',
    charts: true,
    embeddedScreenshots: true,
    inlineAssets: true,
    saveAllAttempts: false,
  },

  // One fixed viewport, so the screenshots are comparable.
  viewportWidth: 1280,
  viewportHeight: 720,
  // Long waits (performance_glitch_user) set their own timeout, so the known bug tests fail fast.
  defaultCommandTimeout: 6_000,
  retries: { runMode: 1, openMode: 0 },
  video: false,
  screenshotOnRunFailure: true,
  downloadsFolder: 'cypress/downloads',
  trashAssetsBeforeRuns: true,

  // Secret values – read in the tests with cy.env(['SAUCE_PASSWORD']) (Cypress 16+).
  // From the environment / GitHub secret; the public demo password is the default in cypress/fixtures/common.json.
  env: {
    SAUCE_PASSWORD: process.env.SAUCE_PASSWORD ?? '',
    // cypress-image-diff-js: COPY the screenshots (not move), so Mochawesome can still embed them.
    preserveOriginalScreenshot: true,
  },
  // Public values – read with Cypress.expose('…').
  // `npm run test:visual:update` sets updateBaseline=true → 8 Visual › Case 1 rewrites the baseline.
  expose: {
    updateBaseline: false,
  },

  e2e: {
    baseUrl: process.env.BASE_URL || 'https://www.saucedemo.com',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    setupNodeEvents(cypressOn, config) {
      // Both plugins listen to the same events (after:run, …) – Cypress would keep only the last
      // handler, so the handlers are collected and run one after the other.
      const on = combineEventHandlers(cypressOn);
      mochawesome(on);
      const updatedConfig = imageDiff(on, config);
      registerTasks(on, config);
      on.flush();
      return updatedConfig;
    },
  },
});
