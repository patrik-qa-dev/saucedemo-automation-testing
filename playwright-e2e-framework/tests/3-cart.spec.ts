import { test, expect } from '@fixtures';
import { URL_PATTERNS, formatPrice } from '@data/common.data';
import { cartData as data } from '@data/cart.data';

test.describe('3 Cart', () => {
  test.beforeEach(async ({ cart }) => {
    await test.step('Precondition: logged in as standard_user, Backpack and Bike Light are in the cart', async () => {
      await cart.addProducts(...data.products);
      await expect(cart.cartBadge).toHaveText(String(data.products.length));
    });
  });

  test('Case 1 - Verify if everything is displayed correctly on the Cart page', async ({ page, cart }) => {
    await test.step('Click on the cart icon in the header', async () => {
      await cart.openCart();
      await expect(page).toHaveURL(URL_PATTERNS.cart);
    });
    await test.step('Ensure the page title is displayed correctly', async () => {
      await expect(cart.title).toHaveText(data.title);
    });
    await test.step('Verify the column headers', async () => {
      await expect(cart.quantityHeader).toHaveText(data.columnHeaders.quantity);
      await expect(cart.descriptionHeader).toHaveText(data.columnHeaders.description);
    });
    await test.step('Verify the products in the cart', async () => {
      await expect(cart.cartItems).toHaveCount(data.products.length);
      for (const product of data.products) {
        const item = cart.item(product);
        await expect(item.name).toHaveText(product.name);
        await expect(item.quantity).toHaveText(data.quantity);
        await expect(item.description).toHaveText(product.description);
        await expect(item.price).toHaveText(formatPrice(product.price));
      }
    });
    await test.step('Verify the buttons', async () => {
      await expect(cart.continueShoppingButton).toHaveText(data.buttons.continueShopping);
      await expect(cart.checkoutButton).toHaveText(data.buttons.checkout);
    });
  });

  test('Case 2 - Verify removing products from the cart', async ({ cart }) => {
    const [backpack, bikeLight] = data.products;

    await cart.openCart();
    await test.step(`Click on the "Remove" button of "${bikeLight.name}"`, async () => {
      await cart.removeFromCart(bikeLight);
      await expect(cart.item(bikeLight).root).toHaveCount(0);
      await expect(cart.cartBadge).toHaveText('1');
    });
    await test.step(`Click on the "Remove" button of "${backpack.name}"`, async () => {
      await cart.removeFromCart(backpack);
      await expect(cart.cartItems).toHaveCount(0);
      await expect(cart.cartBadge).toBeHidden();
    });
  });

  test('Case 3 - Verify the navigation from the cart', async ({ page, cart }) => {
    await test.step('Precondition: at least one product is in the cart, the Cart page is displayed', async () => {
      await cart.openCart();
      await expect(cart.title).toHaveText(data.title);
    });
    await test.step('Click on the "Continue Shopping" button', async () => {
      await cart.continueShopping();
      await expect(page).toHaveURL(URL_PATTERNS.inventory);
      await expect(cart.title).toHaveText(data.productsTitle);
    });
    await test.step('Open the cart again and click on the "Checkout" button', async () => {
      await cart.openCart();
      await cart.checkout();
      await expect(page).toHaveURL(URL_PATTERNS.checkoutStepOne);
      await expect(cart.title).toHaveText(data.checkoutTitle);
    });
  });
});
