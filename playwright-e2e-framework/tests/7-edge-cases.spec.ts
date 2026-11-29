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
     * BUG-39 | Severity: Low | 7 Edge Cases › Verify the links and basic accessibility
     * Step:     Check the "Terms of Service
     * Expected: Privacy Policy" text in the footer.
     * Actual:   They are links to the documents. | They are plain text, not links.
     */
    test('Step 2 - Check the "Terms of Service | Privacy Policy" text in the footer', { annotation: { type: 'bug', description: 'BUG-39' } }, async ({ edgeCases }) => {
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
     * BUG-40 | Severity: Low | 7 Edge Cases › Verify the links and basic accessibility
     * Step:     Check the page headings.
     * Expected: Every page has one <h1> heading.
     * Actual:   There is no <h1> on the pages.
     */
    test('Step 4 - Check the page headings', { annotation: { type: 'bug', description: 'BUG-40' } }, async ({ edgeCases }) => {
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
     * BUG-41 | Severity: Medium | 7 Edge Cases › Verify a non-existent product
     * Step:     Open https://www.saucedemo.com/inventory-item.html?id=99
     * Expected: An error page is shown and the product cannot be bought.
     * Actual:   An "ITEM NOT FOUND" page with the price "$√-1" and an active "Add to cart" button is shown.
     */
    test('Step 1 - Open /inventory-item.html?id=99', { annotation: { type: 'bug', description: 'BUG-41' } }, async ({ productList, edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await edgeCases.openNonExistentProduct(data.nonExistentProductId);
      await expect(productList.detailsName).toBeVisible();
      await expect(productList.detailsAddToCartButton).toBeHidden();
    });

    /**
     * BUG-42 | Severity: Critical | 7 Edge Cases › Verify a non-existent product
     * Step:     Click on "Add to cart", open the cart and continue to the Overview.
     * Expected: The non-existent product cannot be added to the cart.
     * Actual:   The badge shows 1 but the cart is empty, and the Checkout Overview page turns completely blank. Console: "TypeError: Cannot read properties of undefined (reading 'price')".
     */
    test('Step 2 - Click on "Add to cart", open the cart and continue to the Overview', { annotation: { type: 'bug', description: 'BUG-42' } }, async ({ productList, edgeCases }) => {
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
     * BUG-43 | Severity: High | 7 Edge Cases › Verify checkout edge cases
     * Step:     With an empty cart click on "Checkout" and complete the order.
     * Expected: An empty cart cannot be ordered.
     * Actual:   The order is completed with a $0 total and "Thank you for your order!".
     */
    test('Step 1 - With an empty cart click on "Checkout" and complete the order', { annotation: { type: 'bug', description: 'BUG-43' } }, async ({ cart, checkoutInformation, checkoutOverview }) => {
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
     * BUG-44 | Severity: Low | 7 Edge Cases › Verify checkout edge cases
     * Step:     Check the totals of the empty order.
     * Expected: Both totals use the same format ($0.00).
     * Actual:   "Item total: $0" and "Total: $0.00" use different formats.
     */
    test('Step 2 - Check the totals of the empty order', { annotation: { type: 'bug', description: 'BUG-44' } }, async ({ cart, checkoutInformation, checkoutOverview }) => {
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
     * BUG-45 | Severity: Medium | 7 Edge Cases › Verify checkout edge cases
     * Step:     Enter only spaces in First Name, Last Name and Zip/Postal Code, then click on "Continue".
     * Expected: An error message is displayed.
     * Actual:   No error, the Overview page opens.
     */
    test('Step 3 - Enter only spaces in the fields, then click on "Continue"', { annotation: { type: 'bug', description: 'BUG-45' } }, async ({ checkoutInformation }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutInformation.openWith(BACKPACK);
      await checkoutInformation.submitCustomer(data.spacesCustomer);
      await expect(checkoutInformation.errorMessage).toBeVisible();
    });

    /**
     * BUG-46 | Severity: Low | 7 Edge Cases › Verify checkout edge cases
     * Step:     Enter 300 characters in the names and 100 digits in the Zip/Postal Code, then click on "Continue".
     * Expected: The fields have a reasonable length limit.
     * Actual:   No limit, the Overview page opens.
     */
    test('Step 4 - Enter 300 characters in the names and 100 digits in the Zip/Postal Code', { annotation: { type: 'bug', description: 'BUG-46' } }, async ({ checkoutInformation }) => {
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
     * BUG-41 | Severity: Medium | 7 Edge Cases › Verify a non-existent product
     * Step:     Open https://www.saucedemo.com/inventory-item.html?id=99
     * Expected: An error page is shown and the product cannot be bought.
     * Actual:   An "ITEM NOT FOUND" page with the price "$√-1" and an active "Add to cart" button is shown.
     */
    test('Step 6 - Repeat the edge cases of this case and Case 4 with every special user', { annotation: { type: 'bug', description: 'BUG-41' } }, async ({ login, productList, edgeCases }) => {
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
     * BUG-47 | Severity: High | 7 Edge Cases › Verify direct URL access to the checkout steps
     * Step:     With products in the cart open checkout-step-two.html directly, without entering customer data.
     * Expected: The user is redirected to "Checkout: Your Information".
     * Actual:   The Overview page opens and the order can be finished without any customer data – with every user.
     */
    test('Step 1 - Open checkout-step-two.html directly, without entering customer data', { annotation: { type: 'bug', description: 'BUG-47' } }, async ({ page, checkoutOverview }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutOverview.addProductsFromInventory(BACKPACK);
      await checkoutOverview.openDirectly();
      await expect(page).toHaveURL(URL_PATTERNS.checkoutStepOne);
    });

    /**
     * BUG-48 | Severity: Medium | 7 Edge Cases › Verify direct URL access to the checkout steps
     * Step:     Open checkout-complete.html directly.
     * Expected: No confirmation is shown without an order.
     * Actual:   "Thank you for your order!" is shown although no order was placed.
     */
    test('Step 2 - Open checkout-complete.html directly', { annotation: { type: 'bug', description: 'BUG-48' } }, async ({ checkoutOverview }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutOverview.goto(URLS.checkoutComplete);
      await expect(checkoutOverview.footer).toBeVisible();
      await expect(checkoutOverview.completeHeader).toBeHidden();
    });
  });

  // ------------------------------------------------------------------------------------------
  test.describe('Case 7 - Verify the "Generate PDF order" button', () => {
    // A time zone that is not UTC, so a UTC/local time mix-up becomes visible (BUG-49).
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
     * BUG-49 | Severity: Low | 7 Edge Cases › Verify the "Generate PDF order" button
     * Step:     Compare the file name with the order date in the PDF.
     * Expected: Both use the same (local) time.
     * Actual:   The file name "swag-labs-order-2026-11-28_21-42-00.pdf" uses UTC, the receipt shows the local time "10:42 PM".
     */
    test('Step 2 - Compare the file name with the order date in the PDF', { annotation: { type: 'bug', description: 'BUG-49' } }, async ({ checkoutOverview, edgeCases }) => {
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
     * BUG-50 | Severity: Low | 7 Edge Cases › Verify the "Generate PDF order" button
     * Step:     Generate the PDF for an order placed via the direct URL (no customer data).
     * Expected: The receipt contains the "Ship to" data.
     * Actual:   The "Ship to" section is missing from the receipt.
     */
    test('Step 3 - Generate the PDF for an order placed via the direct URL (no customer data)', { annotation: { type: 'bug', description: 'BUG-50' } }, async ({ checkoutOverview, edgeCases }) => {
      // Known bug (see the ticket above) – the test is expected to fail until the bug is fixed.
      test.fail();
      await checkoutOverview.addProductsFromInventory(BACKPACK);
      await checkoutOverview.openDirectly();
      await checkoutOverview.finish();
      const receipt = await edgeCases.downloadPdfReceipt(checkoutOverview.generatePdfButton);
      expect(receipt.lines).toContain(data.pdf.shipToHeading);
    });

    /**
     * BUG-51 | Severity: Low | 7 Edge Cases › Verify the "Generate PDF order" button
     * Step:     Generate the PDF for an empty order.
     * Expected: No receipt, because an empty cart cannot be ordered.
     * Actual:   A receipt with no items and $0.00 totals is generated.
     */
    test('Step 4 - Generate the PDF for an empty order', { annotation: { type: 'bug', description: 'BUG-51' } }, async ({ cart, checkoutInformation, checkoutOverview }) => {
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
});
