import { test, expect, LOGGED_OUT } from '@fixtures';
import { URLS, URL_PATTERNS, PRODUCTS, formatPrice } from '@data/common.data';
import { specialUsersData as data } from '@data/special-users.data';
import { edgeCasesData } from '@data/edge-cases.data';
import { type VisualPageKey } from '@data/visual.data';
import { type EdgeCasesSupport } from '@support/edge-cases.support';
import { type VisualSupport, FULL_PAGE } from '@support/visual.support';

/*
 * 6 Special Users (bug hunting)
 * Every manual step is its own test, so every bug of the "Bugs" sheet is one test.
 * The expected results describe the CORRECT behaviour – a known bug is marked with test.fail():
 * the test passes while the bug exists and turns red when the bug is fixed (then remove test.fail()).
 */

// Every test logs in with its own special user.
test.use({ storageState: LOGGED_OUT });

const ALL = data.products;
const [BACKPACK, BIKE_LIGHT] = data.orderProducts;
const RED_T_SHIRT = PRODUCTS.redTShirt;

/** Shared steps: the same checks are made for every special user. */
async function expectDynamicCatalogFooterAndAltTexts(edgeCases: EdgeCasesSupport, { checkAbout = true } = {}): Promise<void> {
  await test.step('Dynamic Catalog › Lazy Load shows products', async () => {
    await edgeCases.openLazyLoad();
    await expect(edgeCases.lazyLoadProductNames.first()).toBeVisible();
  });
  await test.step('Dynamic Catalog › Spinner shows the products', async () => {
    await edgeCases.openSpinner();
    await expect(edgeCases.spinnerProducts).toHaveCount(edgeCasesData.dynamicCatalog.spinnerProductCount, { timeout: 10_000 });
  });
  await test.step('Dynamic Catalog › Slider shows a product', async () => {
    await edgeCases.openSlider();
    await expect(edgeCases.sliderProductName).toBeVisible();
  });
  await test.step('The About link and the footer links point to Sauce Labs', async () => {
    await edgeCases.openProducts();
    if (checkAbout) await expect(edgeCases.aboutLink).toHaveAttribute('href', edgeCasesData.aboutUrl);
    for (const link of edgeCasesData.footerLinks) {
      await expect(edgeCases.footerLink(link.name)).toHaveAttribute('href', link.href);
    }
  });
  await test.step('Every image has an alt text', async () => {
    expect(await edgeCases.imagesWithoutAltText()).toEqual([]);
  });
}

/** Shared steps: compares the given pages with the standard_user baseline of 8 Visual. */
async function expectPagesToMatchBaseline(visual: VisualSupport, user: string, pages: VisualPageKey[]): Promise<void> {
  for (const key of pages) {
    await test.step(`Compare the ${key} page with the baseline`, async () => {
      await visual.openPage(key, { user, cartProducts: data.orderProducts, detailsProduct: PRODUCTS.backpack, customer: data.customer });
      // A longer timeout: performance_glitch_user renders slowly, the screenshot may need more than the default 5 s.
      await expect.soft(visual.page).toHaveScreenshot(data.snapshots[key as keyof typeof data.snapshots], { ...FULL_PAGE, timeout: 15_000 });
    });
  }
}

test.describe('6 Special Users', () => {
  // ------------------------------------------------------------------------------------------
  test.describe('Case 1 - Verify the application with problem_user', () => {
    const user = data.users.problem;

    test.beforeEach(async ({ login }) => {
      await test.step(`Precondition: log in as "${user}"`, async () => {
        await login.loginAs(user);
      });
    });

    test('Step 1 - Log in as "problem_user"', async ({ page, productList }) => {
      await expect(page).toHaveURL(URL_PATTERNS.inventory);
      await expect(productList.inventoryList).toBeVisible();
    });

    /**
     * BUG-02 | Severity: Low | 6 Special Users › Verify the application with problem_user
     * Step:     Check the product images.
     * Expected: Every product shows its own, correct image.
     * Actual:   All 6 products show the same broken image (sl-404.jpg).
     */
    test('Step 2 - Check the product images', { annotation: { type: 'bug', description: 'BUG-02' } }, async ({ productList }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const sources = await productList.imageSources();
      ALL.forEach((product, i) => expect.soft(sources[i], product.name).toContain(product.image));
    });

    /**
     * BUG-03 | Severity: Medium | 6 Special Users › Verify the application with problem_user
     * Step:     Select each sort option: "Name (Z to A)", "Price (low to high)", "Price (high to low)".
     * Expected: The products are sorted accordingly.
     * Actual:   None of the options work: the dropdown jumps back to "Name (A to Z)" and the order does not change.
     */
    test('Step 3 - Select each sort option', { annotation: { type: 'bug', description: 'BUG-03' } }, async ({ productSorting }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      for (const sort of data.sortOptionsWithoutDefault) {
        await productSorting.selectSort(sort.option);
        expect.soft(await productSorting.displayedNames(), sort.option).toEqual(sort.names);
      }
    });

    /**
     * BUG-04 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     Click on the "Add to cart" button of every product.
     * Expected: The cart badge shows 6, every button shows "Remove".
     * Actual:   Only Backpack, Bike Light and Onesie are added (badge 3). Bolt T-Shirt, Fleece Jacket and Red T-Shirt buttons do not react.
     */
    test('Step 4 - Click on the "Add to cart" button of every product', { annotation: { type: 'bug', description: 'BUG-04' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await specialUsers.clickAddToCartOfEvery(ALL);
      expect.soft(await specialUsers.productsShowingRemove(ALL)).toEqual(ALL.map((p) => p.name));
      await expect(specialUsers.cartBadge).toHaveText(String(ALL.length));
    });

    /**
     * BUG-05 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     Click on the "Remove" button of the added products.
     * Expected: The products are removed, the cart badge disappears.
     * Actual:   Nothing happens, the badge stays 3 and the buttons still show "Remove".
     */
    test('Step 5 - Click on the "Remove" button of the added products', { annotation: { type: 'bug', description: 'BUG-05' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const addable = [PRODUCTS.backpack, PRODUCTS.bikeLight, PRODUCTS.onesie];
      await specialUsers.addToCart(...addable);
      await expect(specialUsers.cartBadge).toHaveText(String(addable.length));
      await specialUsers.removeFromCart(...addable);
      await expect(specialUsers.cartBadge).toBeHidden();
    });

    /**
     * BUG-06 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     Click on the name of every product one by one.
     * Expected: Every product opens its own details page.
     * Actual:   Every link opens the next product id: Backpack → Fleece Jacket, Bike Light → Bolt T-Shirt, Bolt T-Shirt → Onesie, Fleece Jacket → "ITEM NOT FOUND" ($√-1), Onesie → Red T-Shirt, Red T-Shirt → Backpack.
     */
    test('Step 6 - Click on the name of every product one by one', { annotation: { type: 'bug', description: 'BUG-06' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      expect(await specialUsers.openedDetailsNames(ALL)).toEqual(ALL.map((p) => p.name));
    });

    /**
     * BUG-07 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     On the details pages click on "Add to cart", then on "Remove".
     * Expected: The product is added, then removed; the badge follows.
     * Actual:   Fleece Jacket and Bolt T-Shirt cannot be added, "Remove" never works, and the non-existent "ITEM NOT FOUND" product CAN be added to the cart.
     */
    test('Step 7 - On the details pages click on "Add to cart", then on "Remove"', { annotation: { type: 'bug', description: 'BUG-07' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const results = await specialUsers.addAndRemoveOnDetailsPages(ALL);
      expect(results).toEqual(ALL.map((p) => ({ name: p.name, added: true, removed: true })));
    });

    /**
     * BUG-08 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     Go to checkout and type "John", "Tester", "1051" in the fields.
     * Expected: Every field contains the typed value.
     * Actual:   Text typed into Last Name is written into First Name, and only the last typed character is kept. Last Name stays empty. (Video evidence available.)
     */
    test('Step 8 - Go to checkout and type "John", "Tester", "1051" in the fields', { annotation: { type: 'bug', description: 'BUG-08' } }, async ({ checkoutInformation }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutInformation.openWith(BACKPACK);
      await checkoutInformation.fillCustomer(data.customer);
      await expect.soft(checkoutInformation.firstNameInput).toHaveValue(data.customer.firstName);
      await expect.soft(checkoutInformation.lastNameInput).toHaveValue(data.customer.lastName);
      await expect.soft(checkoutInformation.postalCodeInput).toHaveValue(data.customer.postalCode);
    });

    /**
     * BUG-09 | Severity: Critical | 6 Special Users › Verify the application with problem_user
     * Step:     Click on the "Continue" button.
     * Expected: The "Checkout: Overview" page is displayed.
     * Actual:   Error "Error: Last Name is required" – the order cannot be completed.
     */
    test('Step 9 - Click on the "Continue" button', { annotation: { type: 'bug', description: 'BUG-09' } }, async ({ page, checkoutInformation }) => {
      // BUG-09: "Error: Last Name is required" – the order cannot be completed.
      test.fail();
      await checkoutInformation.openWith(BACKPACK);
      await checkoutInformation.submitCustomer(data.customer);
      await expect(page).toHaveURL(URL_PATTERNS.checkoutStepTwo);
    });

    /**
     * BUG-10 | Severity: Low | 6 Special Users › Verify the application with problem_user
     * Step:     Compare every page with the standard_user baseline (positions, sizes, colours, texts, images).
     * Expected: Every page looks the same as for standard_user.
     * Actual:   Every page matches except the product images: all show the broken sl-404 image and are displayed stretched (159 → 262 px wide).
     */
    test('Step 10 - Compare every page with the standard_user baseline', { annotation: { type: 'bug', description: 'BUG-10' } }, async ({ visual }, testInfo) => {
      test.skip(visual.isUpdatingBaseline(testInfo), 'Only 8 Visual › Case 1 writes the baseline');
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await expectPagesToMatchBaseline(visual, user, ['products']);
    });

    /**
     * BUG-11 | Severity: Medium | 6 Special Users › Verify the application with problem_user
     * Step:     Check the "About" menu item.
     * Expected: It points to https://saucelabs.com/.
     * Actual:   It points to https://saucelabs.com/error/404.
     */
    test('Step 11 - Check the "About" menu item', { annotation: { type: 'bug', description: 'BUG-11' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await specialUsers.openMenu();
      await expect(specialUsers.aboutLink).toHaveAttribute('href', data.aboutUrl);
    });

    /**
     * BUG-12 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     With Backpack and Bike Light in the cart open checkout-step-two.html directly.
     * Expected: Item total $39.98, Tax $3.20, Total $43.18.
     * Actual:   Every amount is doubled: Item total $79.96, Tax $6.40, Total $86.36.
     */
    test('Step 12 - With Backpack and Bike Light in the cart open checkout-step-two.html directly', { annotation: { type: 'bug', description: 'BUG-12' } }, async ({ checkoutOverview }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutOverview.addToCart(BACKPACK, BIKE_LIGHT);
      await checkoutOverview.openDirectly();
      await expect.soft(checkoutOverview.itemTotal).toHaveText(data.orderTotals.itemTotal);
      await expect.soft(checkoutOverview.tax).toHaveText(data.orderTotals.tax);
      await expect.soft(checkoutOverview.total).toHaveText(data.orderTotals.total);
    });

    /**
     * BUG-13 | Severity: Medium | 6 Special Users › Verify the application with problem_user
     * Step:     Click on "Finish" and check the cart.
     * Expected: The cart is emptied after the order.
     * Actual:   The cart still contains the 2 products (badge 2).
     */
    test('Step 13 - Click on "Finish" and check the cart', { annotation: { type: 'bug', description: 'BUG-13' } }, async ({ page, checkoutOverview }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutOverview.addToCart(BACKPACK, BIKE_LIGHT);
      await checkoutOverview.openDirectly();
      await checkoutOverview.finish();
      await expect(page).toHaveURL(URL_PATTERNS.checkoutComplete);
      await expect(checkoutOverview.cartBadge).toBeHidden();
    });

    /**
     * BUG-14 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     Click on the product IMAGES (not the names) one by one.
     * Expected: Every image opens its own product.
     * Actual:   The images open the wrong product too (next id), the Fleece Jacket image opens "ITEM NOT FOUND".
     */
    test('Step 14 - Click on the product IMAGES (not the names) one by one', { annotation: { type: 'bug', description: 'BUG-14' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      expect(await specialUsers.openedDetailsNamesViaImages(ALL)).toEqual(ALL.map((p) => p.name));
    });

    /**
     * BUG-15 | Severity: Medium | 6 Special Users › Verify the application with problem_user
     * Step:     Open the hidden page /inventory-long.html.
     * Expected: The 22 products work like for standard_user.
     * Actual:   Same bugs as on the Products page: all 22 images broken, sorting does not work, only 11 of 22 "Add to cart" buttons react.
     */
    test('Step 15 - Open the hidden page /inventory-long.html', { annotation: { type: 'bug', description: 'BUG-15' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      expect(await specialUsers.checkLongProductList()).toEqual(data.longPage.correctResult);
    });

    test('Step 16 - Check the Dynamic Catalog pages, the footer links and the image alt texts', async ({ edgeCases }) => {
      // The About link of problem_user is BUG-11 (Step 11), so it is not checked here again.
      await expectDynamicCatalogFooterAndAltTexts(edgeCases, { checkAbout: false });
    });
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 2 - Verify the application with performance_glitch_user', () => {
    const user = data.users.performanceGlitch;
    // Every page load of this user takes ~5 s.
    test.describe.configure({ timeout: 120_000 });

    /**
     * BUG-16 | Severity: Medium | 6 Special Users › Verify the application with performance_glitch_user
     * Step:     Log in as "performance_glitch_user".
     * Expected: The Products page is displayed within 2 seconds.
     * Actual:   The Products page appears after ~5.0 s (5005 ms).
     */
    test('Step 1 - Log in as "performance_glitch_user"', { annotation: { type: 'bug', description: 'BUG-16' } }, async ({ login, specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await login.open();
      const ms = await specialUsers.measureUntilVisible(() => login.login(user), specialUsers.inventoryList);
      test.info().annotations.push({ type: 'measured', description: `Products page after ${ms} ms` });
      expect(ms).toBeLessThan(data.maxLoadTimeMs);
    });

    test('Step 2 - Select every sort option', async ({ login, productSorting }) => {
      await login.loginAs(user);
      for (const sort of data.sortingCases) {
        await productSorting.selectSort(sort.option);
        expect.soft(await productSorting.displayedNames(), sort.option).toEqual(sort.names);
      }
    });

    test('Step 3 - Open the details page of every product, add it to the cart and remove it', async ({ login, specialUsers }) => {
      await login.loginAs(user);
      const results = await specialUsers.addAndRemoveOnDetailsPages(ALL);
      expect(results).toEqual(ALL.map((p) => ({ name: p.name, added: true, removed: true })));
    });

    /**
     * BUG-17 | Severity: Medium | 6 Special Users › Verify the application with performance_glitch_user
     * Step:     Open a product, then click on "Back to products".
     * Expected: The Products page is displayed within 2 seconds.
     * Actual:   The Products page loads in ~5.0 s (5005 ms).
     */
    test('Step 4 - Open a product, then click on "Back to products"', { annotation: { type: 'bug', description: 'BUG-17' } }, async ({ login, productList, specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await login.loginAs(user);
      await productList.openProductDetailsById(BACKPACK.id);
      const ms = await specialUsers.measureUntilVisible(() => productList.backToProducts(), productList.inventoryList);
      test.info().annotations.push({ type: 'measured', description: `Products page after ${ms} ms` });
      expect(ms).toBeLessThan(data.maxLoadTimeMs);
    });

    /**
     * BUG-18 | Severity: Medium | 6 Special Users › Verify the application with performance_glitch_user
     * Step:     Open the cart and click on "Continue Shopping".
     * Expected: The Products page is displayed within 2 seconds.
     * Actual:   The Products page loads in ~5.0 s (5003 ms).
     */
    test('Step 5 - Open the cart and click on "Continue Shopping"', { annotation: { type: 'bug', description: 'BUG-18' } }, async ({ login, cart, specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await login.loginAs(user);
      await cart.openCart();
      const ms = await specialUsers.measureUntilVisible(() => cart.continueShopping(), cart.inventoryList);
      test.info().annotations.push({ type: 'measured', description: `Products page after ${ms} ms` });
      expect(ms).toBeLessThan(data.maxLoadTimeMs);
    });

    test('Step 6 - Complete an order with "Sauce Labs Backpack" and "Sauce Labs Bike Light"', async ({ page, login, checkoutOverview }) => {
      await login.loginAs(user);
      await checkoutOverview.openWith(data.customer, BACKPACK, BIKE_LIGHT);
      await expect(checkoutOverview.total).toHaveText(data.orderTotals.total);
      await checkoutOverview.finish();
      await expect(page).toHaveURL(URL_PATTERNS.checkoutComplete);
    });

    /**
     * BUG-19 | Severity: Medium | 6 Special Users › Verify the application with performance_glitch_user
     * Step:     Click on the "Back Home" button.
     * Expected: The Products page is displayed within 2 seconds.
     * Actual:   The Products page loads in ~5.0 s (5002 ms).
     */
    test('Step 7 - Click on the "Back Home" button', { annotation: { type: 'bug', description: 'BUG-19' } }, async ({ login, checkoutOverview, specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await login.loginAs(user);
      await checkoutOverview.placeOrder(data.customer, BACKPACK);
      const ms = await specialUsers.measureUntilVisible(() => checkoutOverview.backHome(), checkoutOverview.inventoryList);
      test.info().annotations.push({ type: 'measured', description: `Products page after ${ms} ms` });
      expect(ms).toBeLessThan(data.maxLoadTimeMs);
    });

    /**
     * BUG-20 | Severity: Medium | 6 Special Users › Verify the application with performance_glitch_user
     * Step:     Click on "All Items" in the menu and on "Cancel" on the Overview page.
     * Expected: The Products page is displayed within 2 seconds.
     * Actual:   Both take ~5.0 s (5008 ms / 5007 ms).
     */
    test('Step 8 - Click on "All Items" in the menu and on "Cancel" on the Overview page', { annotation: { type: 'bug', description: 'BUG-20' } }, async ({ login, checkoutOverview, specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await login.loginAs(user);

      await specialUsers.openCart();
      await specialUsers.openMenu();
      const allItemsMs = await specialUsers.measureUntilVisible(() => specialUsers.allItemsLink.click(), specialUsers.inventoryList);
      expect.soft(allItemsMs, '"All Items" in ms').toBeLessThan(data.maxLoadTimeMs);

      await checkoutOverview.openWith(data.customer, BACKPACK);
      const cancelMs = await specialUsers.measureUntilVisible(() => checkoutOverview.cancel(), checkoutOverview.inventoryList);
      expect.soft(cancelMs, '"Cancel" in ms').toBeLessThan(data.maxLoadTimeMs);
      test.info().annotations.push({ type: 'measured', description: `All Items ${allItemsMs} ms, Cancel ${cancelMs} ms` });
    });

    test('Step 9 - Click on the product images one by one', async ({ login, specialUsers }) => {
      await login.loginAs(user);
      expect(await specialUsers.openedDetailsNamesViaImages(ALL)).toEqual(ALL.map((p) => p.name));
    });

    test('Step 10 - Complete an order and click on "Generate PDF order"', async ({ login, checkoutOverview, edgeCases }) => {
      await login.loginAs(user);
      await checkoutOverview.placeOrder(data.customer, RED_T_SHIRT);
      const receipt = await edgeCases.downloadPdfReceipt(checkoutOverview.generatePdfButton);
      for (const line of data.pdfLines.performanceGlitch) {
        expect.soft(receipt.lines, `receipt line "${line}"`).toContain(line);
      }
    });

    test('Step 11 - Open the hidden page /inventory-long.html, sort and add every product', async ({ login, specialUsers }) => {
      await login.loginAs(user);
      expect(await specialUsers.checkLongProductList()).toEqual(data.longPage.correctResult);
    });

    test('Step 12 - Compare every page with the standard_user baseline', async ({ visual }, testInfo) => {
      test.skip(visual.isUpdatingBaseline(testInfo), 'Only 8 Visual › Case 1 writes the baseline');
      await expectPagesToMatchBaseline(visual, user, [
        'products',
        'productDetails',
        'cart',
        'checkoutInformation',
        'checkoutOverview',
        'checkoutComplete',
      ]);
    });

    test('Step 13 - With Backpack and Bike Light in the cart open checkout-step-two.html directly', async ({ login, checkoutOverview }) => {
      await login.loginAs(user);
      await checkoutOverview.addToCart(BACKPACK, BIKE_LIGHT);
      await checkoutOverview.openDirectly();
      await expect(checkoutOverview.itemTotal).toHaveText(data.orderTotals.itemTotal);
      await expect(checkoutOverview.tax).toHaveText(data.orderTotals.tax);
      await expect(checkoutOverview.total).toHaveText(data.orderTotals.total);
    });

    test('Step 14 - Check the Dynamic Catalog pages, the About link, the footer links and the image alt texts', async ({ login, edgeCases }) => {
      await login.loginAs(user);
      await expectDynamicCatalogFooterAndAltTexts(edgeCases);
    });
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 3 - Verify the application with error_user', () => {
    const user = data.users.error;

    test.beforeEach(async ({ login }) => {
      await test.step(`Precondition: log in as "${user}"`, async () => {
        await login.loginAs(user);
      });
    });

    test('Step 1 - Log in as "error_user"', async ({ page, productList }) => {
      await expect(page).toHaveURL(URL_PATTERNS.inventory);
      await expect(productList.inventoryList).toBeVisible();
    });

    /**
     * BUG-21 | Severity: Medium | 6 Special Users › Verify the application with error_user
     * Step:     Select each of the 4 sort options.
     * Expected: The products are sorted accordingly.
     * Actual:   Every option – even the already selected "Name (A to Z)" – shows the alert "Sorting is broken! This error has been reported to Backtrace." and the order does not change.
     */
    test('Step 2 - Select each of the 4 sort options', { annotation: { type: 'bug', description: 'BUG-21' } }, async ({ productSorting }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      for (const sort of data.sortingCases) {
        const alerts = await productSorting.selectSortAndCollectAlerts(sort.option);
        expect.soft(alerts, `alerts of "${sort.option}"`).toEqual([]);
        expect.soft(await productSorting.displayedNames(), sort.option).toEqual(sort.names);
      }
    });

    /**
     * BUG-22 | Severity: High | 6 Special Users › Verify the application with error_user
     * Step:     Click on the "Add to cart" button of every product.
     * Expected: The cart badge shows 6, every button shows "Remove".
     * Actual:   Only 3 products are added (badge 3). Console: "Uncaught Error: Failed to add item to the cart."
     */
    test('Step 3 - Click on the "Add to cart" button of every product', { annotation: { type: 'bug', description: 'BUG-22' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const errors = specialUsers.collectPageErrors();
      await specialUsers.clickAddToCartOfEvery(ALL);
      await expect.soft(specialUsers.cartBadge).toHaveText(String(ALL.length));
      expect.soft(errors, 'console errors').toEqual([]);
    });

    /**
     * BUG-23 | Severity: High | 6 Special Users › Verify the application with error_user
     * Step:     Click on the "Remove" button of the added products.
     * Expected: The products are removed, the cart badge disappears.
     * Actual:   Nothing happens. Console: "Uncaught Error: Failed to remove item from cart."
     */
    test('Step 4 - Click on the "Remove" button of the added products', { annotation: { type: 'bug', description: 'BUG-23' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      // Precondition: add everything that can be added (3 products for error_user).
      await specialUsers.clickAddToCartOfEvery(ALL);
      const added = await specialUsers.productsShowingRemove(ALL);
      const errors = specialUsers.collectPageErrors();
      await specialUsers.removeFromCart(...ALL.filter((p) => added.includes(p.name)));
      await expect.soft(specialUsers.cartBadge).toBeHidden();
      expect.soft(errors, 'console errors').toEqual([]);
    });

    test('Step 5 - Open the details page of every product', async ({ specialUsers }) => {
      expect(await specialUsers.detailsNamesAndPrices(ALL)).toEqual(ALL.map((p) => ({ name: p.name, price: formatPrice(p.price) })));
    });

    /**
     * BUG-24 | Severity: High | 6 Special Users › Verify the application with error_user
     * Step:     On the details pages click on "Add to cart", then on "Remove".
     * Expected: The product is added, then removed; the badge follows.
     * Actual:   Bolt T-Shirt, Fleece Jacket and Red T-Shirt cannot be added, "Remove" never works. Console: "Failed to add item to the cart." / "Failed to remove item from cart."
     */
    test('Step 6 - On the details pages click on "Add to cart", then on "Remove"', { annotation: { type: 'bug', description: 'BUG-24' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const results = await specialUsers.addAndRemoveOnDetailsPages(ALL);
      expect(results).toEqual(ALL.map((p) => ({ name: p.name, added: true, removed: true })));
    });

    /**
     * BUG-25 | Severity: High | 6 Special Users › Verify the application with error_user
     * Step:     Go to checkout and type "John", "Tester", "1051" in the fields.
     * Expected: Every field contains the typed value.
     * Actual:   The Last Name field stays empty, nothing can be typed. Console: "TypeError: Cannot read properties of undefined (reading 'value')" on every key press.
     */
    test('Step 7 - Go to checkout and type "John", "Tester", "1051" in the fields', { annotation: { type: 'bug', description: 'BUG-25' } }, async ({ checkoutInformation, specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutInformation.openWith(BACKPACK);
      const errors = specialUsers.collectPageErrors();
      await checkoutInformation.fillCustomer(data.customer);
      await expect.soft(checkoutInformation.firstNameInput).toHaveValue(data.customer.firstName);
      await expect.soft(checkoutInformation.lastNameInput).toHaveValue(data.customer.lastName);
      await expect.soft(checkoutInformation.postalCodeInput).toHaveValue(data.customer.postalCode);
      expect.soft(errors, 'console errors').toEqual([]);
    });

    /**
     * BUG-26 | Severity: High | 6 Special Users › Verify the application with error_user
     * Step:     Click on the "Continue" button with an empty Last Name.
     * Expected: The error "Error: Last Name is required" is displayed.
     * Actual:   No validation error – the Overview page opens with an empty Last Name.
     */
    test('Step 8 - Click on the "Continue" button with an empty Last Name', { annotation: { type: 'bug', description: 'BUG-26' } }, async ({ checkoutInformation }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutInformation.openWith(BACKPACK);
      await checkoutInformation.submitCustomer({ firstName: data.customer.firstName, postalCode: data.customer.postalCode });
      await expect(checkoutInformation.errorMessage).toHaveText(data.lastNameRequiredError);
    });

    /**
     * BUG-27 | Severity: Critical | 6 Special Users › Verify the application with error_user
     * Step:     Click on the "Finish" button.
     * Expected: The "Checkout: Complete!" page is displayed.
     * Actual:   Nothing happens, the order is not completed. Console: "TypeError: wa.cesetRart is not a function".
     */
    test('Step 9 - Click on the "Finish" button', { annotation: { type: 'bug', description: 'BUG-27' } }, async ({ page, checkoutOverview, specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutOverview.openWith(data.customer, BACKPACK);
      const errors = specialUsers.collectPageErrors();
      await checkoutOverview.finish();
      await expect.soft(page).toHaveURL(URL_PATTERNS.checkoutComplete);
      expect.soft(errors, 'console errors').toEqual([]);
    });

    /**
     * BUG-28 | Severity: Medium | 6 Special Users › Verify the application with error_user
     * Step:     Check the product descriptions on the details pages.
     * Expected: Every details page shows the product description.
     * Actual:   The description is missing on all 6 details pages.
     */
    test('Step 10 - Check the product descriptions on the details pages', { annotation: { type: 'bug', description: 'BUG-28' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      expect(await specialUsers.detailsDescriptions(ALL)).toEqual(ALL.map((p) => p.description));
    });

    /**
     * BUG-29 | Severity: Medium | 6 Special Users › Verify the application with error_user
     * Step:     Open the Complete page (directly, because Finish does not work) and compare it with standard_user.
     * Expected: The "Generate PDF order" and "Back Home" buttons look the same as for standard_user.
     * Actual:   The "Generate PDF order" button is missing, "Back Home" is smaller (32 px instead of 54 px high) and moved.
     */
    test('Step 11 - Open the Complete page directly and compare it with standard_user', { annotation: { type: 'bug', description: 'BUG-29' } }, async ({ checkoutOverview }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      // Note from the automation: standard_user does not get this button either when the page is opened
      // directly by URL – the button only appears after a real "Finish". So BUG-29 is most likely a
      // consequence of BUG-27 (Finish does not work) + BUG-51 (the page can be opened directly).
      test.fail();
      await checkoutOverview.goto(URLS.checkoutComplete);
      await expect(checkoutOverview.completeHeader).toBeVisible();
      await expect(checkoutOverview.generatePdfButton).toBeVisible();
    });

    test('Step 12 - Click on the product images one by one', async ({ specialUsers }) => {
      expect(await specialUsers.openedDetailsNamesViaImages(ALL)).toEqual(ALL.map((p) => p.name));
    });

    /**
     * BUG-30 | Severity: Medium | 6 Special Users › Verify the application with error_user
     * Step:     Open the hidden page /inventory-long.html.
     * Expected: The 22 products work like for standard_user.
     * Actual:   Same bugs as on the Products page: sorting shows the "Sorting is broken!" alert, only 11 of 22 "Add to cart" buttons work (11 console errors).
     */
    test('Step 13 - Open the hidden page /inventory-long.html', { annotation: { type: 'bug', description: 'BUG-30' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      expect(await specialUsers.checkLongProductList()).toEqual(data.longPage.correctResult);
    });

    test('Step 14 - Compare the other pages with the standard_user baseline', async ({ visual }, testInfo) => {
      test.skip(visual.isUpdatingBaseline(testInfo), 'Only 8 Visual › Case 1 writes the baseline');
      await expectPagesToMatchBaseline(visual, user, ['products', 'cart', 'checkoutInformation']);
    });

    test('Step 15 - With Backpack and Bike Light in the cart open checkout-step-two.html directly', async ({ checkoutOverview }) => {
      await checkoutOverview.addToCart(BACKPACK, BIKE_LIGHT);
      await checkoutOverview.openDirectly();
      await expect(checkoutOverview.itemTotal).toHaveText(data.orderTotals.itemTotal);
      await expect(checkoutOverview.tax).toHaveText(data.orderTotals.tax);
      await expect(checkoutOverview.total).toHaveText(data.orderTotals.total);
    });

    test('Step 16 - Check the Dynamic Catalog pages, the About link, the footer links and the image alt texts', async ({ edgeCases }) => {
      await expectDynamicCatalogFooterAndAltTexts(edgeCases);
    });
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 4 - Verify the application with visual_user', () => {
    const user = data.users.visual;

    test.beforeEach(async ({ login }) => {
      await test.step(`Precondition: log in as "${user}"`, async () => {
        await login.loginAs(user);
      });
    });

    test('Step 1 - Log in as "visual_user"', async ({ page, productList }) => {
      await expect(page).toHaveURL(URL_PATTERNS.inventory);
      await expect(productList.inventoryList).toBeVisible();
    });

    /**
     * BUG-31 | Severity: Medium | 6 Special Users › Verify the application with visual_user
     * Step:     Check the product prices, reload the page and change the sorting.
     * Expected: The prices are the same as for standard_user (e.g. Backpack $29.99) and do not change.
     * Actual:   Every price is wrong and changes on every reload and every sort (Backpack $47.64, $57.04, $3.61, $20.45).
     */
    test('Step 2 - Check the product prices, reload the page and change the sorting', { annotation: { type: 'bug', description: 'BUG-31' } }, async ({ page, productList }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      expect.soft(await productList.displayedPrices(), 'after login').toEqual(data.correctPrices);
      await page.reload();
      expect.soft(await productList.displayedPrices(), 'after reload').toEqual(data.correctPrices);
      await productList.selectSort('Name (Z to A)');
      await productList.selectSort('Name (A to Z)');
      expect.soft(await productList.displayedPrices(), 'after sorting').toEqual(data.correctPrices);
    });

    /**
     * BUG-32 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the price format.
     * Expected: Every price has two decimals (e.g. $6.90).
     * Actual:   Some prices miss the second decimal: "$6.9", "$93.3".
     */
    test('Step 3 - Check the price format', { annotation: { type: 'bug', description: 'BUG-32' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const prices = await specialUsers.priceTextsOverRenders(data.priceFormatRenders, ['Name (Z to A)', 'Name (A to Z)']);
      expect(prices.filter((price) => !data.priceFormat.test(price))).toEqual([]);
    });

    /**
     * BUG-33 | Severity: Medium | 6 Special Users › Verify the application with visual_user
     * Step:     Select "Price (low to high)" and check the displayed prices.
     * Expected: The displayed prices are in ascending order.
     * Actual:   The list is sorted by the hidden real prices, so the displayed prices look unsorted (first item $35.47).
     */
    test('Step 4 - Select "Price (low to high)" and check the displayed prices', { annotation: { type: 'bug', description: 'BUG-33' } }, async ({ productSorting }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await productSorting.selectSort('Price (low to high)');
      const prices = await productSorting.displayedPrices();
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    });

    test('Step 5 - Open the details page of every product', async ({ specialUsers }) => {
      expect(await specialUsers.detailsNamesAndPrices(ALL)).toEqual(ALL.map((p) => ({ name: p.name, price: formatPrice(p.price) })));
    });

    /**
     * BUG-34 | Severity: Medium | 6 Special Users › Verify the application with visual_user
     * Step:     Open the cart and compare the prices with the Products page.
     * Expected: The prices in the cart match the Products page.
     * Actual:   The cart shows different (the real) prices, e.g. Backpack $29.99 vs $57.04 on the list.
     */
    test('Step 6 - Open the cart and compare the prices with the Products page', { annotation: { type: 'bug', description: 'BUG-34' } }, async ({ page, productList, cart }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const listPrice = await productList.card(BACKPACK).price.textContent();
      await productList.addToCart(BACKPACK);
      await productList.openCart();
      // Wait for the cart page: the Products page has a Backpack card with a price, too.
      await expect(page).toHaveURL(URL_PATTERNS.cart);
      await expect(cart.item(BACKPACK).price).toHaveText(listPrice ?? '');
    });

    /**
     * BUG-35 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the product images.
     * Expected: Every product shows its own, correct image.
     * Actual:   Sauce Labs Backpack shows a wrong image (dog photo, sl-404.jpg).
     */
    test('Step 7 - Check the product images', { annotation: { type: 'bug', description: 'BUG-35' } }, async ({ productList }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const sources = await productList.imageSources();
      ALL.forEach((product, i) => expect.soft(sources[i], product.name).toContain(product.image));
    });

    /**
     * BUG-36 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     */
    test('Step 8 - Check the position of the cart icon', { annotation: { type: 'bug', description: 'BUG-36' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const position = await specialUsers.cartIconPosition();
      expect.soft(position.right, 'distance from the right edge').toBeLessThanOrEqual(data.cartIcon.maxDistanceFromRightEdge);
      expect.soft(position.top, 'distance from the top').toBeLessThanOrEqual(data.cartIcon.maxTop);
    });

    /**
     * BUG-37 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the alignment of the product names.
     * Expected: Every product name is left-aligned.
     * Actual:   "Sauce Labs Bolt T-Shirt" and "Sauce Labs Fleece Jacket" are right-aligned.
     */
    test('Step 9 - Check the alignment of the product names', { annotation: { type: 'bug', description: 'BUG-37' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const rightAligned = (await specialUsers.productNameAlignments()).filter((n) => n.textAlign === 'right');
      expect(rightAligned).toEqual([]);
    });

    /**
     * BUG-38 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the alignment of the "Add to cart" buttons.
     * Expected: Every button is aligned inside its product card.
     * Actual:   The button of "Test.allTheThings() T-Shirt (Red)" sticks out of the card on the right.
     */
    test('Step 10 - Check the alignment of the "Add to cart" buttons', { annotation: { type: 'bug', description: 'BUG-38' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      expect(await specialUsers.buttonsOutsideTheirCard(ALL)).toEqual([]);
    });

    test('Step 11 - Complete an order', async ({ page, checkoutOverview }) => {
      await checkoutOverview.openWith(data.customer, BACKPACK, BIKE_LIGHT);
      await expect(checkoutOverview.total).toHaveText(data.orderTotals.total);
      await checkoutOverview.finish();
      await expect(page).toHaveURL(URL_PATTERNS.checkoutComplete);
    });

    /**
     * BUG-39 | Severity: Medium | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the "Checkout" button on the Cart page.
     * Expected: The button is below the cart list, on the right.
     * Actual:   The button is moved to the very top of the page (y = 0), into the header.
     */
    test('Step 12 - Check the position of the "Checkout" button on the Cart page', { annotation: { type: 'bug', description: 'BUG-39' } }, async ({ cart, specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await cart.addToCart(BACKPACK);
      await cart.openCart();
      expect(await specialUsers.isCheckoutButtonBelowCartList()).toBe(true);
    });

    test('Step 13 - Click on the product images one by one', async ({ specialUsers }) => {
      expect(await specialUsers.openedDetailsNamesViaImages(ALL)).toEqual(ALL.map((p) => p.name));
    });

    test('Step 14 - Complete an order and click on "Generate PDF order"', async ({ checkoutOverview, edgeCases }) => {
      // The list shows random prices (BUG-31), but the receipt must contain the real ones.
      await checkoutOverview.placeOrder(data.customer, BACKPACK, BIKE_LIGHT);
      const receipt = await edgeCases.downloadPdfReceipt(checkoutOverview.generatePdfButton);
      for (const line of data.pdfLines.visual) {
        expect.soft(receipt.lines, `receipt line "${line}"`).toContain(line);
      }
    });

    /**
     * BUG-40 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Open the hidden page /inventory-long.html.
     * Expected: The page looks like for standard_user.
     * Actual:   Same visual bugs: random prices, wrong Backpack image, misplaced cart icon; the 3rd and 4th names are right-aligned and the button of the 6th item (Bolt T-Shirt (XL)) sticks out – the bugs follow the list position, not the product.
     */
    test('Step 15 - Open the hidden page /inventory-long.html', { annotation: { type: 'bug', description: 'BUG-40' } }, async ({ specialUsers }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await specialUsers.openLongProducts();
      expect.soft(await specialUsers.brokenImageCount(), 'broken images').toBe(0);
      const rightAligned = (await specialUsers.productNameAlignments()).filter((n) => n.textAlign === 'right');
      expect.soft(rightAligned, 'right-aligned product names').toEqual([]);
    });

    /**
     * BUG-36 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     */
    test('Step 16 - Compare the other pages with the standard_user baseline', { annotation: { type: 'bug', description: 'BUG-36' } }, async ({ visual }, testInfo) => {
      test.skip(visual.isUpdatingBaseline(testInfo), 'Only 8 Visual › Case 1 writes the baseline');
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      // The page-by-page comparison of visual_user is in 8 Visual › Case 3.
      test.fail();
      await expectPagesToMatchBaseline(visual, user, ['productDetails']);
    });

    test('Step 17 - With Backpack and Bike Light in the cart open checkout-step-two.html directly', async ({ checkoutOverview }) => {
      await checkoutOverview.addToCart(BACKPACK, BIKE_LIGHT);
      await checkoutOverview.openDirectly();
      await expect(checkoutOverview.itemTotal).toHaveText(data.orderTotals.itemTotal);
      await expect(checkoutOverview.tax).toHaveText(data.orderTotals.tax);
      await expect(checkoutOverview.total).toHaveText(data.orderTotals.total);
    });

    test('Step 18 - Check the Dynamic Catalog pages, the About link, the footer links and the image alt texts', async ({ edgeCases }) => {
      await expectDynamicCatalogFooterAndAltTexts(edgeCases);
    });
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 5 - Verify that carts are separated between users', () => {
    const addable = [PRODUCTS.backpack, PRODUCTS.bikeLight, PRODUCTS.onesie];

    test('Step 1 - Log in as "error_user", add products to the cart, log out without ordering', async ({ page, login }) => {
      await login.loginAs(data.users.error);
      await login.addToCart(...addable);
      await expect(login.cartBadge).toHaveText(String(addable.length));
      await login.logout();
      await expect(page).toHaveURL(URL_PATTERNS.login);
    });

    /**
     * BUG-41 | Severity: Critical | 6 Special Users › Verify that carts are separated between users
     * Step:     Log in as "visual_user" and check the cart.
     * Expected: The cart of visual_user is empty.
     * Actual:   The cart contains the 3 products of error_user (badge 3) – logout does not clear the cart.
     */
    test('Step 2 - Log in as "visual_user" and check the cart', { annotation: { type: 'bug', description: 'BUG-41' } }, async ({ login, cart }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await login.loginAs(data.users.error);
      await login.addToCart(...addable);
      await login.logout();
      await login.loginAs(data.users.visual);
      await expect.soft(login.cartBadge).toBeHidden();
      await cart.openCart();
      // Sync point first (the Cart page is rendered), only then the negative check "0 items".
      await expect(cart.title).toHaveText('Your Cart');
      await expect(cart.cartItems).toHaveCount(0);
    });
  });
});
