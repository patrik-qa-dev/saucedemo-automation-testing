import { BaseSupport } from './common/base.support';

/** Methods of e2e/2.2-product-sorting.cy.ts – the sort dropdown of the Products page. */
export class ProductSortingSupport extends BaseSupport {
  sortOptionLabels(): Cypress.Chainable<string[]> {
    return this.sortDropdown()
      .find('option')
      .then(($options) => [...$options].map((option) => option.innerText.trim()));
  }

  firstProductName = (): Cypress.Chainable<JQuery<HTMLElement>> => this.productNames().first();
  lastProductName = (): Cypress.Chainable<JQuery<HTMLElement>> => this.productNames().last();
  firstProductPrice = (): Cypress.Chainable<JQuery<HTMLElement>> => this.productPrices().first();
  lastProductPrice = (): Cypress.Chainable<JQuery<HTMLElement>> => this.productPrices().last();

  /**
   * Selects a sort option and returns the texts of the alerts it opened (error_user gets one).
   * Cypress accepts window.alert() automatically, we only listen to it.
   */
  selectSortAndCollectAlerts(option: string): Cypress.Chainable<string[]> {
    const alerts: string[] = [];
    const listener = (text: string): void => {
      alerts.push(text);
    };
    cy.on('window:alert', listener);
    this.selectSort(option);
    // The alert is opened by the change event – give it a moment to appear.
    cy.wait(300);
    return cy.then(() => {
      cy.removeListener('window:alert', listener);
      return alerts;
    });
  }
}

export const productSortingSupport = new ProductSortingSupport();
