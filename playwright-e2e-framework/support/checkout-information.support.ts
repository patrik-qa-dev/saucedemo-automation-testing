import { type Locator, type Page } from '@playwright/test';
import { type Customer, type Product } from '@data/common.data';
import { BaseSupport } from './common/base.support';
import { CartSupport } from './cart.support';

/** Methods of tests/4.1-checkout-information.spec.ts – the "Checkout: Your Information" page. */
export class CheckoutInformationSupport extends BaseSupport {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly cancelButton: Locator;
  readonly continueButton: Locator;
  readonly errorMessage: Locator;
  readonly errorCloseButton: Locator;
  /** The red "x" icons of the fields with an error. */
  readonly errorIcons: Locator;

  /** Composition: the cart methods are reused to reach this page. */
  private readonly cart: CartSupport;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.cancelButton = page.getByTestId('cancel');
    this.continueButton = page.getByTestId('continue');
    this.errorMessage = page.getByTestId('error');
    this.errorCloseButton = page.getByTestId('error-button');
    this.errorIcons = page.locator('.error_icon');
    this.cart = new CartSupport(page);
  }

  /** Precondition: the products are in the cart and the Information page is displayed. */
  async openWith(...products: Product[]): Promise<void> {
    await this.cart.startCheckoutWith(...products);
  }

  async fillCustomer(customer: Partial<Customer>): Promise<void> {
    if (customer.firstName !== undefined) await this.firstNameInput.fill(customer.firstName);
    if (customer.lastName !== undefined) await this.lastNameInput.fill(customer.lastName);
    if (customer.postalCode !== undefined) await this.postalCodeInput.fill(customer.postalCode);
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }

  async submitCustomer(customer: Partial<Customer>): Promise<void> {
    await this.fillCustomer(customer);
    await this.continue();
  }
}
