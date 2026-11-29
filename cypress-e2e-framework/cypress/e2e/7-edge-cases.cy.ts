import { loginSupport as login } from '../support/login.support';
import { productListSupport as productList } from '../support/product-list.support';
import { cartSupport as cart } from '../support/cart.support';
import { checkoutInformationSupport as information } from '../support/checkout-information.support';
import { checkoutOverviewSupport as overview } from '../support/checkout-overview.support';
import { edgeCasesSupport as edgeCases } from '../support/edge-cases.support';
import { specialUsersSupport as specialUsers } from '../support/special-users.support';
import { itKnownBug } from '../support/common/known-bug';
import { ALL_PRODUCTS, CUSTOMER, URLS, USERS, formatPrice, products } from '../support/common/data';
import data from '../fixtures/edge-cases.json';

/*
 * 7 Edge Cases & Extras – logged in as standard_user (cached cy.session).
 * Cases with known bugs are split into one test per step, so every bug is one itKnownBug() test.
 */
const ALL = ALL_PRODUCTS;
const [BACKPACK, BIKE_LIGHT] = products(data.pdf.products) as [(typeof ALL)[number], (typeof ALL)[number]];

/** Orders an empty cart: cart → Checkout → customer data → Overview (→ Finish). */
function goToOverviewWithEmptyCart(): void {
  cart.openCart();
  cart.cartItems().should('not.exist');
  cart.checkout();
  information.submitCustomer(CUSTOMER);
}

describe('7 Edge Cases', () => {
  beforeEach(() => {
    cy.loginAs(USERS.standard);
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 1 - Verify the details page of every product', () => {
    it('Step 1 - Open the details page of all 6 products one by one', () => {
      ALL.forEach((item) => {
        productList.openProducts();
        productList.openDetails(item);
        productList.detailsName().should('have.text', item.name);
        productList.detailsDescription().should('have.text', item.description);
        productList.detailsPrice().should('have.text', formatPrice(item.price));
        productList.detailsImage(item).should('have.attr', 'src').and('contain', item.image);
      });
    });

    it('Step 2 - On every details page click on "Add to cart", then on "Remove"', () => {
      ALL.forEach((item) => {
        productList.openProductDetailsById(item.id);
        productList.addToCartOnDetails();
        productList.cartBadge().should('have.text', '1');
        productList.removeOnDetails();
        productList.cartBadge().should('not.exist');
      });
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 2 - Verify the Dynamic Catalog pages', () => {
    it('Step 1 - Open the menu and click on "Dynamic Catalog"', () => {
      edgeCases.openDynamicCatalogMenu();
      edgeCases
        .dynamicCatalogSubmenuItems()
        .then(($items) => [...$items].map((item) => item.innerText.trim()))
        .should('deep.equal', data.dynamicCatalog.subItems);
    });

    it('Step 2 - Open "Lazy Load" and scroll to the bottom', () => {
      edgeCases.openLazyLoad();
      edgeCases.lazyLoadProductNames().first().should('be.visible');
      edgeCases.lazyLoadProductNames().its('length').then((loadedBefore) => {
        edgeCases.scrollLazyLoadToBottom();
        // .should() retries the query until more products are loaded (or the timeout is reached).
        edgeCases.lazyLoadProductNames().its('length').should('be.greaterThan', loadedBefore);
      });
    });

    it('Step 3 - Open "Spinner"', () => {
      edgeCases.openSpinner();
      edgeCases.spinner().should('be.visible');
      edgeCases.spinnerProducts({ timeout: 10_000 }).should('have.length', data.dynamicCatalog.spinnerProductCount);
      edgeCases.spinner().should('not.exist');
    });

    it('Step 4 - Open "Slider" and click on the dots', () => {
      edgeCases.openSlider();
      // The slider changes automatically.
      edgeCases.sliderProductName().invoke('text').then((firstName) => {
        edgeCases.sliderProductName({ timeout: 5_000 }).should('not.have.text', firstName);
      });
      // Every dot shows the matching product.
      data.dynamicCatalog.sliderOrder.forEach((name, index) => {
        edgeCases.clickSliderDot(index);
        edgeCases.sliderProductName().should('have.text', name);
      });
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 3 - Verify the links and basic accessibility', () => {
    it('Step 1 - Check the footer and the "About" menu item', () => {
      data.footerLinks.forEach((link) => {
        edgeCases.footerLink(link.testId).should('have.attr', 'href', link.href).and('have.attr', 'target', '_blank');
      });
      edgeCases.aboutLink().should('have.attr', 'href', data.aboutUrl);
    });

    /**
     * BUG-42 | Severity: Low | 7 Edge Cases › Verify the links and basic accessibility
     * Step:     Check the "Terms of Service | Privacy Policy" text in the footer.
     * Expected: They are links to the documents.
     * Actual:   They are plain text, not links.
     */
    itKnownBug('Step 2 - Check the "Terms of Service | Privacy Policy" text in the footer', 'BUG-42', () => {
      edgeCases.footerLinkTexts().should('include.members', data.legalLinks);
    });

    it('Step 3 - Check the alt texts of the images and the names of the buttons', () => {
      edgeCases.imagesWithoutAltText().should('deep.equal', []);
      edgeCases.buttonsWithoutName().should('deep.equal', []);
    });

    /**
     * BUG-43 | Severity: Low | 7 Edge Cases › Verify the links and basic accessibility
     * Step:     Check the page headings.
     * Expected: Every page has one <h1> heading.
     * Actual:   There is no <h1> on the pages.
     */
    itKnownBug('Step 4 - Check the page headings', 'BUG-43', () => {
      const paths = [URLS.inventory, `${URLS.productDetails}${BACKPACK.id}`, URLS.cart, URLS.checkoutStepOne];
      edgeCases.mainHeadingCounts(paths).should('deep.equal', Object.fromEntries(paths.map((path) => [path, 1])));
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 4 - Verify a non-existent product', () => {
    /**
     * BUG-44 | Severity: Medium | 7 Edge Cases › Verify a non-existent product
     * Step:     Open https://www.saucedemo.com/inventory-item.html?id=99
     * Expected: An error page is shown and the product cannot be bought.
     * Actual:   An "ITEM NOT FOUND" page with the price "$√-1" and an active "Add to cart" button is shown.
     */
    itKnownBug('Step 1 - Open https://www.saucedemo.com/inventory-item.html?id=99', 'BUG-44', () => {
      edgeCases.openNonExistentProduct(data.nonExistentProductId);
      productList.detailsName().should('be.visible');
      productList.detailsAddToCartButton().should('not.exist');
    });

    /**
     * BUG-45 | Severity: Critical | 7 Edge Cases › Verify a non-existent product
     * Step:     Click on "Add to cart", open the cart and continue to the Overview.
     * Expected: The non-existent product cannot be added to the cart.
     * Actual:   The badge shows 1 but the cart is empty, and the Checkout Overview page turns completely blank. Console: "TypeError: Cannot read properties of undefined (reading 'price')".
     */
    itKnownBug('Step 2 - Click on "Add to cart", open the cart and continue to the Overview', 'BUG-45', () => {
      edgeCases.openNonExistentProduct(data.nonExistentProductId);
      productList.addToCartOnDetails();
      productList.cartBadge().should('not.exist');
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 5 - Verify checkout edge cases', () => {
    /**
     * BUG-46 | Severity: High | 7 Edge Cases › Verify checkout edge cases
     * Step:     With an empty cart click on "Checkout" and complete the order.
     * Expected: An empty cart cannot be ordered.
     * Actual:   The order is completed with a $0 total and "Thank you for your order!".
     */
    itKnownBug('Step 1 - With an empty cart click on "Checkout" and complete the order', 'BUG-46', () => {
      goToOverviewWithEmptyCart();
      overview.finishAndWaitForResult();
      overview.completeHeader().should('not.exist');
    });

    /**
     * BUG-47 | Severity: Low | 7 Edge Cases › Verify checkout edge cases
     * Step:     Check the totals of the empty order.
     * Expected: Both totals use the same format ($0.00).
     * Actual:   "Item total: $0" and "Total: $0.00" use different formats.
     */
    itKnownBug('Step 2 - Check the totals of the empty order', 'BUG-47', () => {
      goToOverviewWithEmptyCart();
      overview.total().should('have.text', data.emptyCartTotals.total);
      overview.itemTotal().should('have.text', data.emptyCartTotals.itemTotal);
    });

    /**
     * BUG-48 | Severity: Medium | 7 Edge Cases › Verify checkout edge cases
     * Step:     Enter only spaces in First Name, Last Name and Zip/Postal Code, then click on "Continue".
     * Expected: An error message is displayed.
     * Actual:   No error, the Overview page opens.
     */
    itKnownBug('Step 3 - Enter only spaces in the fields, then click on "Continue"', 'BUG-48', () => {
      information.openWith(BACKPACK);
      information.submitCustomer(data.spacesCustomer);
      information.errorMessage().should('be.visible');
    });

    /**
     * BUG-49 | Severity: Low | 7 Edge Cases › Verify checkout edge cases
     * Step:     Enter 300 characters in the names and 100 digits in the Zip/Postal Code, then click on "Continue".
     * Expected: The fields have a reasonable length limit.
     * Actual:   No limit, the Overview page opens.
     */
    itKnownBug('Step 4 - Enter 300 characters in the names and 100 digits in the Zip/Postal Code', 'BUG-49', () => {
      information.openWith(BACKPACK);
      information.fillCustomer({
        firstName: 'A'.repeat(data.longInput.nameLength),
        lastName: 'A'.repeat(data.longInput.nameLength),
        postalCode: '1'.repeat(data.longInput.postalCodeLength),
      });
      cy.get('[data-test="firstName"], [data-test="lastName"], [data-test="postalCode"]')
        .then(($inputs) => [...$inputs].map((input) => (input as HTMLInputElement).value.length))
        .then((lengths) => expect(Math.max(...lengths), 'accepted characters').to.be.at.most(data.maxFieldLength));
    });

    it('Step 5 - Enter "<script>alert(1)</script>" as First Name and continue', () => {
      const alerts: string[] = [];
      cy.on('window:alert', (text) => {
        alerts.push(text);
      });
      information.openWith(BACKPACK);
      information.submitCustomer({ ...CUSTOMER, firstName: data.xssInput });
      cy.location('pathname').should('eq', URLS.checkoutStepTwo);
      cy.then(() => expect(alerts, 'executed alert() calls').to.deep.equal([]));
    });

    /**
     * BUG-44 | Severity: Medium | 7 Edge Cases › Verify a non-existent product
     * Step:     Open https://www.saucedemo.com/inventory-item.html?id=99
     * Expected: An error page is shown and the product cannot be bought.
     * Actual:   An "ITEM NOT FOUND" page with the price "$√-1" and an active "Add to cart" button is shown.
     */
    itKnownBug('Step 6 - Repeat the edge cases of this case and Case 4 with every special user', 'BUG-44', () => {
      // BUG-44 is reproduced with every special user: the non-existent product can be put in the cart.
      const canBuy: Record<string, boolean> = {};
      data.specialUsers.forEach((user) => {
        cy.clearAllCookies();
        login.loginViaUi(user);
        edgeCases.openNonExistentProduct(data.nonExistentProductId);
        cy.get('body').then(($body) => (canBuy[user] = $body.find('[data-test="add-to-cart"]').length > 0));
      });
      cy.then(() => expect(canBuy, '"ITEM NOT FOUND" can be put in the cart').to.deep.equal(Object.fromEntries(data.specialUsers.map((u) => [u, false]))));
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 6 - Verify direct URL access to the checkout steps', () => {
    /**
     * BUG-50 | Severity: High | 7 Edge Cases › Verify direct URL access to the checkout steps
     * Step:     With products in the cart open checkout-step-two.html directly, without entering customer data.
     * Expected: The user is redirected to "Checkout: Your Information".
     * Actual:   The Overview page opens and the order can be finished without any customer data – with every user.
     */
    itKnownBug('Step 1 - With products in the cart open checkout-step-two.html directly, without entering customer data', 'BUG-50', () => {
      overview.addProductsFromInventory(BACKPACK);
      overview.openDirectly();
      cy.location('pathname').should('eq', URLS.checkoutStepOne);
    });

    /**
     * BUG-51 | Severity: Medium | 7 Edge Cases › Verify direct URL access to the checkout steps
     * Step:     Open checkout-complete.html directly.
     * Expected: No confirmation is shown without an order.
     * Actual:   "Thank you for your order!" is shown although no order was placed.
     */
    itKnownBug('Step 2 - Open checkout-complete.html directly', 'BUG-51', () => {
      cy.visit(URLS.checkoutComplete);
      overview.footer().should('be.visible');
      overview.completeHeader().should('not.exist');
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 7 - Verify the "Generate PDF order" button', () => {
    beforeEach(() => {
      // A time zone that is not UTC, so a UTC/local time mix-up becomes visible (BUG-52).
      edgeCases.setBrowserTimezone(data.pdf.timezoneId);
    });

    afterEach(() => {
      edgeCases.setBrowserTimezone('');
    });

    it('Step 1 - Complete an order with Backpack and Bike Light and click on "Generate PDF order"', () => {
      overview.placeOrder(CUSTOMER, BACKPACK, BIKE_LIGHT);
      edgeCases.downloadPdfReceipt(overview.generatePdfButton).then((receipt) => {
        expect(receipt.fileName).to.match(new RegExp(data.pdf.fileNamePattern));
        expect(receipt.lines).to.include.members(data.pdf.expectedLines);
      });
    });

    /**
     * BUG-52 | Severity: Low | 7 Edge Cases › Verify the "Generate PDF order" button
     * Step:     Compare the file name with the order date in the PDF.
     * Expected: Both use the same (local) time.
     * Actual:   The file name "swag-labs-order-2026-11-28_21-42-00.pdf" uses UTC, the receipt shows the local time "10:42 PM".
     */
    itKnownBug('Step 2 - Compare the file name with the order date in the PDF', 'BUG-52', () => {
      overview.placeOrder(CUSTOMER, BACKPACK, BIKE_LIGHT);
      edgeCases.downloadPdfReceipt(overview.generatePdfButton).then((receipt) => {
        const fileTime = edgeCases.timeInFileName(receipt.fileName);
        const receiptTime = edgeCases.timeInReceipt(receipt.lines);
        expect(receiptTime, 'time on the receipt').not.to.equal('');
        expect(fileTime, 'time in the file name').to.equal(receiptTime);
      });
    });

    /**
     * BUG-53 | Severity: Low | 7 Edge Cases › Verify the "Generate PDF order" button
     * Step:     Generate the PDF for an order placed via the direct URL (no customer data).
     * Expected: The receipt contains the "Ship to" data.
     * Actual:   The "Ship to" section is missing from the receipt.
     */
    itKnownBug('Step 3 - Generate the PDF for an order placed via the direct URL (no customer data)', 'BUG-53', () => {
      overview.addProductsFromInventory(BACKPACK);
      overview.openDirectly();
      overview.finish();
      edgeCases.downloadPdfReceipt(overview.generatePdfButton).its('lines').should('include', data.pdf.shipToHeading);
    });

    /**
     * BUG-54 | Severity: Low | 7 Edge Cases › Verify the "Generate PDF order" button
     * Step:     Generate the PDF for an empty order.
     * Expected: No receipt, because an empty cart cannot be ordered.
     * Actual:   A receipt with no items and $0.00 totals is generated.
     */
    itKnownBug('Step 4 - Generate the PDF for an empty order', 'BUG-54', () => {
      goToOverviewWithEmptyCart();
      overview.finishAndWaitForResult();
      overview.generatePdfButton().should('not.exist');
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 8 - Verify the hidden page /inventory-long.html (not linked anywhere, found in the app code)', () => {
    const variantNames = data.longPage.variants.map((v) => v.name);
    const variantSlugs = data.longPage.variants.map((v) => v.slug);

    it('Step 1 - Open https://www.saucedemo.com/inventory-long.html', () => {
      edgeCases.openLongProducts();
      cy.location('pathname').should('eq', URLS.inventoryLong);
      edgeCases.productNames().should('have.length', data.longPage.productCount);
    });

    /**
     * BUG-55 | Severity: Low | 7 Edge Cases › Verify the hidden page /inventory-long.html (not linked anywhere, found in the app code)
     * Step:     Check the product names.
     * Expected: Every product is listed once.
     * Actual:   "Test.allTheThings() T-Shirt (Red) (L)" is listed twice (and the two share one button id).
     */
    itKnownBug('Step 2 - Check the product names', 'BUG-55', () => {
      edgeCases.longPageProductNames().then((names) => {
        const listedTwice = names.filter((name, i) => names.indexOf(name) !== i);
        expect(listedTwice, 'products listed more than once').to.deep.equal([]);
      });
    });

    /**
     * BUG-56 | Severity: Medium | 7 Edge Cases › Verify the hidden page /inventory-long.html (not linked anywhere, found in the app code)
     * Step:     Click on the name of a size variant, e.g. "Sauce Labs Fleece Jacket (M)".
     * Expected: The details page of the variant opens.
     * Actual:   "ITEM NOT FOUND" ($√-1) opens (id=7).
     */
    itKnownBug('Step 3 - Click on the name of a size variant', 'BUG-56', () => {
      edgeCases.openLongProductDetails(data.longPage.sizeVariant);
      productList.detailsName().should('have.text', data.longPage.sizeVariant);
    });

    /**
     * BUG-57 | Severity: High | 7 Edge Cases › Verify the hidden page /inventory-long.html (not linked anywhere, found in the app code)
     * Step:     Add size variants to the cart and open the cart.
     * Expected: The variants are listed in the cart.
     * Actual:   The badge shows 3 but the cart page is empty.
     */
    itKnownBug('Step 4 - Add size variants to the cart and open the cart', 'BUG-57', () => {
      edgeCases.addLongVariantsToCart(variantSlugs);
      edgeCases.cartBadge().should('have.text', String(variantSlugs.length));
      edgeCases.openCart();
      cy.location('pathname').should('eq', URLS.cart);
      edgeCases.displayedNames().should('deep.equal', variantNames);
    });

    /**
     * BUG-58 | Severity: Critical | 7 Edge Cases › Verify the hidden page /inventory-long.html (not linked anywhere, found in the app code)
     * Step:     Continue to the Checkout Overview.
     * Expected: The Overview lists the variants with the correct totals.
     * Actual:   The Overview page is completely blank.
     */
    itKnownBug('Step 5 - Continue to the Checkout Overview', 'BUG-58', () => {
      edgeCases.addLongVariantsToCart(variantSlugs);
      edgeCases.openCart();
      cart.checkout();
      information.submitCustomer(CUSTOMER);
      cy.location('pathname').should('eq', URLS.checkoutStepTwo);
      overview.displayedNames().should('deep.equal', variantNames);
    });

    /**
     * BUG-59 | Severity: Low | 7 Edge Cases › Verify the hidden page /inventory-long.html (not linked anywhere, found in the app code)
     * Step:     Open a product and click on "Back to products".
     * Expected: The user returns to the long list.
     * Actual:   The user is sent to /inventory.html (the normal list).
     */
    itKnownBug('Step 6 - Open a product and click on "Back to products"', 'BUG-59', () => {
      edgeCases.openLongProductDetails(BACKPACK.name);
      productList.backToProducts();
      cy.location('pathname').should('eq', URLS.inventoryLong);
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 9 - Verify navigation, session and keyboard handling', () => {
    /**
     * BUG-60 | Severity: Medium | 7 Edge Cases › Verify navigation, session and keyboard handling
     * Step:     Open an unknown URL, e.g. https://www.saucedemo.com/valami-nem-letezo-oldal
     * Expected: A 404 page with a link back is shown.
     * Actual:   A completely blank white page is shown.
     */
    itKnownBug('Step 1 - Open an unknown URL', 'BUG-60', () => {
      edgeCases.visit(data.unknownUrl);
      cy.get('a').first().should('be.visible');
    });

    it('Step 2 - Click on the product images one by one', () => {
      specialUsers.openedDetailsNamesViaImages(ALL).should('deep.equal', ALL.map((p) => p.name));
    });

    it('Step 3 - Reload the Cart page with a product in the cart', () => {
      cart.addProductsFromInventory(BACKPACK);
      cart.openCart();
      cy.reload();
      cart.displayedNames().should('deep.equal', [BACKPACK.name]);
    });

    /**
     * BUG-61 | Severity: Medium | 7 Edge Cases › Verify navigation, session and keyboard handling
     * Step:     Check the expiry of the session cookie while using the site.
     * Expected: The session is extended while the user is active.
     * Actual:   The session always expires 10 minutes after login, even during activity (the expiry is not renewed).
     */
    itKnownBug('Step 4 - Check the expiry of the session cookie while using the site', 'BUG-61', () => {
      edgeCases.openProducts();
      edgeCases.sessionCookieExpiry().then((before) => {
        // A short pause, then some activity: a renewed expiry would be later than the first one.
        cy.wait(data.sessionActivityWaitMs);
        cart.openCart();
        cart.continueShopping();
        edgeCases.sessionCookieExpiry().should('be.greaterThan', before);
      });
    });

    it('Step 5 - Delete the session (simulated expiry) and click on a link', () => {
      edgeCases.openProducts();
      cy.clearCookies();
      edgeCases.openCart();
      cy.location('pathname').should('eq', URLS.login);
      login.errorMessage().invoke('text').should('match', new RegExp(data.loggedOutError));
    });

    /**
     * BUG-62 | Severity: Medium | 7 Edge Cases › Verify navigation, session and keyboard handling
     * Step:     After the session expired, check the cart.
     * Expected: The cart is cleared with the session.
     * Actual:   The cart stays in the browser and is inherited by the next user.
     */
    itKnownBug('Step 6 - After the session expired, check the cart', 'BUG-62', () => {
      edgeCases.addProductsFromInventory(BACKPACK);
      cy.clearCookies();
      edgeCases.openCart();
      cy.location('pathname').should('eq', URLS.login);
      edgeCases.cartInLocalStorage().should('deep.equal', []);
    });

    it('Step 7 - On the checkout form trigger an error and click on its "X"', () => {
      information.openWith(BACKPACK);
      information.continue();
      information.errorMessage().should('be.visible');
      information.errorIcons().should('have.length.greaterThan', 0);
      information.errorCloseButton().click();
      information.errorMessage().should('not.exist');
      information.errorIcons().should('not.exist');
    });

    it('Step 8 - Open the side menu and press Escape', () => {
      edgeCases.openProducts();
      edgeCases.openMenu();
      // cy.press() sends the key to the Cypress runner, not to the app – type() sends it into the page.
      cy.get('body').type('{esc}');
      edgeCases.menuPanel().should('have.attr', 'aria-hidden', 'true');
    });

    /**
     * BUG-63 | Severity: Low | 7 Edge Cases › Verify navigation, session and keyboard handling
     * Step:     Use Tab to reach "Add to cart" and press Enter.
     * Expected: The product is added and the focus stays on the button.
     * Actual:   The product is added, but the keyboard focus is lost (jumps to the page body).
     */
    itKnownBug('Step 9 - Use Tab to reach "Add to cart" and press Enter', 'BUG-63', () => {
      edgeCases.openProducts();
      // focus() puts the keyboard focus on the button, like reaching it with Tab.
      // In "cypress run" cy.press() does not reach the app, so the focused button is activated with click():
      // the focus is lost the same way, because the app replaces "Add to cart" with a new "Remove" button.
      // (The Playwright test presses a real Enter key.)
      edgeCases.addToCartButton(BACKPACK).focus().click();
      edgeCases.cartBadge().should('have.text', '1');
      edgeCases.focusedTestId().should('equal', `remove-${BACKPACK.slug}`);
    });

    /**
     * BUG-64 | Severity: Low | 7 Edge Cases › Verify navigation, session and keyboard handling
     * Step:     Tab through the login form.
     * Expected: The focused field is visibly highlighted.
     * Actual:   The order is correct (Username → Password → Login) and Enter submits, but there is no visible focus indicator.
     */
    itKnownBug('Step 10 - Tab through the login form', 'BUG-64', () => {
      cy.clearCookies();
      login.open();
      // The Tab order itself is correct; in "cypress run" a real Tab key cannot be sent to the app,
      // so the field gets the focus with focus() (the Playwright test checks the Tab order with real keys).
      edgeCases.focusRelevantStyle(login.usernameInput).then((unfocused) => {
        login.usernameInput().focus();
        edgeCases.focusRelevantStyle(login.usernameInput).should('not.equal', unfocused);
      });
    });
  });
});
