import { checkoutOverviewSupport as overview } from '../support/checkout-overview.support';
import { ALL_PRODUCTS, BUTTON_TEXT, CUSTOMER, PAGE_TITLES, URLS, USERS, formatPrice, products } from '../support/common/data';
import data from '../fixtures/checkout-overview.json';

describe('4.2 Checkout Overview', () => {
  const orderProducts = products(data.products);

  beforeEach(() => {
    // Precondition: valid customer data is submitted, the "Checkout: Overview" page is displayed.
    cy.loginAs(USERS.standard);
    overview.openWith(CUSTOMER, ...orderProducts);
    cy.location('pathname').should('eq', URLS.checkoutStepTwo);
  });

  it('Case 1 - Verify if everything is displayed correctly on the Overview page', () => {
    // Ensure the page title is displayed correctly.
    overview.title().should('have.text', PAGE_TITLES.checkoutOverview);
    // Verify the products.
    overview.items().should('have.length', orderProducts.length);
    orderProducts.forEach((item) => {
      overview.item(item).within(() => {
        cy.getByTestId('item-quantity').should('have.text', data.quantity);
        cy.getByTestId('inventory-item-price').should('have.text', formatPrice(item.price));
      });
    });
    // Verify the payment information.
    overview.paymentInformation().should('have.text', data.paymentInformation);
    // Verify the shipping information.
    overview.shippingInformation().should('have.text', data.shippingInformation);
    // Check the item total, the tax and the total.
    overview.itemTotal().should('have.text', data.totals.itemTotal);
    overview.tax().should('have.text', data.totals.tax);
    overview.total().should('have.text', data.totals.total);
  });

  it('Case 2 - Verify completing the order', () => {
    // Click on the "Finish" button.
    overview.finish();
    cy.location('pathname').should('eq', URLS.checkoutComplete);
    overview.title().should('have.text', PAGE_TITLES.checkoutComplete);
    // Check the confirmation message.
    overview.completeHeader().should('have.text', data.completeHeader);
    // Check the cart icon.
    overview.cartBadge().should('not.exist');
    // Click on the "Back Home" button.
    overview.backHome();
    cy.location('pathname').should('eq', URLS.inventory);
    ALL_PRODUCTS.forEach((item) => overview.productButton(item).should('have.text', BUTTON_TEXT.addToCart));
  });

  it('Case 3 - Verify cancelling on the Overview page', () => {
    // Click on the "Cancel" button.
    overview.cancel();
    cy.location('pathname').should('eq', URLS.inventory);
    overview.title().should('have.text', PAGE_TITLES.products);
    overview.cartBadge().should('have.text', data.cartCountAfterCancel);
  });
});
