/// <reference types="cypress" />
import common from '../fixtures/common.json';

/**
 * Custom commands – available in every spec as cy.<name>().
 * Their TypeScript types are in support/index.d.ts.
 */

/**
 * saucedemo is a single-page app: the server answers deep links (/inventory.html, /cart.html, …)
 * with HTTP 404 and the app renders the page in the browser. cy.visit() would fail on the 404,
 * so the status code is ignored for every visit.
 */
type Visit = (url: string, options?: Partial<Cypress.VisitOptions>) => Cypress.Chainable<Cypress.AUTWindow>;
Cypress.Commands.overwrite('visit', ((originalVisit: Visit, url: string, options?: Partial<Cypress.VisitOptions>) =>
  originalVisit(url, { failOnStatusCode: false, ...options })) as unknown as Cypress.CommandFnWithOriginalFn<'visit'>);

/** saucedemo marks its elements with data-test="…" */
Cypress.Commands.add('getByTestId', (testId: string, options?: Partial<Cypress.Loggable & Cypress.Timeoutable>) =>
  cy.get(`[data-test="${testId}"]`, options),
);

/**
 * The password: the SAUCE_PASSWORD secret (cy.env – Cypress 16 keeps secrets out of the browser bundle),
 * or the public demo password of the test data.
 */
Cypress.Commands.add('password', () =>
  cy.env<{ SAUCE_PASSWORD?: string }>(['SAUCE_PASSWORD'], { log: false }).then(({ SAUCE_PASSWORD }) => SAUCE_PASSWORD || common.password),
);

/** Logs in through the login form (no session cache). */
Cypress.Commands.add('loginViaUi', (username: string, pass?: string) => {
  cy.visit(common.urls.login);
  cy.getByTestId('username').clear().type(username);
  if (pass !== undefined) {
    cy.getByTestId('password').clear().type(pass, { log: false });
  } else {
    cy.password().then((value) => cy.getByTestId('password').clear().type(value, { log: false }));
  }
  cy.getByTestId('login-button').click();
});

/**
 * Logs in with cy.session(): the first call logs in through the UI and caches the cookie +
 * localStorage, later calls (in any spec) only restore them. Ends on the Products page.
 * This is the Cypress counterpart of Playwright's storageState.
 */
Cypress.Commands.add('loginAs', (username: string) => {
  cy.session(
    username,
    () => {
      cy.loginViaUi(username);
      cy.location('pathname', { timeout: 15_000 }).should('eq', common.urls.inventory);
    },
    {
      cacheAcrossSpecs: true,
      validate: () => {
        cy.getCookie('session-username').should('have.property', 'value', username);
      },
    },
  );
  cy.visit(common.urls.inventory);
  cy.getByTestId('inventory-list', { timeout: 15_000 }).should('be.visible');
});
