import { BaseSupport } from './common/base.support';

/** Methods of e2e/5-logout.cy.ts – the side menu, Reset App State and Logout. */
export class LogoutSupport extends BaseSupport {
  /** The texts of the 5 main menu items: data-test="…-sidebar-link" */
  menuItemTexts(): Cypress.Chainable<string[]> {
    return cy
      .get('[data-test$="-sidebar-link"]')
      .then(($items) => [...$items].map((item) => item.innerText.trim()));
  }

  goBack(): void {
    cy.go('back');
  }
}

export const logoutSupport = new LogoutSupport();
