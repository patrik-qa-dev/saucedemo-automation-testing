import { cartSupport as cart } from '../support/cart.support';
import { PAGE_TITLES, URLS, USERS, formatPrice, products } from '../support/common/data';
import data from '../fixtures/cart.json';

describe('3 Cart', () => {
  const [backpack, bikeLight] = products(data.products);

  beforeEach(() => {
    // Precondition: logged in as standard_user, Backpack and Bike Light are in the cart.
    cy.loginAs(USERS.standard);
    cart.addToCart(backpack!, bikeLight!);
    cart.cartBadge().should('have.text', '2');
  });

  it('Case 1 - Verify if everything is displayed correctly on the Cart page', () => {
    // Click on the cart icon in the header.
    cart.openCart();
    cy.location('pathname').should('eq', URLS.cart);
    // Ensure the page title is displayed correctly.
    cart.title().should('have.text', PAGE_TITLES.cart);
    // Verify the column headers.
    cart.quantityHeader().should('have.text', data.columnHeaders.quantity);
    cart.descriptionHeader().should('have.text', data.columnHeaders.description);
    // Verify the products in the cart.
    cart.cartItems().should('have.length', 2);
    [backpack!, bikeLight!].forEach((item) => {
      cart.item(item).within(() => {
        cy.getByTestId('item-quantity').should('have.text', data.quantity);
        cy.getByTestId('inventory-item-desc').should('have.text', item.description);
        cy.getByTestId('inventory-item-price').should('have.text', formatPrice(item.price));
      });
    });
    // Verify the buttons.
    cart.continueShoppingButton().should('have.text', data.buttons.continueShopping);
    cart.checkoutButton().should('have.text', data.buttons.checkout);
  });

  it('Case 2 - Verify removing products from the cart', () => {
    cart.openCart();
    // Click on the "Remove" button of "Sauce Labs Bike Light".
    cart.removeFromCart(bikeLight!);
    cart.cartItems().should('have.length', 1);
    cart.cartBadge().should('have.text', '1');
    // Click on the "Remove" button of "Sauce Labs Backpack".
    cart.removeFromCart(backpack!);
    cart.cartItems().should('not.exist');
    cart.cartBadge().should('not.exist');
  });

  it('Case 3 - Verify the navigation from the cart', () => {
    // Precondition: at least one product is in the cart, the Cart page is displayed.
    cart.openCart();
    cart.title().should('have.text', PAGE_TITLES.cart);
    // Click on the "Continue Shopping" button.
    cart.continueShopping();
    cy.location('pathname').should('eq', URLS.inventory);
    // Open the cart again and click on the "Checkout" button.
    cart.openCart();
    cart.checkout();
    cy.location('pathname').should('eq', URLS.checkoutStepOne);
    cart.title().should('have.text', PAGE_TITLES.checkoutInformation);
  });
});
