import { BaseSupport } from './common/base.support';
import { type Customer, type Product } from './common/data';
import { cartSupport } from './cart.support';

type Element = Cypress.Chainable<JQuery<HTMLElement>>;

/** Methods of e2e/4.1-checkout-information.cy.ts – the "Checkout: Your Information" page. */
export class CheckoutInformationSupport extends BaseSupport {
  firstNameInput = (): Element => cy.getByTestId('firstName');
  lastNameInput = (): Element => cy.getByTestId('lastName');
  postalCodeInput = (): Element => cy.getByTestId('postalCode');
  cancelButton = (): Element => cy.getByTestId('cancel');
  continueButton = (): Element => cy.getByTestId('continue');
  errorMessage = (): Element => cy.getByTestId('error');
  errorCloseButton = (): Element => cy.getByTestId('error-button');
  /** The red "x" icons of the fields with an error. */
  errorIcons = (): Element => cy.get('.error_icon');

  /** Precondition: the products are in the cart and the Information page is displayed. */
  openWith(...products: Product[]): void {
    cartSupport.startCheckoutWith(...products);
  }

  /** Fills the given fields. `delay: 0` types fast; long texts are typed in one go. */
  fillCustomer(customer: Partial<Customer>): void {
    const fill = (input: Element, value: string | undefined): void => {
      if (value === undefined) return;
      input.clear();
      if (value) input.type(value, { delay: 0 });
    };
    fill(this.firstNameInput(), customer.firstName);
    fill(this.lastNameInput(), customer.lastName);
    fill(this.postalCodeInput(), customer.postalCode);
  }

  continue(): void {
    this.continueButton().click();
  }

  cancel(): void {
    this.cancelButton().click();
  }

  submitCustomer(customer: Partial<Customer>): void {
    this.fillCustomer(customer);
    this.continue();
  }
}

export const checkoutInformationSupport = new CheckoutInformationSupport();
