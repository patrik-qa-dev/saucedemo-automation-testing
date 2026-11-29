import { test, expect } from '@fixtures';
import { ALL_PRODUCTS, URL_PATTERNS, formatPrice } from '@data/common.data';
import { checkoutOverviewData as data } from '@data/checkout-overview.data';

test.describe('4.2 Checkout Overview', () => {
  test.beforeEach(async ({ page, checkoutOverview }) => {
    await test.step('Precondition: valid customer data is submitted, the "Checkout: Overview" page is displayed', async () => {
      await checkoutOverview.openWith(data.customer, ...data.products);
      await expect(page).toHaveURL(URL_PATTERNS.checkoutStepTwo);
    });
  });

  test('Case 1 - Verify if everything is displayed correctly on the Overview page', async ({ checkoutOverview }) => {
    await test.step('Ensure the page title is displayed correctly', async () => {
      await expect(checkoutOverview.title).toHaveText(data.title);
    });
    await test.step('Verify the products', async () => {
      await expect(checkoutOverview.items).toHaveCount(data.products.length);
      for (const product of data.products) {
        await expect(checkoutOverview.item(product).quantity).toHaveText(data.quantity);
        await expect(checkoutOverview.item(product).price).toHaveText(formatPrice(product.price));
      }
    });
    await test.step('Verify the payment information', async () => {
      await expect(checkoutOverview.paymentInformation).toHaveText(data.paymentInformation);
    });
    await test.step('Verify the shipping information', async () => {
      await expect(checkoutOverview.shippingInformation).toHaveText(data.shippingInformation);
    });
    await test.step('Check the item total', async () => {
      await expect(checkoutOverview.itemTotal).toHaveText(data.totals.itemTotal);
    });
    await test.step('Check the tax', async () => {
      await expect(checkoutOverview.tax).toHaveText(data.totals.tax);
    });
    await test.step('Check the total', async () => {
      await expect(checkoutOverview.total).toHaveText(data.totals.total);
    });
  });

  test('Case 2 - Verify completing the order', async ({ page, checkoutOverview }) => {
    await test.step('Click on the "Finish" button', async () => {
      await checkoutOverview.finish();
      await expect(page).toHaveURL(URL_PATTERNS.checkoutComplete);
      await expect(checkoutOverview.title).toHaveText(data.completeTitle);
    });
    await test.step('Check the confirmation message', async () => {
      await expect(checkoutOverview.completeHeader).toHaveText(data.completeHeader);
    });
    await test.step('Check the cart icon', async () => {
      await expect(checkoutOverview.cartBadge).toBeHidden();
    });
    await test.step('Click on the "Back Home" button', async () => {
      await checkoutOverview.backHome();
      await expect(page).toHaveURL(URL_PATTERNS.inventory);
      for (const product of ALL_PRODUCTS) {
        await expect(checkoutOverview.productButton(product)).toHaveText(data.addToCartText);
      }
    });
  });

  test('Case 3 - Verify cancelling on the Overview page', async ({ page, checkoutOverview }) => {
    await test.step('Click on the "Cancel" button', async () => {
      await checkoutOverview.cancel();
      await expect(page).toHaveURL(URL_PATTERNS.inventory);
      await expect(checkoutOverview.title).toHaveText(data.productsTitle);
      await expect(checkoutOverview.cartBadge).toHaveText(data.cartCountAfterCancel);
    });
  });
});
