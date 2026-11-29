import { test, expect } from '@fixtures';
import { URL_PATTERNS } from '@data/common.data';
import { logoutData as data } from '@data/logout.data';

test.describe('5 Logout', () => {
  test.beforeEach(async ({ logout }) => {
    await test.step('Precondition: logged in as standard_user, the Products page is displayed', async () => {
      await logout.openProducts();
    });
  });

  test('Case 1 - Verify the side menu', async ({ logout }) => {
    await test.step('Click on the menu (hamburger) button', async () => {
      await logout.openMenu();
      await expect(logout.menuPanel).toHaveAttribute('aria-hidden', 'false');
    });
    await test.step('Verify the menu items', async () => {
      expect(await logout.menuItemTexts()).toEqual(data.menuItems);
    });
    await test.step('Click on the "X" button of the menu', async () => {
      await logout.closeMenu();
      await expect(logout.menuPanel).toHaveAttribute('aria-hidden', 'true');
    });
  });

  /**
   * BUG-01 | Severity: Medium | 5 Logout › Verify Reset App State
   * Step:     Check the "Sauce Labs Backpack" button.
   * Expected: The button text changes back to "Add to cart", because the cart is empty.
   * Actual:   The button still shows "Remove", although the cart is empty.
   */
  test(
    'Case 2 - Verify Reset App State',
    { annotation: { type: 'bug', description: 'BUG-01 – after Reset App State the product button still shows "Remove"' } },
    async ({ logout }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();

      await test.step(`Add "${data.product.name}" to the cart`, async () => {
        await logout.addToCart(data.product);
        await expect(logout.cartBadge).toHaveText('1');
      });
      await test.step('Open the menu and click on "Reset App State"', async () => {
        await logout.resetAppState();
        await expect(logout.cartBadge).toBeHidden();
      });
      await test.step(`Check the "${data.product.name}" button`, async () => {
        await expect(logout.productButton(data.product)).toHaveText(data.buttons.addToCart);
      });
    },
  );

  test('Case 3 - Verify logout', async ({ page, logout, login }) => {
    await test.step('Open the menu and click on "Logout"', async () => {
      await logout.logout();
      await expect(page).toHaveURL(URL_PATTERNS.login);
      await expect(login.usernameInput).toHaveValue('');
      await expect(login.passwordInput).toHaveValue('');
    });
    await test.step('Click on the browser Back button', async () => {
      await logout.goBack();
      await expect(page).toHaveURL(URL_PATTERNS.login);
      await expect(logout.inventoryList).toBeHidden();
    });
  });
});
