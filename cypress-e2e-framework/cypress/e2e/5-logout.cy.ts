import { logoutSupport as logout } from '../support/logout.support';
import { loginSupport as login } from '../support/login.support';
import { itKnownBug } from '../support/common/known-bug';
import { BUTTON_TEXT, URLS, USERS, product } from '../support/common/data';
import data from '../fixtures/logout.json';

describe('5 Logout', () => {
  const backpack = product(data.product);

  beforeEach(() => {
    // Precondition: logged in as standard_user, the Products page is displayed.
    cy.loginAs(USERS.standard);
  });

  it('Case 1 - Verify the side menu', () => {
    // Click on the menu (hamburger) button.
    logout.openMenu();
    // Verify the menu items.
    logout.menuItemTexts().should('deep.equal', data.menuItems);
    // Click on the "X" button of the menu.
    logout.closeMenu();
    logout.menuPanel().should('have.attr', 'aria-hidden', 'true');
  });

  /**
   * BUG-01 | Severity: Medium | 5 Logout › Verify Reset App State
   * Step:     Check the "Sauce Labs Backpack" button.
   * Expected: The button text changes back to "Add to cart", because the cart is empty.
   * Actual:   The button still shows "Remove", although the cart is empty.
   */
  itKnownBug('Case 2 - Verify Reset App State', 'BUG-01', () => {
    // Add "Sauce Labs Backpack" to the cart.
    logout.addToCart(backpack);
    logout.cartBadge().should('have.text', '1');
    // Open the menu and click on "Reset App State".
    logout.resetAppState();
    logout.cartBadge().should('not.exist');
    // Check the "Sauce Labs Backpack" button.
    logout.productButton(backpack).should('have.text', BUTTON_TEXT.addToCart);
  });

  it('Case 3 - Verify logout', () => {
    // Open the menu and click on "Logout".
    logout.logout();
    cy.location('pathname').should('eq', URLS.login);
    login.usernameInput().should('have.value', '');
    login.passwordInput().should('have.value', '');
    // Click on the browser Back button.
    logout.goBack();
    cy.location('pathname').should('eq', URLS.login);
    logout.inventoryList().should('not.exist');
  });
});
