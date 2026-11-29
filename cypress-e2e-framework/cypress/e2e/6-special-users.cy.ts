import { loginSupport as login } from '../support/login.support';
import { productListSupport as productList } from '../support/product-list.support';
import { productSortingSupport as sorting } from '../support/product-sorting.support';
import { cartSupport as cart } from '../support/cart.support';
import { checkoutInformationSupport as information } from '../support/checkout-information.support';
import { checkoutOverviewSupport as overview } from '../support/checkout-overview.support';
import { specialUsersSupport as specialUsers } from '../support/special-users.support';
import { edgeCasesSupport as edgeCases } from '../support/edge-cases.support';
import { visualSupport as visual, type VisualPageKey } from '../support/visual.support';
import { itKnownBug } from '../support/common/known-bug';
import { pageErrors } from '../support/common/page-errors';
import { ALL_PRODUCTS, CUSTOMER, PRODUCTS, URLS, USERS, formatPrice, products } from '../support/common/data';
import data from '../fixtures/special-users.json';
import sortingData from '../fixtures/product-sorting.json';
import edgeData from '../fixtures/edge-cases.json';
import visualData from '../fixtures/visual.json';

/*
 * 6 Special Users (bug hunting)
 * Every manual step is its own test, so every bug of the "Bugs" sheet is one test.
 * The expectations describe the CORRECT behaviour. A known bug test is written with itKnownBug():
 * it passes while the bug exists and turns red when the bug is fixed.
 */
const ALL = ALL_PRODUCTS;
const [BACKPACK, BIKE_LIGHT] = products(data.orderProducts) as [typeof PRODUCTS.backpack, typeof PRODUCTS.bikeLight];
const ADDABLE = products(data.addableByProblemAndErrorUser);
const RED_T_SHIRT = PRODUCTS.redTShirt;
const ALL_SORTS = [sortingData.nameAToZ, sortingData.nameZToA, sortingData.priceLowToHigh, sortingData.priceHighToLow];
const SORTS_WITHOUT_DEFAULT = ALL_SORTS.slice(1);
const ALL_NAMES = ALL.map((p) => p.name);
const ALL_ADDED_AND_REMOVED = ALL.map((p) => ({ name: p.name, added: true, removed: true }));

/** Shared steps: the same checks for every special user. */
function expectDynamicCatalogFooterAndAltTexts({ checkAbout = true } = {}): void {
  // Dynamic Catalog › Lazy Load shows products
  edgeCases.openLazyLoad();
  edgeCases.lazyLoadProductNames().first().should('be.visible');
  // Dynamic Catalog › Spinner shows the products
  edgeCases.openSpinner();
  edgeCases.spinnerProducts({ timeout: 10_000 }).should('have.length', data.spinnerProductCount);
  // Dynamic Catalog › Slider shows a product
  edgeCases.openSlider();
  edgeCases.sliderProductName().should('be.visible');
  // The About link and the footer links point to Sauce Labs
  edgeCases.openProducts();
  if (checkAbout) edgeCases.aboutLink().should('have.attr', 'href', edgeData.aboutUrl);
  edgeData.footerLinks.forEach((link) => edgeCases.footerLink(link.testId).should('have.attr', 'href', link.href));
  // Every image has an alt text
  edgeCases.imagesWithoutAltText().should('deep.equal', []);
}

/** Shared steps: compares the pages with the standard_user baseline of 8 Visual. */
function expectPagesToMatchBaseline(user: string, pages: VisualPageKey[]): void {
  pages.forEach((key) => {
    const page = visualData.pages.find((p) => p.key === key)!;
    visual.openPage(key, { user, cartProducts: [BACKPACK, BIKE_LIGHT], detailsProduct: PRODUCTS.backpack, customer: CUSTOMER });
    visual.compareWithBaseline(page.snapshot);
  });
}

/** The baseline must not be compared while it is being rewritten. */
function skipWhileUpdatingBaseline(context: Mocha.Context): void {
  if (visual.isUpdatingBaseline()) context.skip();
}

function expectCorrectDirectOverviewTotals(): void {
  overview.addToCart(BACKPACK, BIKE_LIGHT);
  overview.openDirectly();
  overview.itemTotal().should('have.text', data.orderTotals.itemTotal);
  overview.tax().should('have.text', data.orderTotals.tax);
  overview.total().should('have.text', data.orderTotals.total);
}

describe('6 Special Users', () => {
  // ------------------------------------------------------------------------------------------
  describe('Case 1 - Verify the application with problem_user', () => {
    beforeEach(() => {
      cy.loginAs(USERS.problem);
    });

    it('Step 1 - Log in as "problem_user"', () => {
      cy.location('pathname').should('eq', URLS.inventory);
      productList.inventoryList().should('be.visible');
    });

    /**
     * BUG-02 | Severity: Low | 6 Special Users › Verify the application with problem_user
     * Step:     Check the product images.
     * Expected: Every product shows its own, correct image.
     * Actual:   All 6 products show the same broken image (sl-404.jpg).
     */
    itKnownBug('Step 2 - Check the product images', 'BUG-02', () => {
      productList.imageSources().then((sources) => {
        expect(ALL.map((p, i) => sources[i]?.includes(p.image)), 'correct image of every product').to.deep.equal(ALL.map(() => true));
      });
    });

    /**
     * BUG-03 | Severity: Medium | 6 Special Users › Verify the application with problem_user
     * Step:     Select each sort option: "Name (Z to A)", "Price (low to high)", "Price (high to low)".
     * Expected: The products are sorted accordingly.
     * Actual:   None of the options work: the dropdown jumps back to "Name (A to Z)" and the order does not change.
     */
    itKnownBug('Step 3 - Select each sort option', 'BUG-03', () => {
      const shown: string[][] = [];
      SORTS_WITHOUT_DEFAULT.forEach((sort) => {
        sorting.selectSort(sort.option);
        sorting.displayedNames().then((names) => shown.push(names));
      });
      cy.then(() => expect(shown).to.deep.equal(SORTS_WITHOUT_DEFAULT.map((s) => s.names)));
    });

    /**
     * BUG-04 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     Click on the "Add to cart" button of every product.
     * Expected: The cart badge shows 6, every button shows "Remove".
     * Actual:   Only Backpack, Bike Light and Onesie are added (badge 3). Bolt T-Shirt, Fleece Jacket and Red T-Shirt buttons do not react.
     */
    itKnownBug('Step 4 - Click on the "Add to cart" button of every product', 'BUG-04', () => {
      specialUsers.clickAddToCartOfEvery(ALL);
      specialUsers.productsShowingRemove(ALL).should('deep.equal', ALL_NAMES);
      specialUsers.cartBadge().should('have.text', String(ALL.length));
    });

    /**
     * BUG-05 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     Click on the "Remove" button of the added products.
     * Expected: The products are removed, the cart badge disappears.
     * Actual:   Nothing happens, the badge stays 3 and the buttons still show "Remove".
     */
    itKnownBug('Step 5 - Click on the "Remove" button of the added products', 'BUG-05', () => {
      specialUsers.addToCart(...ADDABLE);
      specialUsers.cartBadge().should('have.text', String(ADDABLE.length));
      specialUsers.removeFromCart(...ADDABLE);
      specialUsers.cartBadge().should('not.exist');
    });

    /**
     * BUG-06 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     Click on the name of every product one by one.
     * Expected: Every product opens its own details page.
     * Actual:   Every link opens the next product id: Backpack → Fleece Jacket, Bike Light → Bolt T-Shirt, Bolt T-Shirt → Onesie, Fleece Jacket → "ITEM NOT FOUND" ($√-1), Onesie → Red T-Shirt, Red T-Shirt → Backpack.
     */
    itKnownBug('Step 6 - Click on the name of every product one by one', 'BUG-06', () => {
      specialUsers.openedDetailsNames(ALL).should('deep.equal', ALL_NAMES);
    });

    /**
     * BUG-07 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     On the details pages click on "Add to cart", then on "Remove".
     * Expected: The product is added, then removed; the badge follows.
     * Actual:   Fleece Jacket and Bolt T-Shirt cannot be added, "Remove" never works, and the non-existent "ITEM NOT FOUND" product CAN be added to the cart.
     */
    itKnownBug('Step 7 - On the details pages click on "Add to cart", then on "Remove"', 'BUG-07', () => {
      specialUsers.addAndRemoveOnDetailsPages(ALL).should('deep.equal', ALL_ADDED_AND_REMOVED);
    });

    /**
     * BUG-08 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     Go to checkout and type "John", "Tester", "1051" in the fields.
     * Expected: Every field contains the typed value.
     * Actual:   Text typed into Last Name is written into First Name, and only the last typed character is kept. Last Name stays empty. (Video evidence available.)
     */
    itKnownBug('Step 8 - Go to checkout and type "John", "Tester", "1051" in the fields', 'BUG-08', () => {
      information.openWith(BACKPACK);
      information.fillCustomer(CUSTOMER);
      information.firstNameInput().should('have.value', CUSTOMER.firstName);
      information.lastNameInput().should('have.value', CUSTOMER.lastName);
      information.postalCodeInput().should('have.value', CUSTOMER.postalCode);
    });

    /**
     * BUG-09 | Severity: Critical | 6 Special Users › Verify the application with problem_user
     * Step:     Click on the "Continue" button.
     * Expected: The "Checkout: Overview" page is displayed.
     * Actual:   Error "Error: Last Name is required" – the order cannot be completed.
     */
    itKnownBug('Step 9 - Click on the "Continue" button', 'BUG-09', () => {
      information.openWith(BACKPACK);
      information.submitCustomer(CUSTOMER);
      cy.location('pathname').should('eq', URLS.checkoutStepTwo);
    });

    /**
     * BUG-10 | Severity: Low | 6 Special Users › Verify the application with problem_user
     * Step:     Compare every page with the standard_user baseline (positions, sizes, colours, texts, images).
     * Expected: Every page looks the same as for standard_user.
     * Actual:   Every page matches except the product images: all show the broken sl-404 image and are displayed stretched (159 → 262 px wide).
     */
    itKnownBug('Step 10 - Compare every page with the standard_user baseline', 'BUG-10', function () {
      skipWhileUpdatingBaseline(this);
      expectPagesToMatchBaseline(USERS.problem, ['products']);
    });

    /**
     * BUG-11 | Severity: Medium | 6 Special Users › Verify the application with problem_user
     * Step:     Check the "About" menu item.
     * Expected: It points to https://saucelabs.com/.
     * Actual:   It points to https://saucelabs.com/error/404.
     */
    itKnownBug('Step 11 - Check the "About" menu item', 'BUG-11', () => {
      specialUsers.openMenu();
      specialUsers.aboutLink().should('have.attr', 'href', data.aboutUrl);
    });

    /**
     * BUG-12 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     With Backpack and Bike Light in the cart open checkout-step-two.html directly.
     * Expected: Item total $39.98, Tax $3.20, Total $43.18.
     * Actual:   Every amount is doubled: Item total $79.96, Tax $6.40, Total $86.36.
     */
    itKnownBug('Step 12 - With Backpack and Bike Light in the cart open checkout-step-two.html directly', 'BUG-12', () => {
      expectCorrectDirectOverviewTotals();
    });

    /**
     * BUG-13 | Severity: Medium | 6 Special Users › Verify the application with problem_user
     * Step:     Click on "Finish" and check the cart.
     * Expected: The cart is emptied after the order.
     * Actual:   The cart still contains the 2 products (badge 2).
     */
    itKnownBug('Step 13 - Click on "Finish" and check the cart', 'BUG-13', () => {
      overview.addToCart(BACKPACK, BIKE_LIGHT);
      overview.openDirectly();
      overview.finish();
      cy.location('pathname').should('eq', URLS.checkoutComplete);
      overview.cartBadge().should('not.exist');
    });

    /**
     * BUG-14 | Severity: High | 6 Special Users › Verify the application with problem_user
     * Step:     Click on the product IMAGES (not the names) one by one.
     * Expected: Every image opens its own product.
     * Actual:   The images open the wrong product too (next id), the Fleece Jacket image opens "ITEM NOT FOUND".
     */
    itKnownBug('Step 14 - Click on the product IMAGES (not the names) one by one', 'BUG-14', () => {
      specialUsers.openedDetailsNamesViaImages(ALL).should('deep.equal', ALL_NAMES);
    });

    /**
     * BUG-15 | Severity: Medium | 6 Special Users › Verify the application with problem_user
     * Step:     Open the hidden page /inventory-long.html.
     * Expected: The 22 products work like for standard_user.
     * Actual:   Same bugs as on the Products page: all 22 images broken, sorting does not work, only 11 of 22 "Add to cart" buttons react.
     */
    itKnownBug('Step 15 - Open the hidden page /inventory-long.html', 'BUG-15', () => {
      specialUsers.checkLongProductList().should('deep.equal', data.longPage.correctResult);
    });

    it('Step 16 - Check the Dynamic Catalog pages, the footer links and the image alt texts', () => {
      // The About link of problem_user is BUG-11 (Step 11), so it is not checked here again.
      expectDynamicCatalogFooterAndAltTexts({ checkAbout: false });
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 2 - Verify the application with performance_glitch_user', () => {
    const user = USERS.performanceGlitch;

    /**
     * BUG-16 | Severity: Medium | 6 Special Users › Verify the application with performance_glitch_user
     * Step:     Log in as "performance_glitch_user".
     * Expected: The Products page is displayed within 2 seconds.
     * Actual:   The Products page appears after ~5.0 s (5005 ms).
     */
    itKnownBug('Step 1 - Log in as "performance_glitch_user"', 'BUG-16', () => {
      login.open();
      specialUsers
        .measureUntilVisible(() => login.login(user), () => specialUsers.inventoryList({ timeout: 15_000 }))
        .should('be.lessThan', data.maxLoadTimeMs);
    });

    it('Step 2 - Select every sort option', () => {
      cy.loginAs(user);
      ALL_SORTS.forEach((sort) => {
        sorting.selectSort(sort.option);
        sorting.displayedNames().should('deep.equal', sort.names);
      });
    });

    it('Step 3 - Open the details page of every product, add it to the cart and remove it', () => {
      cy.loginAs(user);
      specialUsers.addAndRemoveOnDetailsPages(ALL).should('deep.equal', ALL_ADDED_AND_REMOVED);
    });

    /**
     * BUG-17 | Severity: Medium | 6 Special Users › Verify the application with performance_glitch_user
     * Step:     Open a product, then click on "Back to products".
     * Expected: The Products page is displayed within 2 seconds.
     * Actual:   The Products page loads in ~5.0 s (5005 ms).
     */
    itKnownBug('Step 4 - Open a product, then click on "Back to products"', 'BUG-17', () => {
      cy.loginAs(user);
      productList.openProductDetailsById(BACKPACK.id);
      specialUsers
        .measureUntilVisible(() => productList.backToProducts(), () => productList.inventoryList({ timeout: 15_000 }))
        .should('be.lessThan', data.maxLoadTimeMs);
    });

    /**
     * BUG-18 | Severity: Medium | 6 Special Users › Verify the application with performance_glitch_user
     * Step:     Open the cart and click on "Continue Shopping".
     * Expected: The Products page is displayed within 2 seconds.
     * Actual:   The Products page loads in ~5.0 s (5003 ms).
     */
    itKnownBug('Step 5 - Open the cart and click on "Continue Shopping"', 'BUG-18', () => {
      cy.loginAs(user);
      cart.openCart();
      specialUsers
        .measureUntilVisible(() => cart.continueShopping(), () => cart.inventoryList({ timeout: 15_000 }))
        .should('be.lessThan', data.maxLoadTimeMs);
    });

    it('Step 6 - Complete an order with "Sauce Labs Backpack" and "Sauce Labs Bike Light"', () => {
      cy.loginAs(user);
      overview.openWith(CUSTOMER, BACKPACK, BIKE_LIGHT);
      overview.total().should('have.text', data.orderTotals.total);
      overview.finish();
      cy.location('pathname').should('eq', URLS.checkoutComplete);
    });

    /**
     * BUG-19 | Severity: Medium | 6 Special Users › Verify the application with performance_glitch_user
     * Step:     Click on the "Back Home" button.
     * Expected: The Products page is displayed within 2 seconds.
     * Actual:   The Products page loads in ~5.0 s (5002 ms).
     */
    itKnownBug('Step 7 - Click on the "Back Home" button', 'BUG-19', () => {
      cy.loginAs(user);
      overview.placeOrder(CUSTOMER, BACKPACK);
      specialUsers
        .measureUntilVisible(() => overview.backHome(), () => overview.inventoryList({ timeout: 15_000 }))
        .should('be.lessThan', data.maxLoadTimeMs);
    });

    /**
     * BUG-20 | Severity: Medium | 6 Special Users › Verify the application with performance_glitch_user
     * Step:     Click on "All Items" in the menu and on "Cancel" on the Overview page.
     * Expected: The Products page is displayed within 2 seconds.
     * Actual:   Both take ~5.0 s (5008 ms / 5007 ms).
     */
    itKnownBug('Step 8 - Click on "All Items" in the menu and on "Cancel" on the Overview page', 'BUG-20', () => {
      cy.loginAs(user);
      specialUsers.openCart();
      specialUsers.openMenu();
      specialUsers
        .measureUntilVisible(() => specialUsers.allItemsLink().click(), () => specialUsers.inventoryList({ timeout: 15_000 }))
        .then((allItemsMs) => {
          overview.openWith(CUSTOMER, BACKPACK);
          specialUsers
            .measureUntilVisible(() => overview.cancel(), () => overview.inventoryList({ timeout: 15_000 }))
            .then((cancelMs) => {
              expect({ allItemsMs, cancelMs }).to.satisfy(
                (t: { allItemsMs: number; cancelMs: number }) => t.allItemsMs < data.maxLoadTimeMs && t.cancelMs < data.maxLoadTimeMs,
                `"All Items" ${allItemsMs} ms and "Cancel" ${cancelMs} ms are both under ${data.maxLoadTimeMs} ms`,
              );
            });
        });
    });

    it('Step 9 - Click on the product images one by one', () => {
      cy.loginAs(user);
      specialUsers.openedDetailsNamesViaImages(ALL).should('deep.equal', ALL_NAMES);
    });

    it('Step 10 - Complete an order and click on "Generate PDF order"', () => {
      cy.loginAs(user);
      overview.placeOrder(CUSTOMER, RED_T_SHIRT);
      edgeCases.downloadPdfReceipt(overview.generatePdfButton).then((receipt) => {
        expect(receipt.lines).to.include.members(data.pdfLines.performanceGlitch);
      });
    });

    it('Step 11 - Open the hidden page /inventory-long.html, sort and add every product', () => {
      cy.loginAs(user);
      specialUsers.checkLongProductList().should('deep.equal', data.longPage.correctResult);
    });

    it('Step 12 - Compare every page with the standard_user baseline', function () {
      skipWhileUpdatingBaseline(this);
      expectPagesToMatchBaseline(user, ['products', 'productDetails', 'cart', 'checkoutInformation', 'checkoutOverview', 'checkoutComplete']);
    });

    it('Step 13 - With Backpack and Bike Light in the cart open checkout-step-two.html directly', () => {
      cy.loginAs(user);
      expectCorrectDirectOverviewTotals();
    });

    it('Step 14 - Check the Dynamic Catalog pages, the About link, the footer links and the image alt texts', () => {
      cy.loginAs(user);
      expectDynamicCatalogFooterAndAltTexts();
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 3 - Verify the application with error_user', () => {
    beforeEach(() => {
      cy.loginAs(USERS.error);
    });

    it('Step 1 - Log in as "error_user"', () => {
      cy.location('pathname').should('eq', URLS.inventory);
      productList.inventoryList().should('be.visible');
    });

    /**
     * BUG-21 | Severity: Medium | 6 Special Users › Verify the application with error_user
     * Step:     Select each of the 4 sort options.
     * Expected: The products are sorted accordingly.
     * Actual:   Every option – even the already selected "Name (A to Z)" – shows the alert "Sorting is broken! This error has been reported to Backtrace." and the order does not change.
     */
    itKnownBug('Step 2 - Select each of the 4 sort options', 'BUG-21', () => {
      const result: { alerts: string[]; names: string[] }[] = [];
      ALL_SORTS.forEach((sort) => {
        sorting.selectSortAndCollectAlerts(sort.option).then((alerts) => {
          sorting.displayedNames().then((names) => result.push({ alerts, names }));
        });
      });
      cy.then(() => expect(result).to.deep.equal(ALL_SORTS.map((s) => ({ alerts: [], names: s.names }))));
    });

    /**
     * BUG-22 | Severity: High | 6 Special Users › Verify the application with error_user
     * Step:     Click on the "Add to cart" button of every product.
     * Expected: The cart badge shows 6, every button shows "Remove".
     * Actual:   Only 3 products are added (badge 3). Console: "Uncaught Error: Failed to add item to the cart."
     */
    itKnownBug('Step 3 - Click on the "Add to cart" button of every product', 'BUG-22', () => {
      specialUsers.clickAddToCartOfEvery(ALL);
      pageErrors().should('deep.equal', []);
      specialUsers.cartBadge().should('have.text', String(ALL.length));
    });

    /**
     * BUG-23 | Severity: High | 6 Special Users › Verify the application with error_user
     * Step:     Click on the "Remove" button of the added products.
     * Expected: The products are removed, the cart badge disappears.
     * Actual:   Nothing happens. Console: "Uncaught Error: Failed to remove item from cart."
     */
    itKnownBug('Step 4 - Click on the "Remove" button of the added products', 'BUG-23', () => {
      // Precondition: add everything that can be added (3 products for error_user).
      specialUsers.addToCart(...ADDABLE);
      specialUsers.cartBadge().should('have.text', String(ADDABLE.length));
      specialUsers.removeFromCart(...ADDABLE);
      pageErrors().should('deep.equal', []);
      specialUsers.cartBadge().should('not.exist');
    });

    it('Step 5 - Open the details page of every product', () => {
      specialUsers.detailsNamesAndPrices(ALL).should('deep.equal', ALL.map((p) => ({ name: p.name, price: formatPrice(p.price) })));
    });

    /**
     * BUG-24 | Severity: High | 6 Special Users › Verify the application with error_user
     * Step:     On the details pages click on "Add to cart", then on "Remove".
     * Expected: The product is added, then removed; the badge follows.
     * Actual:   Bolt T-Shirt, Fleece Jacket and Red T-Shirt cannot be added, "Remove" never works. Console: "Failed to add item to the cart." / "Failed to remove item from cart."
     */
    itKnownBug('Step 6 - On the details pages click on "Add to cart", then on "Remove"', 'BUG-24', () => {
      specialUsers.addAndRemoveOnDetailsPages(ALL).should('deep.equal', ALL_ADDED_AND_REMOVED);
    });

    /**
     * BUG-25 | Severity: High | 6 Special Users › Verify the application with error_user
     * Step:     Go to checkout and type "John", "Tester", "1051" in the fields.
     * Expected: Every field contains the typed value.
     * Actual:   The Last Name field stays empty, nothing can be typed. Console: "TypeError: Cannot read properties of undefined (reading 'value')" on every key press.
     */
    itKnownBug('Step 7 - Go to checkout and type "John", "Tester", "1051" in the fields', 'BUG-25', () => {
      information.openWith(BACKPACK);
      information.fillCustomer(CUSTOMER);
      information.firstNameInput().should('have.value', CUSTOMER.firstName);
      information.postalCodeInput().should('have.value', CUSTOMER.postalCode);
      information.lastNameInput().should('have.value', CUSTOMER.lastName);
    });

    /**
     * BUG-26 | Severity: High | 6 Special Users › Verify the application with error_user
     * Step:     Click on the "Continue" button with an empty Last Name.
     * Expected: The error "Error: Last Name is required" is displayed.
     * Actual:   No validation error – the Overview page opens with an empty Last Name.
     */
    itKnownBug('Step 8 - Click on the "Continue" button with an empty Last Name', 'BUG-26', () => {
      information.openWith(BACKPACK);
      information.submitCustomer({ firstName: CUSTOMER.firstName, postalCode: CUSTOMER.postalCode });
      information.errorMessage().should('have.text', data.lastNameRequiredError);
    });

    /**
     * BUG-27 | Severity: Critical | 6 Special Users › Verify the application with error_user
     * Step:     Click on the "Finish" button.
     * Expected: The "Checkout: Complete!" page is displayed.
     * Actual:   Nothing happens, the order is not completed. Console: "TypeError: wa.cesetRart is not a function".
     */
    itKnownBug('Step 9 - Click on the "Finish" button', 'BUG-27', () => {
      overview.openWith(CUSTOMER, BACKPACK);
      overview.finish();
      cy.location('pathname').should('eq', URLS.checkoutComplete);
    });

    /**
     * BUG-28 | Severity: Medium | 6 Special Users › Verify the application with error_user
     * Step:     Check the product descriptions on the details pages.
     * Expected: Every details page shows the product description.
     * Actual:   The description is missing on all 6 details pages.
     */
    itKnownBug('Step 10 - Check the product descriptions on the details pages', 'BUG-28', () => {
      specialUsers.detailsDescriptions(ALL).should('deep.equal', ALL.map((p) => p.description));
    });

    /**
     * BUG-29 | Severity: Medium | 6 Special Users › Verify the application with error_user
     * Step:     Open the Complete page (directly, because Finish does not work) and compare it with standard_user.
     * Expected: The "Generate PDF order" and "Back Home" buttons look the same as for standard_user.
     * Actual:   The "Generate PDF order" button is missing, "Back Home" is smaller (32 px instead of 54 px high) and moved.
     */
    itKnownBug('Step 11 - Open the Complete page directly and compare it with standard_user', 'BUG-29', () => {
      // Note from the automation: standard_user does not get this button either when the page is opened
      // directly by URL – it only appears after a real "Finish". So BUG-29 is most likely a consequence
      // of BUG-27 (Finish does not work) + BUG-51 (the page can be opened directly).
      cy.visit(URLS.checkoutComplete);
      overview.completeHeader().should('be.visible');
      overview.generatePdfButton().should('be.visible');
    });

    it('Step 12 - Click on the product images one by one', () => {
      specialUsers.openedDetailsNamesViaImages(ALL).should('deep.equal', ALL_NAMES);
    });

    /**
     * BUG-30 | Severity: Medium | 6 Special Users › Verify the application with error_user
     * Step:     Open the hidden page /inventory-long.html.
     * Expected: The 22 products work like for standard_user.
     * Actual:   Same bugs as on the Products page: sorting shows the "Sorting is broken!" alert, only 11 of 22 "Add to cart" buttons work (11 console errors).
     */
    itKnownBug('Step 13 - Open the hidden page /inventory-long.html', 'BUG-30', () => {
      specialUsers.checkLongProductList().should('deep.equal', data.longPage.correctResult);
    });

    it('Step 14 - Compare the other pages with the standard_user baseline', function () {
      skipWhileUpdatingBaseline(this);
      expectPagesToMatchBaseline(USERS.error, ['products', 'cart', 'checkoutInformation']);
    });

    it('Step 15 - With Backpack and Bike Light in the cart open checkout-step-two.html directly', () => {
      expectCorrectDirectOverviewTotals();
    });

    it('Step 16 - Check the Dynamic Catalog pages, the About link, the footer links and the image alt texts', () => {
      expectDynamicCatalogFooterAndAltTexts();
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 4 - Verify the application with visual_user', () => {
    const correctPrices = ALL.map((p) => p.price);

    beforeEach(() => {
      cy.loginAs(USERS.visual);
    });

    it('Step 1 - Log in as "visual_user"', () => {
      cy.location('pathname').should('eq', URLS.inventory);
      productList.inventoryList().should('be.visible');
    });

    /**
     * BUG-31 | Severity: Medium | 6 Special Users › Verify the application with visual_user
     * Step:     Check the product prices, reload the page and change the sorting.
     * Expected: The prices are the same as for standard_user (e.g. Backpack $29.99) and do not change.
     * Actual:   Every price is wrong and changes on every reload and every sort (Backpack $47.64, $57.04, $3.61, $20.45).
     */
    itKnownBug('Step 2 - Check the product prices, reload the page and change the sorting', 'BUG-31', () => {
      const seen: number[][] = [];
      productList.displayedPrices().then((prices) => seen.push(prices));
      cy.reload();
      productList.displayedPrices().then((prices) => seen.push(prices));
      productList.selectSort('Name (Z to A)');
      productList.selectSort('Name (A to Z)');
      productList.displayedPrices().then((prices) => seen.push(prices));
      cy.then(() => expect(seen, 'after login / reload / sorting').to.deep.equal([correctPrices, correctPrices, correctPrices]));
    });

    /**
     * BUG-32 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the price format.
     * Expected: Every price has two decimals (e.g. $6.90).
     * Actual:   Some prices miss the second decimal: "$6.9", "$93.3".
     */
    itKnownBug('Step 3 - Check the price format', 'BUG-32', () => {
      // The prices are random, so 20 renders are checked.
      const format = new RegExp(data.priceFormat);
      specialUsers
        .priceTextsOverRenders(data.priceFormatRenders, ['Name (Z to A)', 'Name (A to Z)'])
        .then((prices) => expect(prices.filter((price) => !format.test(price)), 'prices without two decimals').to.deep.equal([]));
    });

    /**
     * BUG-33 | Severity: Medium | 6 Special Users › Verify the application with visual_user
     * Step:     Select "Price (low to high)" and check the displayed prices.
     * Expected: The displayed prices are in ascending order.
     * Actual:   The list is sorted by the hidden real prices, so the displayed prices look unsorted (first item $35.47).
     */
    itKnownBug('Step 4 - Select "Price (low to high)" and check the displayed prices', 'BUG-33', () => {
      sorting.selectSort('Price (low to high)');
      sorting.displayedPrices().then((prices) => expect(prices).to.deep.equal([...prices].sort((a, b) => a - b)));
    });

    it('Step 5 - Open the details page of every product', () => {
      specialUsers.detailsNamesAndPrices(ALL).should('deep.equal', ALL.map((p) => ({ name: p.name, price: formatPrice(p.price) })));
    });

    /**
     * BUG-34 | Severity: Medium | 6 Special Users › Verify the application with visual_user
     * Step:     Open the cart and compare the prices with the Products page.
     * Expected: The prices in the cart match the Products page.
     * Actual:   The cart shows different (the real) prices, e.g. Backpack $29.99 vs $57.04 on the list.
     */
    itKnownBug('Step 6 - Open the cart and compare the prices with the Products page', 'BUG-34', () => {
      productList.card(BACKPACK).find('[data-test="inventory-item-price"]').invoke('text').then((listPrice) => {
        productList.addToCart(BACKPACK);
        productList.openCart();
        // Wait for the cart page: the Products page has a Backpack card with a price, too.
        cy.location('pathname').should('eq', URLS.cart);
        cart.item(BACKPACK).find('[data-test="inventory-item-price"]').should('have.text', listPrice);
      });
    });

    /**
     * BUG-35 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the product images.
     * Expected: Every product shows its own, correct image.
     * Actual:   Sauce Labs Backpack shows a wrong image (dog photo, sl-404.jpg).
     */
    itKnownBug('Step 7 - Check the product images', 'BUG-35', () => {
      productList.imageSources().then((sources) => {
        expect(ALL.map((p, i) => sources[i]?.includes(p.image)), 'correct image of every product').to.deep.equal(ALL.map(() => true));
      });
    });

    /**
     * BUG-36 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     */
    itKnownBug('Step 8 - Check the position of the cart icon', 'BUG-36', () => {
      specialUsers.cartIconPosition().then((position) => {
        expect(position.right, 'distance from the right edge').to.be.at.most(data.cartIcon.maxDistanceFromRightEdge);
        expect(position.top, 'distance from the top').to.be.at.most(data.cartIcon.maxTop);
      });
    });

    /**
     * BUG-37 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the alignment of the product names.
     * Expected: Every product name is left-aligned.
     * Actual:   "Sauce Labs Bolt T-Shirt" and "Sauce Labs Fleece Jacket" are right-aligned.
     */
    itKnownBug('Step 9 - Check the alignment of the product names', 'BUG-37', () => {
      specialUsers.rightAlignedNames().should('deep.equal', []);
    });

    /**
     * BUG-38 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the alignment of the "Add to cart" buttons.
     * Expected: Every button is aligned inside its product card.
     * Actual:   The button of "Test.allTheThings() T-Shirt (Red)" sticks out of the card on the right.
     */
    itKnownBug('Step 10 - Check the alignment of the "Add to cart" buttons', 'BUG-38', () => {
      specialUsers.buttonsOutsideTheirCard(ALL).should('deep.equal', []);
    });

    it('Step 11 - Complete an order', () => {
      overview.openWith(CUSTOMER, BACKPACK, BIKE_LIGHT);
      overview.total().should('have.text', data.orderTotals.total);
      overview.finish();
      cy.location('pathname').should('eq', URLS.checkoutComplete);
    });

    /**
     * BUG-39 | Severity: Medium | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the "Checkout" button on the Cart page.
     * Expected: The button is below the cart list, on the right.
     * Actual:   The button is moved to the very top of the page (y = 0), into the header.
     */
    itKnownBug('Step 12 - Check the position of the "Checkout" button on the Cart page', 'BUG-39', () => {
      cart.addToCart(BACKPACK);
      cart.openCart();
      specialUsers.isCheckoutButtonBelowCartList().should('equal', true);
    });

    /**
     * BUG-36 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Check the position of the cart icon.
     * Expected: The cart icon is in the top right corner of the header.
     * Actual:   The cart icon is displayed in the middle, below the "Swag Labs" title – on every page (Products, details, Cart, Checkout, Complete, Dynamic Catalog).
     */
    it('Step 13 - Click on the product images one by one', () => {
      specialUsers.openedDetailsNamesViaImages(ALL).should('deep.equal', ALL_NAMES);
    });

    it('Step 14 - Complete an order and click on "Generate PDF order"', () => {
      // The list shows random prices (BUG-31), but the receipt must contain the real ones.
      overview.placeOrder(CUSTOMER, BACKPACK, BIKE_LIGHT);
      edgeCases.downloadPdfReceipt(overview.generatePdfButton).then((receipt) => {
        expect(receipt.lines).to.include.members(data.pdfLines.visual);
      });
    });

    /**
     * BUG-40 | Severity: Low | 6 Special Users › Verify the application with visual_user
     * Step:     Open the hidden page /inventory-long.html.
     * Expected: The page looks like for standard_user.
     * Actual:   Same visual bugs: random prices, wrong Backpack image, misplaced cart icon; the 3rd and 4th names are right-aligned and the button of the 6th item (Bolt T-Shirt (XL)) sticks out – the bugs follow the list position, not the product.
     */
    itKnownBug('Step 15 - Open the hidden page /inventory-long.html', 'BUG-40', () => {
      specialUsers.openLongProducts();
      specialUsers.brokenImageCount().then((broken) => {
        specialUsers.rightAlignedNames().then((rightAligned) => {
          expect({ broken, rightAligned }, 'broken images and right-aligned names').to.deep.equal({ broken: 0, rightAligned: [] });
        });
      });
    });

    itKnownBug('Step 16 - Compare the other pages with the standard_user baseline', 'BUG-36', function () {
      skipWhileUpdatingBaseline(this);
      // The misplaced cart icon is on every page, so even the "clean" details page differs.
      // The page-by-page comparison of visual_user is in 8 Visual › Case 3.
      expectPagesToMatchBaseline(USERS.visual, ['productDetails']);
    });

    it('Step 17 - With Backpack and Bike Light in the cart open checkout-step-two.html directly', () => {
      expectCorrectDirectOverviewTotals();
    });

    it('Step 18 - Check the Dynamic Catalog pages, the About link, the footer links and the image alt texts', () => {
      expectDynamicCatalogFooterAndAltTexts();
    });
  });

  // ------------------------------------------------------------------------------------------
  describe('Case 5 - Verify that carts are separated between users', () => {
    it('Step 1 - Log in as "error_user", add products to the cart, log out without ordering', () => {
      login.loginViaUi(USERS.error);
      login.addToCart(...ADDABLE);
      login.cartBadge().should('have.text', String(ADDABLE.length));
      login.logout();
      cy.location('pathname').should('eq', URLS.login);
    });

    /**
     * BUG-41 | Severity: Critical | 6 Special Users › Verify that carts are separated between users
     * Step:     Log in as "visual_user" and check the cart.
     * Expected: The cart of visual_user is empty.
     * Actual:   The cart contains the 3 products of error_user (badge 3) – logout does not clear the cart.
     */
    itKnownBug('Step 2 - Log in as "visual_user" and check the cart', 'BUG-41', () => {
      login.loginViaUi(USERS.error);
      login.addToCart(...ADDABLE);
      login.logout();
      login.loginViaUi(USERS.visual);
      cart.openCart();
      cart.title().should('have.text', 'Your Cart');
      cart.cartItems().should('not.exist');
    });
  });
});
