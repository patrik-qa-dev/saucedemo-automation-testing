import { type Locator, type Page } from '@playwright/test';
import { URLS, type Customer, type Product } from '@data/common.data';
import { BaseSupport } from './common/base.support';
import { CheckoutInformationSupport } from './checkout-information.support';

/** Methods of tests/4.2-checkout-overview.spec.ts – the "Checkout: Overview" and "Checkout: Complete!" pages. */
export class CheckoutOverviewSupport extends BaseSupport {
  readonly items: Locator;
  readonly paymentInformation: Locator;
  readonly shippingInformation: Locator;
  readonly itemTotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly cancelButton: Locator;
  readonly finishButton: Locator;

  // Checkout: Complete!
  readonly completeHeader: Locator;
  readonly completeText: Locator;
  readonly backHomeButton: Locator;
  readonly generatePdfButton: Locator;

  /** Composition: the Information page methods are reused to reach this page. */
  private readonly information: CheckoutInformationSupport;

  constructor(page: Page) {
    super(page);
    this.items = page.getByTestId('inventory-item');
    this.paymentInformation = page.getByTestId('payment-info-value');
    this.shippingInformation = page.getByTestId('shipping-info-value');
    this.itemTotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.cancelButton = page.getByTestId('cancel');
    this.finishButton = page.getByTestId('finish');

    this.completeHeader = page.getByTestId('complete-header');
    this.completeText = page.getByTestId('complete-text');
    this.backHomeButton = page.getByTestId('back-to-products');
    this.generatePdfButton = page.getByTestId('generate-pdf-order');
    this.information = new CheckoutInformationSupport(page);
  }

  item(product: Product): { root: Locator; quantity: Locator; price: Locator } {
    const root = this.items.filter({ hasText: product.name });
    return {
      root,
      quantity: root.getByTestId('item-quantity'),
      price: root.getByTestId('inventory-item-price'),
    };
  }

  /** Precondition: the products are in the cart, the customer data is submitted, the Overview is displayed. */
  async openWith(customer: Customer, ...products: Product[]): Promise<void> {
    await this.information.openWith(...products);
    await this.information.submitCustomer(customer);
  }

  /** Opens checkout-step-two.html directly by URL (without customer data). */
  async openDirectly(): Promise<void> {
    await this.goto(URLS.checkoutStepTwo);
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  /**
   * Clicks on "Finish" and waits (max. 3 s) until the result is visible: the Complete page or an error.
   * Needed before a NEGATIVE assertion such as toBeHidden(): right after the click the next page is not
   * rendered yet, so "the confirmation is hidden" would be true too early (a false pass).
   */
  async finishAndWaitForResult(): Promise<void> {
    await this.finish();
    await this.completeHeader
      .or(this.page.getByTestId('error'))
      .waitFor({ timeout: 3_000 })
      .catch(() => undefined); // nothing appeared – the assertion of the test decides
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }

  async backHome(): Promise<void> {
    await this.backHomeButton.click();
  }

  /** Places a complete order: cart → information → overview → finish. */
  async placeOrder(customer: Customer, ...products: Product[]): Promise<void> {
    await this.openWith(customer, ...products);
    await this.finish();
  }
}
