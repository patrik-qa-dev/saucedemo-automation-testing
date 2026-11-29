import { visualSupport as visual, type VisualJourney, type VisualPageKey } from '../support/visual.support';
import { itKnownBug } from '../support/common/known-bug';
import { CUSTOMER, USERS, product, products } from '../support/common/data';
import data from '../fixtures/visual.json';

/*
 * 8 Visual – visual regression testing with cypress-image-diff-js (cy.compareSnapshot).
 *
 *  Case 1 – Baseline:  standard_user's correct pages → cypress-image-diff-screenshots/baseline/<page>-<platform>.png
 *                      Written with:  npm run test:visual:update
 *  Case 2 – standard_user is compared with the baseline → must pass.
 *  Case 3 – visual_user is compared with the same baseline → must FAIL on the known visual bugs.
 *
 * On a failed comparison the plugin writes the comparison (actual) and the diff image; they are
 * attached to the Mochawesome report and listed in cypress-image-diff-html-report/.
 */
const standardUser: VisualJourney = {
  user: USERS.standard,
  cartProducts: products(data.cartProducts),
  detailsProduct: product(data.detailsProduct),
  customer: CUSTOMER,
};
const visualUser: VisualJourney = { ...standardUser, user: USERS.visual };

const pageOf = (key: VisualPageKey): (typeof data.pages)[number] => data.pages.find((page) => page.key === key)!;

function compare(key: VisualPageKey, journey: VisualJourney): void {
  visual.openPage(key, journey);
  visual.compareWithBaseline(pageOf(key).snapshot);
}

describe('8 Visual', () => {
  // ------------------------------------------------------------------------------------------
  describe('Case 1 – Baseline', () => {
    data.pages.forEach((page) => {
      it(`1.${page.no} ${page.name}`, () => {
        // With updateBaseline=true this WRITES the baseline, otherwise it compares with it.
        compare(page.key as VisualPageKey, standardUser);
      });
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 2 – Comparison with standard_user', () => {
    beforeEach(function () {
      if (visual.isUpdatingBaseline()) this.skip(); // only Case 1 writes the baseline
    });

    data.pages.forEach((page) => {
      it(`2.${page.no} ${page.name}`, () => {
        compare(page.key as VisualPageKey, standardUser);
      });
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 3 – Comparison with visual_user', () => {
    beforeEach(function () {
      if (visual.isUpdatingBaseline()) this.skip(); // only Case 1 writes the baseline
    });

    it('3.1 Login page', () => {
      // Before login the app does not know the user yet – the login page is identical, so this passes.
      compare('login', visualUser);
    });

    /**
     * BUG-31 | Severity: Medium | 6 Special Users › Verify the application with visual_user
     * Step:     Check the product prices, reload the page and change the sorting.
     * Expected: The prices are the same as for standard_user (e.g. Backpack $29.99) and do not change.
     * Actual:   Every price is wrong and changes on every reload and every sort (Backpack $47.64, $57.04, $3.61, $20.45).
     *
     * BUG-32 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the price format.
     * Expected: Every price has two decimals (e.g. $6.90).
     * Actual:   Some prices miss the second decimal: "$6.9", "$93.3".
     *
     * BUG-35 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the product images.
     * Expected: Every product shows its own, correct image.
     * Actual:   Sauce Labs Backpack shows a wrong image (dog photo, sl-404.jpg).
     *
     * BUG-36 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     *
     * BUG-37 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the alignment of the product names.
     * Expected: Every product name is left-aligned.
     * Actual:   "Sauce Labs Bolt T-Shirt" and "Sauce Labs Fleece Jacket" are right-aligned.
     *
     * BUG-38 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the alignment of the "Add to cart" buttons.
     * Expected: Every button is aligned inside its product card.
     * Actual:   The button of "Test.allTheThings() T-Shirt (Red)" sticks out of the card on the right.
     */
    itKnownBug('3.2 Products page', 'BUG-31, BUG-32, BUG-35, BUG-36, BUG-37, BUG-38', () => {
      compare('products', visualUser);
    });

    /**
     * BUG-36 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     */
    itKnownBug('3.3 Product details page', 'BUG-36', () => {
      compare('productDetails', visualUser);
    });

    /**
     * BUG-36 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     *
     * BUG-39 | Severity: Medium | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the "Checkout" button on the Cart page.
     * Expected: The button is below the cart list, on the right.
     * Actual:   The button is moved to the very top of the page (y = 0), into the header.
     */
    itKnownBug('3.4 Cart page', 'BUG-36, BUG-39', () => {
      compare('cart', visualUser);
    });

    /**
     * BUG-36 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     */
    itKnownBug('3.5 Checkout Information page', 'BUG-36', () => {
      compare('checkoutInformation', visualUser);
    });

    /**
     * BUG-36 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     */
    itKnownBug('3.6 Checkout Overview page', 'BUG-36', () => {
      compare('checkoutOverview', visualUser);
    });

    /**
     * BUG-36 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     */
    itKnownBug('3.7 Checkout Complete page', 'BUG-36', () => {
      compare('checkoutComplete', visualUser);
    });
  });
});
