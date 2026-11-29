import { test, expect } from '@fixtures';
import { visualData as data, type VisualPage } from '@data/visual.data';
import { FULL_PAGE, type VisualJourney } from '@support/visual.support';

/*
 * 8 Visual – visual regression testing with expect(page).toHaveScreenshot().
 *
 *  Case 1 – Baseline:  standard_user's correct pages → tests/__screenshots__/<page>-<platform>.png
 *                      Written with:  npm run test:visual:update
 *  Case 2 – standard_user is compared with the baseline → must pass.
 *  Case 3 – visual_user is compared with the same baseline → must FAIL on the known visual bugs.
 *
 * On a failed comparison Playwright attaches 3 images to the HTML report:
 *   <name>-expected.png (baseline), <name>-actual.png (this run), <name>-diff.png (differences in red).
 */

const standardUser: VisualJourney = {
  user: data.baselineUser,
  cartProducts: data.cartProducts,
  detailsProduct: data.detailsProduct,
  customer: data.customer,
};
const visualUser: VisualJourney = { ...standardUser, user: data.visualUser };

const pageOf = (key: VisualPage['key']): VisualPage => {
  const found = data.pages.find((page) => page.key === key);
  if (!found) throw new Error(`Unknown visual page: ${key}`);
  return found;
};

test.describe('8 Visual', () => {
  // ------------------------------------------------------------------------------------------
  test.describe('Case 1 – Baseline', () => {
    for (const page of data.pages) {
      test(`1.${page.no} ${page.name}`, { tag: '@baseline' }, async ({ visual }) => {
        await test.step(`Open the ${page.name} as ${standardUser.user}`, async () => {
          await visual.openPage(page.key, standardUser);
        });
        await test.step(`Save / check the baseline "${page.snapshot}"`, async () => {
          // With --update-snapshots this WRITES the baseline, otherwise it compares with it.
          await expect(visual.page).toHaveScreenshot(page.snapshot, FULL_PAGE);
        });
      });
    }
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 2 – Comparison with standard_user', () => {
    test.beforeEach(({ visual }, testInfo) => {
      test.skip(visual.isUpdatingBaseline(testInfo), 'Only Case 1 writes the baseline');
    });

    for (const page of data.pages) {
      test(`2.${page.no} ${page.name}`, async ({ visual }) => {
        await visual.openPage(page.key, standardUser);
        await expect(visual.page).toHaveScreenshot(page.snapshot, FULL_PAGE);
      });
    }
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 3 – Comparison with visual_user', () => {
    test.beforeEach(({ visual }, testInfo) => {
      test.skip(visual.isUpdatingBaseline(testInfo), 'Only Case 1 writes the baseline');
    });

    test('3.1 Login page', async ({ visual }) => {
      // Before login the app does not know the user yet – the login page is identical, so this passes.
      const page = pageOf('login');
      await visual.openPage(page.key, visualUser);
      await expect(visual.page).toHaveScreenshot(page.snapshot, FULL_PAGE);
    });

    /**
     * BUG-29 | Severity: Medium | 6 Special Users › Verify the application with visual_user
     * Step:     Check the product prices, reload the page and change the sorting.
     * Expected: The prices are the same as for standard_user (e.g. Backpack $29.99) and do not change.
     * Actual:   Every price is wrong and changes on every reload and every sort (Backpack $47.64, $57.04, $3.61, $20.45).
     *
     * BUG-30 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the price format.
     * Expected: Every price has two decimals (e.g. $6.90).
     * Actual:   Some prices miss the second decimal: "$6.9", "$93.3".
     *
     * BUG-33 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the product images.
     * Expected: Every product shows its own, correct image.
     * Actual:   Sauce Labs Backpack shows a wrong image (dog photo, sl-404.jpg).
     *
     * BUG-34 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     *
     * BUG-35 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the alignment of the product names.
     * Expected: Every product name is left-aligned.
     * Actual:   "Sauce Labs Bolt T-Shirt" and "Sauce Labs Fleece Jacket" are right-aligned.
     *
     * BUG-36 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the alignment of the "Add to cart" buttons.
     * Expected: Every button is aligned inside its product card.
     * Actual:   The button of "Test.allTheThings() T-Shirt (Red)" sticks out of the card on the right.
     */
    test(
      '3.2 Products page',
      { annotation: { type: 'bug', description: 'BUG-29, BUG-30, BUG-33, BUG-34, BUG-35, BUG-36' } },
      async ({ visual }) => {
        // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
        test.fail();
        const page = pageOf('products');
        await visual.openPage(page.key, visualUser);
        await expect(visual.page).toHaveScreenshot(page.snapshot, FULL_PAGE);
      },
    );

    /**
     * BUG-34 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     */
    test('3.3 Product details page', { annotation: { type: 'bug', description: 'BUG-34' } }, async ({ visual }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const page = pageOf('productDetails');
      await visual.openPage(page.key, visualUser);
      await expect(visual.page).toHaveScreenshot(page.snapshot, FULL_PAGE);
    });

    /**
     * BUG-34 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     *
     * BUG-37 | Severity: Medium | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the "Checkout" button on the Cart page.
     * Expected: The button is below the cart list, on the right.
     * Actual:   The button is moved to the very top of the page (y = 0), into the header.
     */
    test('3.4 Cart page', { annotation: { type: 'bug', description: 'BUG-34, BUG-37' } }, async ({ visual }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const page = pageOf('cart');
      await visual.openPage(page.key, visualUser);
      await expect(visual.page).toHaveScreenshot(page.snapshot, FULL_PAGE);
    });

    /**
     * BUG-34 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     */
    test('3.5 Checkout Information page', { annotation: { type: 'bug', description: 'BUG-34' } }, async ({ visual }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const page = pageOf('checkoutInformation');
      await visual.openPage(page.key, visualUser);
      await expect(visual.page).toHaveScreenshot(page.snapshot, FULL_PAGE);
    });

    /**
     * BUG-34 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     */
    test('3.6 Checkout Overview page', { annotation: { type: 'bug', description: 'BUG-34' } }, async ({ visual }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const page = pageOf('checkoutOverview');
      await visual.openPage(page.key, visualUser);
      await expect(visual.page).toHaveScreenshot(page.snapshot, FULL_PAGE);
    });

    /**
     * BUG-34 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     */
    test('3.7 Checkout Complete page', { annotation: { type: 'bug', description: 'BUG-34' } }, async ({ visual }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const page = pageOf('checkoutComplete');
      await visual.openPage(page.key, visualUser);
      await expect(visual.page).toHaveScreenshot(page.snapshot, FULL_PAGE);
    });
  });
});
