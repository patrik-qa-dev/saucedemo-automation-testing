import { BaseSupport } from './common/base.support';
import { type Product, URLS } from './common/data';
import { productListSupport as productList } from './product-list.support';
import { cartSupport as cart } from './cart.support';

export interface AddRemoveResult {
  name: string;
  added: boolean;
  removed: boolean;
}

export interface ListAndCartPrice {
  list: string;
  cart: string;
}

/** What the hidden page /inventory-long.html does for a user (compared with standard_user's result). */
export interface LongPageResult {
  productCount: number;
  brokenImages: number;
  firstNameAfterZToA: string;
  sortAlerts: string[];
  addedProducts: number;
}

/**
 * Methods of e2e/6-special-users.cy.ts – measurements and checks for the bug-hunting users
 * (problem_user, performance_glitch_user, error_user, visual_user).
 * Cypress has no "soft assertions", so these methods COLLECT the values first; the test then makes
 * one assertion on the whole list and the report shows every difference at once.
 */
export class SpecialUsersSupport extends BaseSupport {
  // ---------- timing ----------

  /**
   * Runs an action and measures how long it takes until the target element is visible.
   * The wait is long (15 s), so the test fails with a readable number (e.g. 5012 ms), not a timeout.
   */
  measureUntilVisible(action: () => void, target: () => Cypress.Chainable<JQuery<HTMLElement>>): Cypress.Chainable<number> {
    let start = 0;
    cy.then(() => {
      start = Date.now();
    });
    action();
    target().should('be.visible');
    return cy.then(() => Date.now() - start);
  }

  // ---------- Products page ----------

  clickAddToCartOfEvery(products: Product[]): void {
    products.forEach((product) => this.addToCartButton(product).click());
  }

  /** Names of the products whose button shows "Remove". */
  productsShowingRemove(products: Product[]): Cypress.Chainable<string[]> {
    return cy.get('body').then(($body) =>
      products.filter((product) => $body.find(`[data-test="remove-${product.slug}"]`).length > 0).map((p) => p.name),
    );
  }

  /** Clicks on every product name and returns the name shown on the opened details page. */
  openedDetailsNames(products: Product[]): Cypress.Chainable<string[]> {
    const opened: string[] = [];
    products.forEach((product) => {
      this.openProducts();
      productList.openDetails(product);
      productList.detailsName().then(($name) => opened.push($name.text()));
    });
    return cy.then(() => opened);
  }

  /** Clicks on every product IMAGE (not the name) and returns the name shown on the opened details page. */
  openedDetailsNamesViaImages(products: Product[]): Cypress.Chainable<string[]> {
    const opened: string[] = [];
    products.forEach((product) => {
      this.openProducts();
      this.productImageLink(product).click();
      this.waitForDetailsPage();
      productList.detailsName().then(($name) => opened.push($name.text()));
    });
    return cy.then(() => opened);
  }

  // ---------- hidden page /inventory-long.html ----------

  /** Number of product images that show the broken "sl-404" picture. */
  brokenImageCount(): Cypress.Chainable<number> {
    return productList.imageSources().then((sources) => sources.filter((src) => src.includes('sl-404')).length);
  }

  /**
   * Checks the hidden page the same way for every user: number of products, broken images,
   * sorting (Z to A) with the alerts it shows, and how many "Add to cart" buttons work.
   */
  checkLongProductList(): Cypress.Chainable<LongPageResult> {
    const sortAlerts: string[] = [];
    cy.on('window:alert', (message: string) => {
      sortAlerts.push(message);
    });
    const result: Partial<LongPageResult> = { sortAlerts };
    this.openLongProducts();
    this.productNames().then(($names) => (result.productCount = $names.length));
    this.brokenImageCount().then((count) => (result.brokenImages = count));
    this.sortDropdown().select('Name (Z to A)');
    this.productNames().first().then(($name) => (result.firstNameAfterZToA = $name.text()));

    // Fresh page in the default order, then click on the button of every card.
    this.openLongProducts();
    cy.getByTestId('inventory-item').each(($card) => {
      cy.wrap($card).find('button').click();
    });
    cy.get('body').then(($body) => (result.addedProducts = $body.find('[data-test^="remove-"]').length));
    return cy.then(() => result as LongPageResult);
  }

  /** Opens the details page of every product and tries "Add to cart" and "Remove" there. */
  addAndRemoveOnDetailsPages(products: Product[]): Cypress.Chainable<AddRemoveResult[]> {
    const results: AddRemoveResult[] = [];
    products.forEach((product) => {
      this.openProductDetailsById(product.id);
      this.cartCount().then((before) => {
        productList.addToCartOnDetails();
        this.cartCount().then((afterAdd) => {
          const added = afterAdd === before + 1;
          cy.get('body').then(($body) => {
            if ($body.find('[data-test="remove"]').length === 0) {
              results.push({ name: product.name, added, removed: false });
              return;
            }
            productList.removeOnDetails();
            this.cartCount().then((afterRemove) => results.push({ name: product.name, added, removed: afterRemove === before }));
          });
        });
      });
    });
    return cy.then(() => results);
  }

  /** The description on the details page of every product ('' when it is missing). */
  detailsDescriptions(products: Product[]): Cypress.Chainable<string[]> {
    const descriptions: string[] = [];
    products.forEach((product) => {
      this.openProductDetailsById(product.id);
      cy.get('body').then(($body) => descriptions.push($body.find('[data-test="inventory-item-desc"]').text()));
    });
    return cy.then(() => descriptions);
  }

  /** Name and price on the details page of every product (opened by clicking on the name). */
  detailsNamesAndPrices(products: Product[]): Cypress.Chainable<{ name: string; price: string }[]> {
    const shown: { name: string; price: string }[] = [];
    products.forEach((product) => {
      this.openProducts();
      productList.openDetails(product);
      cy.get('body').then(($body) =>
        shown.push({
          name: $body.find('[data-test="inventory-item-name"]').text(),
          price: $body.find('[data-test="inventory-item-price"]').text(),
        }),
      );
    });
    return cy.then(() => shown);
  }

  /**
   * Reads the price of a product on the Products page, adds it to the cart and reads its price in the cart.
   * visual_user's cart shows a different price only intermittently (BUG-34, roughly every 2nd–6th fresh login),
   * so it is repeated – each attempt after a new login – until the two prices differ, at most `maxAttempts` times.
   * Yields every attempt; with the bug present, the last one has different prices.
   */
  listAndCartPricesUntilDifferent(
    product: Product,
    maxAttempts: number,
    username: string,
    prices: ListAndCartPrice[] = [],
  ): Cypress.Chainable<ListAndCartPrice[]> {
    if (prices.length > 0) {
      cy.clearCookies();
      cy.loginViaUi(username);
      cy.location('pathname', { timeout: 15_000 }).should('eq', URLS.inventory);
    }
    return productList
      .card(product)
      .find('[data-test="inventory-item-price"]')
      .invoke('text')
      .then((list) => {
        this.addToCart(product);
        this.openCart();
        return cart
          .item(product)
          .find('[data-test="inventory-item-price"]')
          .invoke('text')
          .then((cartPrice) => {
            const all = [...prices, { list, cart: cartPrice }];
            if (list !== cartPrice || all.length >= maxAttempts) return cy.wrap(all, { log: false });
            // Empty the cart for the next attempt (the cart is kept in localStorage, even after logging in again).
            this.removeFromCart(product);
            return this.listAndCartPricesUntilDifferent(product, maxAttempts, username, all);
          });
      });
  }

  /** The prices are re-rendered on every sort change: toggles the sorting and collects every price text. */
  priceTextsOverRenders(renders: number, options: [string, string]): Cypress.Chainable<string[]> {
    const texts: string[] = [];
    for (let i = 0; i < renders; i++) {
      this.selectSort(options[i % 2] ?? options[0]);
      this.productPrices().then(($prices) => texts.push(...[...$prices].map((price) => price.innerText)));
    }
    return cy.then(() => texts);
  }

  // ---------- layout (visual_user) ----------

  cartIconPosition(): Cypress.Chainable<{ right: number; top: number }> {
    return this.cartLink().then(($link) => {
      const box = $link[0]!.getBoundingClientRect();
      return { right: Cypress.config('viewportWidth') - box.right, top: box.top };
    });
  }

  /** Product names whose text-align is "right". */
  rightAlignedNames(): Cypress.Chainable<string[]> {
    return this.productNames().then(($names) =>
      [...$names].filter((name) => getComputedStyle(name).textAlign === 'right').map((name) => name.innerText),
    );
  }

  /** Names of the products whose button sticks out of the product card. */
  buttonsOutsideTheirCard(products: Product[]): Cypress.Chainable<string[]> {
    return cy.get('body').then(($body) =>
      products
        .filter((product) => {
          const button = $body.find(`[data-test="add-to-cart-${product.slug}"], [data-test="remove-${product.slug}"]`)[0];
          const card = button?.closest('[data-test="inventory-item"]');
          if (!button || !card) return false;
          const b = button.getBoundingClientRect();
          const c = card.getBoundingClientRect();
          return b.right > c.right || b.left < c.left;
        })
        .map((product) => product.name),
    );
  }

  /** true when the "Checkout" button is below the cart list (its correct place). */
  isCheckoutButtonBelowCartList(): Cypress.Chainable<boolean> {
    return cart.cartList().then(($list) =>
      cart.checkoutButton().then(($button) => {
        const list = $list[0]!.getBoundingClientRect();
        const button = $button[0]!.getBoundingClientRect();
        return button.top >= list.bottom;
      }),
    );
  }
}

export const specialUsersSupport = new SpecialUsersSupport();
