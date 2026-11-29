import { type Dialog, type Locator, type Page } from '@playwright/test';
import { type Product } from '@data/common.data';
import { BaseSupport } from './common/base.support';
import { ProductListSupport } from './product-list.support';
import { CartSupport } from './cart.support';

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

export interface NameAlignment {
  name: string;
  textAlign: string;
}

/**
 * Methods of tests/6-special-users.spec.ts – measurements and checks for the bug-hunting users
 * (problem_user, performance_glitch_user, error_user, visual_user).
 */
export class SpecialUsersSupport extends BaseSupport {
  private readonly productList: ProductListSupport;
  private readonly cart: CartSupport;

  constructor(page: Page) {
    super(page);
    this.productList = new ProductListSupport(page);
    this.cart = new CartSupport(page);
  }

  // ---------- timing ----------

  /**
   * Runs an action and measures how long it takes until the target element is visible.
   * The wait itself is long (15 s), so the test fails with a readable number ("5005 ms")
   * instead of a timeout.
   */
  async measureUntilVisible(action: () => Promise<void>, target: Locator): Promise<number> {
    const start = Date.now();
    await action();
    await target.waitFor({ state: 'visible', timeout: 15_000 });
    return Date.now() - start;
  }

  // ---------- console errors ----------

  /** Starts collecting the uncaught JavaScript errors of the page (shown in the browser console). */
  collectPageErrors(): string[] {
    const errors: string[] = [];
    this.page.on('pageerror', (error) => errors.push(error.message));
    return errors;
  }

  // ---------- Products page ----------

  /**
   * Reads the price of a product on the Products page, adds it to the cart and reads its price in the cart.
   * visual_user's cart shows a different price only intermittently (BUG-34, roughly every 2nd–6th fresh login),
   * so it is repeated – each attempt after `logInAgain` – until the two prices differ, at most `maxAttempts` times.
   * Returns every attempt; with the bug present, the last one has different prices.
   */
  async listAndCartPricesUntilDifferent(
    product: Product,
    maxAttempts: number,
    logInAgain: () => Promise<void>,
  ): Promise<ListAndCartPrice[]> {
    const prices: ListAndCartPrice[] = [];
    for (let i = 0; i < maxAttempts; i++) {
      if (i > 0) await logInAgain();
      const list = (await this.productList.card(product).price.textContent()) ?? '';
      await this.addToCart(product);
      await this.openCart();
      const cart = (await this.cart.item(product).price.textContent()) ?? '';
      prices.push({ list, cart });
      if (list !== cart) break;
      // Empty the cart for the next attempt (the cart is kept in localStorage, even after logging in again).
      await this.removeFromCart(product);
    }
    return prices;
  }

  /** Clicks on the "Add to cart" button of every product (some of them do not react for problem_user). */
  async clickAddToCartOfEvery(products: readonly Product[]): Promise<void> {
    for (const product of products) {
      await this.addToCartButton(product).click();
    }
  }

  /** Names of the products whose button shows "Remove". */
  async productsShowingRemove(products: readonly Product[]): Promise<string[]> {
    const names: string[] = [];
    for (const product of products) {
      if ((await this.removeButton(product).count()) > 0) names.push(product.name);
    }
    return names;
  }

  /** Clicks on every product name and returns the name shown on the opened details page. */
  async openedDetailsNames(products: readonly Product[]): Promise<string[]> {
    const opened: string[] = [];
    for (const product of products) {
      await this.openProducts();
      await this.productList.openDetails(product);
      opened.push((await this.productList.detailsName.textContent()) ?? '');
    }
    return opened;
  }

  /** Clicks on every product IMAGE (not the name) and returns the name shown on the opened details page. */
  async openedDetailsNamesViaImages(products: readonly Product[]): Promise<string[]> {
    const opened: string[] = [];
    for (const product of products) {
      await this.openProducts();
      await this.productImageLink(product).click();
      await this.waitForDetailsPage();
      opened.push((await this.productList.detailsName.textContent()) ?? '');
    }
    return opened;
  }

  // ---------- hidden page /inventory-long.html ----------

  /** Number of product images that show the broken "sl-404" picture. */
  async brokenImageCount(): Promise<number> {
    const sources = await this.productList.imageSources();
    return sources.filter((src) => src.includes('sl-404')).length;
  }

  /**
   * Checks the hidden page the same way for every user: number of products, broken images,
   * sorting (Z to A) with the alerts it shows, and how many "Add to cart" buttons work.
   */
  async checkLongProductList(): Promise<LongPageResult> {
    const sortAlerts: string[] = [];
    const onDialog = async (dialog: Dialog): Promise<void> => {
      sortAlerts.push(dialog.message());
      await dialog.dismiss();
    };
    this.page.on('dialog', onDialog);
    try {
      await this.openLongProducts();
      const productCount = await this.productNames.count();
      const brokenImages = await this.brokenImageCount();
      await this.sortDropdown.selectOption({ label: 'Name (Z to A)' });
      const firstNameAfterZToA = (await this.productNames.first().textContent()) ?? '';

      // Fresh page in the default order, then click on the button of every card.
      await this.openLongProducts();
      const cards = this.page.getByTestId('inventory-item');
      const count = await cards.count();
      for (let i = 0; i < count; i++) {
        await cards.nth(i).locator('button').click();
      }
      const addedProducts = await this.page.locator('[data-test^="remove-"]').count();
      return { productCount, brokenImages, firstNameAfterZToA, sortAlerts, addedProducts };
    } finally {
      this.page.off('dialog', onDialog);
    }
  }

  /** Opens the details page of every product and tries "Add to cart" and "Remove" there. */
  async addAndRemoveOnDetailsPages(products: readonly Product[]): Promise<AddRemoveResult[]> {
    const results: AddRemoveResult[] = [];
    for (const product of products) {
      await this.openProductDetailsById(product.id);
      const before = await this.cartCount();

      await this.productList.addToCartOnDetails();
      const added = (await this.cartCount()) === before + 1;

      let removed = false;
      if (await this.productList.detailsRemoveButton.isVisible()) {
        await this.productList.removeOnDetails();
        removed = (await this.cartCount()) === before;
      }
      results.push({ name: product.name, added, removed });
    }
    return results;
  }

  /** The description shown on the details page of every product ('' when it is missing). */
  async detailsDescriptions(products: readonly Product[]): Promise<string[]> {
    const descriptions: string[] = [];
    for (const product of products) {
      await this.openProductDetailsById(product.id);
      const hasDescription = (await this.productList.detailsDescription.count()) > 0;
      descriptions.push(hasDescription ? ((await this.productList.detailsDescription.textContent()) ?? '') : '');
    }
    return descriptions;
  }

  /** Name and price shown on the details page of every product (opened by clicking on the name). */
  async detailsNamesAndPrices(products: readonly Product[]): Promise<{ name: string; price: string }[]> {
    const shown: { name: string; price: string }[] = [];
    for (const product of products) {
      await this.openProducts();
      await this.productList.openDetails(product);
      shown.push({
        name: (await this.productList.detailsName.textContent()) ?? '',
        price: (await this.productList.detailsPrice.textContent()) ?? '',
      });
    }
    return shown;
  }

  /**
   * The prices are re-rendered on every sort change. This toggles the sorting `renders` times
   * and returns every price text that was displayed.
   */
  async priceTextsOverRenders(renders: number, options: readonly [string, string]): Promise<string[]> {
    const texts: string[] = [];
    for (let i = 0; i < renders; i++) {
      await this.selectSort(options[i % 2] ?? options[0]);
      texts.push(...(await this.productPrices.allTextContents()));
    }
    return texts;
  }

  // ---------- layout (visual_user) ----------

  async cartIconPosition(): Promise<{ right: number; top: number; viewportWidth: number }> {
    const box = await this.cartLink.boundingBox();
    const viewport = this.page.viewportSize();
    if (!box || !viewport) throw new Error('The cart icon is not rendered');
    return { right: viewport.width - (box.x + box.width), top: box.y, viewportWidth: viewport.width };
  }

  async productNameAlignments(): Promise<NameAlignment[]> {
    return this.productNames.evaluateAll((names) =>
      names.map((name) => ({ name: name.textContent ?? '', textAlign: getComputedStyle(name).textAlign })),
    );
  }

  /** Names of the products whose "Add to cart" button sticks out of the product card. */
  async buttonsOutsideTheirCard(products: readonly Product[]): Promise<string[]> {
    const outside: string[] = [];
    for (const product of products) {
      const card = this.productList.card(product);
      const cardBox = await card.root.boundingBox();
      const buttonBox = await card.button.boundingBox();
      if (!cardBox || !buttonBox) continue;
      if (buttonBox.x + buttonBox.width > cardBox.x + cardBox.width || buttonBox.x < cardBox.x) {
        outside.push(product.name);
      }
    }
    return outside;
  }

  /** true when the "Checkout" button is below the cart list (its correct place). */
  async isCheckoutButtonBelowCartList(): Promise<boolean> {
    const list = await this.cart.cartList.boundingBox();
    const button = await this.cart.checkoutButton.boundingBox();
    if (!list || !button) return false;
    return button.y >= list.y + list.height;
  }
}
