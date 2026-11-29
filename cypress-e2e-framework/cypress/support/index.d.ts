/// <reference types="cypress" />

declare namespace Cypress {
  interface Chainable {
    /** cy.get('[data-test="<testId>"]') */
    getByTestId(testId: string, options?: Partial<Loggable & Timeoutable>): Chainable<JQuery<HTMLElement>>;
    /** The login password (SAUCE_PASSWORD secret or the demo password of the test data). */
    password(): Chainable<string>;
    /** Logs in through the login form, without session cache. */
    loginViaUi(username: string, password?: string): Chainable<void>;
    /** Logs in with cy.session() (cached) and opens the Products page. */
    loginAs(username: string): Chainable<void>;
  }
}
