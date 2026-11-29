import { BaseSupport } from './common/base.support';
import { URLS, type Customer, type Product } from './common/data';
import { checkoutInformationSupport } from './checkout-information.support';

type Element = Cypress.Chainable<JQuery<HTMLElement>>;

/** Methods of e2e/4.2-checkout-overview.cy.ts – the "Checkout: Overview" and "Checkout: Complete!" pages. */
export class CheckoutOverviewSupport extends BaseSupport {
  items = (): Element => cy.getByTestId('inventory-item');
  item = (product: Product): Element => cy.contains('[data-test="inventory-item"]', product.name);
  paymentInformation = (): Element => cy.getByTestId('payment-info-value');
  shippingInformation = (): Element => cy.getByTestId('shipping-info-value');
  itemTotal = (): Element => cy.getByTestId('subtotal-label');
  tax = (): Element => cy.getByTestId('tax-label');
  total = (): Element => cy.getByTestId('total-label');
  cancelButton = (): Element => cy.getByTestId('cancel');
  finishButton = (): Element => cy.getByTestId('finish');

  // Checkout: Complete!
  completeHeader = (): Element => cy.getByTestId('complete-header');
  backHomeButton = (): Element => cy.getByTestId('back-to-products');
  generatePdfButton = (): Element => cy.getByTestId('generate-pdf-order');

  /** Precondition: the products are in the cart, the customer data is submitted, the Overview is displayed. */
  openWith(customer: Customer, ...products: Product[]): void {
    checkoutInformationSupport.openWith(...products);
    checkoutInformationSupport.submitCustomer(customer);
  }

  /** Opens checkout-step-two.html directly by URL (without customer data). */
  openDirectly(): void {
    cy.visit(URLS.checkoutStepTwo);
  }

  finish(): void {
    this.finishButton().click();
  }

  /**
   * Clicks on "Finish" and waits (max. 3 s) until the result is visible – the Complete page or an error.
   * Needed before a NEGATIVE assertion ("should not exist"): right after the click the next page is
   * not rendered yet, so the negative assertion would pass too early.
   */
  finishAndWaitForResult(): void {
    this.finish();
    // Checks the page every 100 ms, at most 30 times. Unlike cy.get() it does not fail when nothing appears.
    const waitForResult = (triesLeft: number): void => {
      cy.get('body', { log: false }).then(($body) => {
        const shown = $body.find('[data-test="complete-header"], [data-test="error"]').length > 0;
        if (!shown && triesLeft > 0) {
          cy.wait(100, { log: false });
          waitForResult(triesLeft - 1);
        }
      });
    };
    waitForResult(30);
  }

  cancel(): void {
    this.cancelButton().click();
  }

  backHome(): void {
    this.backHomeButton().click();
  }

  /** Places a complete order: cart → information → overview → finish. */
  placeOrder(customer: Customer, ...products: Product[]): void {
    this.openWith(customer, ...products);
    this.finish();
  }
}

export const checkoutOverviewSupport = new CheckoutOverviewSupport();
