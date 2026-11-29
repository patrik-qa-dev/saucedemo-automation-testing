import { test, expect } from '@fixtures';
import { URLS, URL_PATTERNS, formatPrice } from '@data/common.data';
import { edgeCasesData as data } from '@data/edge-cases.data';

/*
 * 7 Edge Cases & Extras – logged in as standard_user (saved session of the setup project).
 * Cases with known bugs are split into one test per step, so every bug is one test.fail() test.
 */
const ALL = data.products;
const [BACKPACK, BIKE_LIGHT] = data.pdf.products;

test.describe('7 Edge Cases', () => {
  // ------------------------------------------------------------------------------------------
  test.describe('Case 1 - Verify the details page of every product', () => {
    test('Step 1 - Open the details page of all 6 products one by one', async ({ productList }) => {
      for (const product of ALL) {
        await test.step(product.name, async () => {
          await productList.openProducts();
          await productList.openDetails(product);
          await expect(productList.detailsName).toHaveText(product.name);
          await expect(productList.detailsDescription).toHaveText(product.description);
          await expect(productList.detailsPrice).toHaveText(formatPrice(product.price));
          await expect(productList.detailsImage(product)).toHaveAttribute('src', new RegExp(product.image));
        });
      }
    });

    test('Step 2 - On every details page click on "Add to cart", then on "Remove"', async ({ productList }) => {
      for (const product of ALL) {
        await test.step(product.name, async () => {
          await productList.openProductDetailsById(product.id);
          await productList.addToCartOnDetails();
          await expect(productList.cartBadge).toHaveText('1');
          await productList.removeOnDetails();
          await expect(productList.cartBadge).toBeHidden();
        });
      }
    });
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 2 - Verify the Dynamic Catalog pages', () => {
    test.beforeEach(async ({ edgeCases }) => {
      await edgeCases.openProducts();
    });

    test('Step 1 - Open the menu and click on "Dynamic Catalog"', async ({ edgeCases }) => {
      await edgeCases.openDynamicCatalogMenu();
      await expect(edgeCases.dynamicCatalogSubmenu.getByRole('button')).toHaveText(data.dynamicCatalog.subItems);
    });

    test('Step 2 - Open "Lazy Load" and scroll to the bottom', async ({ edgeCases }) => {
      await edgeCases.openLazyLoad();
      await expect(edgeCases.lazyLoadProductNames.first()).toBeVisible();
      const loadedBefore = await edgeCases.lazyLoadProductNames.count();
      await edgeCases.scrollLazyLoadToBottom();
      // expect.poll() repeats the function until the assertion passes (or the timeout is reached).
      await expect.poll(() => edgeCases.lazyLoadProductNames.count(), { timeout: 10_000 }).toBeGreaterThan(loadedBefore);
    });

    test('Step 3 - Open "Spinner"', async ({ edgeCases }) => {
      await edgeCases.openSpinner();
      await expect(edgeCases.spinner).toBeVisible();
      await expect(edgeCases.spinnerProducts).toHaveCount(data.dynamicCatalog.spinnerProductCount, { timeout: 10_000 });
      await expect(edgeCases.spinner).toBeHidden();
    });

    test('Step 4 - Open "Slider" and click on the dots', async ({ edgeCases }) => {
      await edgeCases.openSlider();
      const firstName = (await edgeCases.sliderProductName.textContent()) ?? '';
      await test.step('The slider changes automatically', async () => {
        await expect(edgeCases.sliderProductName).not.toHaveText(firstName, { timeout: data.dynamicCatalog.sliderAutoAdvanceTimeoutMs });
      });
      for (const [index, name] of data.dynamicCatalog.sliderOrder.entries()) {
        await test.step(`Dot ${index} shows "${name}"`, async () => {
          await edgeCases.clickSliderDot(index);
          await expect(edgeCases.sliderProductName).toHaveText(name);
        });
      }
    });
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 3 - Verify the links and basic accessibility', () => {
    test.beforeEach(async ({ edgeCases }) => {
      await edgeCases.openProducts();
    });

    test('Step 1 - Check the footer and the "About" menu item', async ({ edgeCases }) => {
      for (const link of data.footerLinks) {
        await expect(edgeCases.footerLink(link.name)).toHaveAttribute('href', link.href);
        await expect(edgeCases.footerLink(link.name)).toHaveAttribute('target', '_blank');
      }
      await expect(edgeCases.aboutLink).toHaveAttribute('href', data.aboutUrl);
    });

    /**
     * BUG-42 | Severity: Low | 7 Edge Cases › Verify the links and basic accessibility
     * Step:     Check the "Terms of Service | Privacy Policy" text in the footer.
     * Expected: They are links to the documents.
     * Actual:   They are plain text, not links.
     */
    test('Step 2 - Check the "Terms of Service | Privacy Policy" text in the footer', { annotation: { type: 'bug', description: 'BUG-42' } }, async ({ edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      for (const name of data.legalLinks) {
        await expect.soft(edgeCases.footerLink(name)).toBeVisible();
      }
    });

    test('Step 3 - Check the alt texts of the images and the names of the buttons', async ({ edgeCases }) => {
      expect(await edgeCases.imagesWithoutAltText()).toEqual([]);
      expect(await edgeCases.buttonsWithoutName()).toEqual([]);
    });

    /**
     * BUG-43 | Severity: Low | 7 Edge Cases › Verify the links and basic accessibility
     * Step:     Check the page headings.
     * Expected: Every page has one <h1> heading.
     * Actual:   There is no <h1> on the pages.
     */
    test('Step 4 - Check the page headings', { annotation: { type: 'bug', description: 'BUG-43' } }, async ({ edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const counts = await edgeCases.mainHeadingCounts([URLS.inventory, URLS.productDetails(BACKPACK.id), URLS.cart, URLS.checkoutStepOne]);
      for (const [path, count] of Object.entries(counts)) {
        expect.soft(count, `<h1> headings on ${path}`).toBe(1);
      }
    });
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 4 - Verify a non-existent product', () => {
    /**
     * BUG-44 | Severity: Medium | 7 Edge Cases › Verify a non-existent product
     * Step:     Open https://www.saucedemo.com/inventory-item.html?id=99
     * Expected: An error page is shown and the product cannot be bought.
     * Actual:   An "ITEM NOT FOUND" page with the price "$√-1" and an active "Add to cart" button is shown.
     */
    test('Step 1 - Open https://www.saucedemo.com/inventory-item.html?id=99', { annotation: { type: 'bug', description: 'BUG-44' } }, async ({ productList, edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await edgeCases.openNonExistentProduct(data.nonExistentProductId);
      await expect(productList.detailsName).toBeVisible();
      await expect(productList.detailsAddToCartButton).toBeHidden();
    });

    /**
     * BUG-45 | Severity: Critical | 7 Edge Cases › Verify a non-existent product
     * Step:     Click on "Add to cart", open the cart and continue to the Overview.
     * Expected: The non-existent product cannot be added to the cart.
     * Actual:   The badge shows 1 but the cart is empty, and the Checkout Overview page turns completely blank. Console: "TypeError: Cannot read properties of undefined (reading 'price')".
     */
    test('Step 2 - Click on "Add to cart", open the cart and continue to the Overview', { annotation: { type: 'bug', description: 'BUG-45' } }, async ({ productList, edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await edgeCases.openNonExistentProduct(data.nonExistentProductId);
      await productList.addToCartOnDetails();
      await expect(productList.cartBadge).toBeHidden();
    });
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 5 - Verify checkout edge cases', () => {
    /**
     * BUG-46 | Severity: High | 7 Edge Cases › Verify checkout edge cases
     * Step:     With an empty cart click on "Checkout" and complete the order.
     * Expected: An empty cart cannot be ordered.
     * Actual:   The order is completed with a $0 total and "Thank you for your order!".
     */
    test('Step 1 - With an empty cart click on "Checkout" and complete the order', { annotation: { type: 'bug', description: 'BUG-46' } }, async ({ cart, checkoutInformation, checkoutOverview }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await cart.openProducts();
      await cart.openCart();
      await expect(cart.cartItems).toHaveCount(0);
      await cart.checkout();
      await checkoutInformation.submitCustomer(data.customer);
      await checkoutOverview.finishAndWaitForResult();
      await expect(checkoutOverview.completeHeader).toBeHidden();
    });

    /**
     * BUG-47 | Severity: Low | 7 Edge Cases › Verify checkout edge cases
     * Step:     Check the totals of the empty order.
     * Expected: Both totals use the same format ($0.00).
     * Actual:   "Item total: $0" and "Total: $0.00" use different formats.
     */
    test('Step 2 - Check the totals of the empty order', { annotation: { type: 'bug', description: 'BUG-47' } }, async ({ cart, checkoutInformation, checkoutOverview }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await cart.openProducts();
      await cart.openCart();
      await cart.checkout();
      await checkoutInformation.submitCustomer(data.customer);
      await expect.soft(checkoutOverview.itemTotal).toHaveText(data.emptyCartTotals.itemTotal);
      await expect.soft(checkoutOverview.total).toHaveText(data.emptyCartTotals.total);
    });

    /**
     * BUG-48 | Severity: Medium | 7 Edge Cases › Verify checkout edge cases
     * Step:     Enter only spaces in First Name, Last Name and Zip/Postal Code, then click on "Continue".
     * Expected: An error message is displayed.
     * Actual:   No error, the Overview page opens.
     */
    test('Step 3 - Enter only spaces in the fields, then click on "Continue"', { annotation: { type: 'bug', description: 'BUG-48' } }, async ({ checkoutInformation }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutInformation.openWith(BACKPACK);
      await checkoutInformation.submitCustomer(data.spacesCustomer);
      await expect(checkoutInformation.errorMessage).toBeVisible();
    });

    /**
     * BUG-49 | Severity: Low | 7 Edge Cases › Verify checkout edge cases
     * Step:     Enter 300 characters in the names and 100 digits in the Zip/Postal Code, then click on "Continue".
     * Expected: The fields have a reasonable length limit.
     * Actual:   No limit, the Overview page opens.
     */
    test('Step 4 - Enter 300 characters in the names and 100 digits in the Zip/Postal Code', { annotation: { type: 'bug', description: 'BUG-49' } }, async ({ checkoutInformation }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutInformation.openWith(BACKPACK);
      await checkoutInformation.fillCustomer({ firstName: data.longInput.name, lastName: data.longInput.name, postalCode: data.longInput.postalCode });
      for (const input of [checkoutInformation.firstNameInput, checkoutInformation.lastNameInput, checkoutInformation.postalCodeInput]) {
        const length = (await input.inputValue()).length;
        expect.soft(length, 'accepted characters').toBeLessThanOrEqual(data.maxFieldLength);
      }
    });

    test('Step 5 - Enter "<script>alert(1)</script>" as First Name and continue', async ({ page, checkoutInformation, edgeCases }) => {
      const dialogs = edgeCases.collectDialogs();
      await checkoutInformation.openWith(BACKPACK);
      await checkoutInformation.submitCustomer({ ...data.customer, firstName: data.xssInput });
      await expect(page).toHaveURL(URL_PATTERNS.checkoutStepTwo);
      expect(dialogs, 'executed alert() calls').toEqual([]);
    });

    /**
     * BUG-44 | Severity: Medium | 7 Edge Cases › Verify a non-existent product
     * Step:     Open https://www.saucedemo.com/inventory-item.html?id=99
     * Expected: An error page is shown and the product cannot be bought.
     * Actual:   An "ITEM NOT FOUND" page with the price "$√-1" and an active "Add to cart" button is shown.
     */
    test('Step 6 - Repeat the edge cases of this case and Case 4 with every special user', { annotation: { type: 'bug', description: 'BUG-44' } }, async ({ login, productList, edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      for (const user of data.specialUsers) {
        await test.step(user, async () => {
          await login.switchUser(user);
          await edgeCases.openNonExistentProduct(data.nonExistentProductId);
          await expect(productList.detailsName).toBeVisible();
          await expect.soft(productList.detailsAddToCartButton, user).toBeHidden({ timeout: 1_000 });
        });
      }
    });
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 6 - Verify direct URL access to the checkout steps', () => {
    /**
     * BUG-50 | Severity: High | 7 Edge Cases › Verify direct URL access to the checkout steps
     * Step:     With products in the cart open checkout-step-two.html directly, without entering customer data.
     * Expected: The user is redirected to "Checkout: Your Information".
     * Actual:   The Overview page opens and the order can be finished without any customer data – with every user.
     */
    test('Step 1 - With products in the cart open checkout-step-two.html directly, without entering customer data', { annotation: { type: 'bug', description: 'BUG-50' } }, async ({ page, checkoutOverview }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutOverview.addProductsFromInventory(BACKPACK);
      await checkoutOverview.openDirectly();
      await expect(page).toHaveURL(URL_PATTERNS.checkoutStepOne);
    });

    /**
     * BUG-51 | Severity: Medium | 7 Edge Cases › Verify direct URL access to the checkout steps
     * Step:     Open checkout-complete.html directly.
     * Expected: No confirmation is shown without an order.
     * Actual:   "Thank you for your order!" is shown although no order was placed.
     */
    test('Step 2 - Open checkout-complete.html directly', { annotation: { type: 'bug', description: 'BUG-51' } }, async ({ checkoutOverview }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutOverview.goto(URLS.checkoutComplete);
      await expect(checkoutOverview.footer).toBeVisible();
      await expect(checkoutOverview.completeHeader).toBeHidden();
    });
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 7 - Verify the "Generate PDF order" button', () => {
    // A time zone that is not UTC, so a UTC/local time mix-up becomes visible (BUG-52).
    test.use({ timezoneId: data.pdf.timezoneId, acceptDownloads: true });

    test('Step 1 - Complete an order with Backpack and Bike Light and click on "Generate PDF order"', async ({ checkoutOverview, edgeCases }) => {
      await checkoutOverview.placeOrder(data.customer, BACKPACK, BIKE_LIGHT);
      const receipt = await edgeCases.downloadPdfReceipt(checkoutOverview.generatePdfButton);
      expect(receipt.fileName).toMatch(data.pdf.fileNamePattern);
      for (const line of data.pdf.expectedLines) {
        expect.soft(receipt.lines, `receipt line "${line}"`).toContain(line);
      }
    });

    /**
     * BUG-52 | Severity: Low | 7 Edge Cases › Verify the "Generate PDF order" button
     * Step:     Compare the file name with the order date in the PDF.
     * Expected: Both use the same (local) time.
     * Actual:   The file name "swag-labs-order-2026-11-28_21-42-00.pdf" uses UTC, the receipt shows the local time "10:42 PM".
     */
    test('Step 2 - Compare the file name with the order date in the PDF', { annotation: { type: 'bug', description: 'BUG-52' } }, async ({ checkoutOverview, edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutOverview.placeOrder(data.customer, BACKPACK, BIKE_LIGHT);
      const receipt = await edgeCases.downloadPdfReceipt(checkoutOverview.generatePdfButton);
      const fileTime = edgeCases.timeInFileName(receipt.fileName);
      const receiptTime = edgeCases.timeInReceipt(receipt.lines);
      test.info().annotations.push({ type: 'measured', description: `file name ${fileTime}, receipt ${receiptTime}` });
      expect(receiptTime).not.toBe('');
      expect(fileTime).toBe(receiptTime);
    });

    /**
     * BUG-53 | Severity: Low | 7 Edge Cases › Verify the "Generate PDF order" button
     * Step:     Generate the PDF for an order placed via the direct URL (no customer data).
     * Expected: The receipt contains the "Ship to" data.
     * Actual:   The "Ship to" section is missing from the receipt.
     */
    test('Step 3 - Generate the PDF for an order placed via the direct URL (no customer data)', { annotation: { type: 'bug', description: 'BUG-53' } }, async ({ checkoutOverview, edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutOverview.addProductsFromInventory(BACKPACK);
      await checkoutOverview.openDirectly();
      await checkoutOverview.finish();
      const receipt = await edgeCases.downloadPdfReceipt(checkoutOverview.generatePdfButton);
      expect(receipt.lines).toContain(data.pdf.shipToHeading);
    });

    /**
     * BUG-54 | Severity: Low | 7 Edge Cases › Verify the "Generate PDF order" button
     * Step:     Generate the PDF for an empty order.
     * Expected: No receipt, because an empty cart cannot be ordered.
     * Actual:   A receipt with no items and $0.00 totals is generated.
     */
    test('Step 4 - Generate the PDF for an empty order', { annotation: { type: 'bug', description: 'BUG-54' } }, async ({ cart, checkoutInformation, checkoutOverview }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await cart.openProducts();
      await cart.openCart();
      await cart.checkout();
      await checkoutInformation.submitCustomer(data.customer);
      await checkoutOverview.finishAndWaitForResult();
      await expect(checkoutOverview.generatePdfButton).toBeHidden();
    });
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 8 - Verify the hidden page /inventory-long.html (not linked anywhere, found in the app code)', () => {
    const variantNames = data.longPage.variants.map((v) => v.name);
    const variantSlugs = data.longPage.variants.map((v) => v.slug);

    test('Step 1 - Open https://www.saucedemo.com/inventory-long.html', async ({ page, edgeCases }) => {
      await edgeCases.openLongProducts();
      await expect(page).toHaveURL(URL_PATTERNS.inventoryLong);
      await expect(edgeCases.productNames).toHaveCount(data.longPage.productCount);
    });

    /**
     * BUG-55 | Severity: Low | 7 Edge Cases › Verify the hidden page /inventory-long.html (not linked anywhere, found in the app code)
     * Step:     Check the product names.
     * Expected: Every product is listed once.
     * Actual:   "Test.allTheThings() T-Shirt (Red) (L)" is listed twice (and the two share one button id).
     */
    test('Step 2 - Check the product names', { annotation: { type: 'bug', description: 'BUG-55' } }, async ({ edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      const names = await edgeCases.longPageProductNames();
      const listedTwice = names.filter((name, i) => names.indexOf(name) !== i);
      expect(listedTwice).toEqual([]);
    });

    /**
     * BUG-56 | Severity: Medium | 7 Edge Cases › Verify the hidden page /inventory-long.html (not linked anywhere, found in the app code)
     * Step:     Click on the name of a size variant, e.g. "Sauce Labs Fleece Jacket (M)".
     * Expected: The details page of the variant opens.
     * Actual:   "ITEM NOT FOUND" ($√-1) opens (id=7).
     */
    test('Step 3 - Click on the name of a size variant', { annotation: { type: 'bug', description: 'BUG-56' } }, async ({ edgeCases, productList }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await edgeCases.openLongProductDetails(data.longPage.sizeVariant);
      await expect(productList.detailsName).toHaveText(data.longPage.sizeVariant);
    });

    /**
     * BUG-57 | Severity: High | 7 Edge Cases › Verify the hidden page /inventory-long.html (not linked anywhere, found in the app code)
     * Step:     Add size variants to the cart and open the cart.
     * Expected: The variants are listed in the cart.
     * Actual:   The badge shows 3 but the cart page is empty.
     */
    test('Step 4 - Add size variants to the cart and open the cart', { annotation: { type: 'bug', description: 'BUG-57' } }, async ({ page, edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await edgeCases.addLongVariantsToCart(variantSlugs);
      await expect(edgeCases.cartBadge).toHaveText(String(variantSlugs.length));
      await edgeCases.openCart();
      await expect(page).toHaveURL(URL_PATTERNS.cart);
      await expect(edgeCases.productNames).toHaveText(variantNames);
    });

    /**
     * BUG-58 | Severity: Critical | 7 Edge Cases › Verify the hidden page /inventory-long.html (not linked anywhere, found in the app code)
     * Step:     Continue to the Checkout Overview.
     * Expected: The Overview lists the variants with the correct totals.
     * Actual:   The Overview page is completely blank.
     */
    test('Step 5 - Continue to the Checkout Overview', { annotation: { type: 'bug', description: 'BUG-58' } }, async ({ page, edgeCases, cart, checkoutInformation, checkoutOverview }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await edgeCases.addLongVariantsToCart(variantSlugs);
      await edgeCases.openCart();
      await cart.checkout();
      await checkoutInformation.submitCustomer(data.customer);
      await expect(page).toHaveURL(URL_PATTERNS.checkoutStepTwo);
      await expect(checkoutOverview.productNames).toHaveText(variantNames);
    });

    /**
     * BUG-59 | Severity: Low | 7 Edge Cases › Verify the hidden page /inventory-long.html (not linked anywhere, found in the app code)
     * Step:     Open a product and click on "Back to products".
     * Expected: The user returns to the long list.
     * Actual:   The user is sent to /inventory.html (the normal list).
     */
    test('Step 6 - Open a product and click on "Back to products"', { annotation: { type: 'bug', description: 'BUG-59' } }, async ({ page, edgeCases, productList }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await edgeCases.openLongProductDetails(BACKPACK.name);
      await productList.backToProducts();
      await expect(page).toHaveURL(URL_PATTERNS.inventoryLong);
    });
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 9 - Verify navigation, session and keyboard handling', () => {
    /**
     * BUG-60 | Severity: Medium | 7 Edge Cases › Verify navigation, session and keyboard handling
     * Step:     Open an unknown URL, e.g. https://www.saucedemo.com/valami-nem-letezo-oldal
     * Expected: A 404 page with a link back is shown.
     * Actual:   A completely blank white page is shown.
     */
    test('Step 1 - Open an unknown URL', { annotation: { type: 'bug', description: 'BUG-60' } }, async ({ page, edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await edgeCases.goto(data.unknownUrl);
      await expect(page.getByRole('link').first()).toBeVisible();
    });

    test('Step 2 - Click on the product images one by one', async ({ specialUsers }) => {
      expect(await specialUsers.openedDetailsNamesViaImages(ALL)).toEqual(ALL.map((p) => p.name));
    });

    test('Step 3 - Reload the Cart page with a product in the cart', async ({ page, cart }) => {
      await cart.addProductsFromInventory(BACKPACK);
      await cart.openCart();
      await page.reload();
      await expect(cart.productNames).toHaveText([BACKPACK.name]);
    });

    /**
     * BUG-61 | Severity: Medium | 7 Edge Cases › Verify navigation, session and keyboard handling
     * Step:     Check the expiry of the session cookie while using the site.
     * Expected: The session is extended while the user is active.
     * Actual:   The session always expires 10 minutes after login, even during activity (the expiry is not renewed).
     */
    test('Step 4 - Check the expiry of the session cookie while using the site', { annotation: { type: 'bug', description: 'BUG-61' } }, async ({ page, edgeCases, cart }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await edgeCases.openProducts();
      const before = await edgeCases.sessionCookieExpiry();
      // A short pause, then some activity: a renewed expiry would be later than the first one.
      await page.waitForTimeout(data.sessionActivityWaitMs);
      await cart.openCart();
      await cart.continueShopping();
      const after = await edgeCases.sessionCookieExpiry();
      test.info().annotations.push({ type: 'measured', description: `expiry before ${before}, after ${after}` });
      expect(after).toBeGreaterThan(before);
    });

    test('Step 5 - Delete the session (simulated expiry) and click on a link', async ({ page, edgeCases, login }) => {
      await edgeCases.openProducts();
      await page.context().clearCookies();
      await edgeCases.openCart();
      await expect(page).toHaveURL(URL_PATTERNS.login);
      await expect(login.errorMessage).toHaveText(data.loggedOutError);
    });

    /**
     * BUG-62 | Severity: Medium | 7 Edge Cases › Verify navigation, session and keyboard handling
     * Step:     After the session expired, check the cart.
     * Expected: The cart is cleared with the session.
     * Actual:   The cart stays in the browser and is inherited by the next user.
     */
    test('Step 6 - After the session expired, check the cart', { annotation: { type: 'bug', description: 'BUG-62' } }, async ({ page, edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await edgeCases.addProductsFromInventory(BACKPACK);
      await page.context().clearCookies();
      await edgeCases.openCart();
      await expect(page).toHaveURL(URL_PATTERNS.login);
      expect(await edgeCases.cartInLocalStorage()).toEqual([]);
    });

    test('Step 7 - On the checkout form trigger an error and click on its "X"', async ({ checkoutInformation }) => {
      await checkoutInformation.openWith(BACKPACK);
      await checkoutInformation.continue();
      await expect(checkoutInformation.errorMessage).toBeVisible();
      await expect(checkoutInformation.errorIcons).not.toHaveCount(0);
      await checkoutInformation.errorCloseButton.click();
      await expect(checkoutInformation.errorMessage).toBeHidden();
      await expect(checkoutInformation.errorIcons).toHaveCount(0);
    });

    test('Step 8 - Open the side menu and press Escape', async ({ page, edgeCases }) => {
      await edgeCases.openProducts();
      await edgeCases.openMenu();
      await page.keyboard.press('Escape');
      await expect(edgeCases.menuPanel).toHaveAttribute('aria-hidden', 'true');
    });

    /**
     * BUG-63 | Severity: Low | 7 Edge Cases › Verify navigation, session and keyboard handling
     * Step:     Use Tab to reach "Add to cart" and press Enter.
     * Expected: The product is added and the focus stays on the button.
     * Actual:   The product is added, but the keyboard focus is lost (jumps to the page body).
     */
    test('Step 9 - Use Tab to reach "Add to cart" and press Enter', { annotation: { type: 'bug', description: 'BUG-63' } }, async ({ page, edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await edgeCases.openProducts();
      // focus() puts the keyboard focus on the button, like reaching it with Tab.
      await edgeCases.addToCartButton(BACKPACK).focus();
      await page.keyboard.press('Enter');
      await expect(edgeCases.cartBadge).toHaveText('1');
      expect(await edgeCases.focusedTestId()).toBe(`remove-${BACKPACK.slug}`);
    });

    /**
     * BUG-64 | Severity: Low | 7 Edge Cases › Verify navigation, session and keyboard handling
     * Step:     Tab through the login form.
     * Expected: The focused field is visibly highlighted.
     * Actual:   The order is correct (Username → Password → Login) and Enter submits, but there is no visible focus indicator.
     */
    test('Step 10 - Tab through the login form', { annotation: { type: 'bug', description: 'BUG-64' } }, async ({ page, edgeCases, login }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await page.context().clearCookies();
      await login.open();
      const unfocused = await edgeCases.focusRelevantStyle(login.usernameInput);
      expect.soft(await edgeCases.tabOrder(data.loginTabOrder.length), 'Tab order').toEqual([...data.loginTabOrder]);
      await login.usernameInput.focus();
      const focused = await edgeCases.focusRelevantStyle(login.usernameInput);
      test.info().annotations.push({ type: 'measured', description: `focused: ${focused}` });
      expect(focused, 'the focused field looks different').not.toBe(unfocused);
    });
  });
});
