import { expect, type Locator, type Page } from '@playwright/test';
import { URLS, type Product } from '@data/common.data';

/**
 * Parent class of every support class.
 * Holds the parts that are the same on every logged-in page: header, cart icon, side menu, footer,
 * and the "Add to cart" / "Remove" buttons of the product list.
 */
export class BaseSupport {
  // Header
  readonly title: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly sortDropdown: Locator;
  readonly activeSortOption: Locator;

  // Side menu
  readonly menuButton: Locator;
  readonly closeMenuButton: Locator;
  /** The sliding panel – it has no data-test attribute, its aria-hidden tells if it is open. */
  readonly menuPanel: Locator;
  readonly allItemsLink: Locator;
  readonly dynamicCatalogLink: Locator;
  readonly aboutLink: Locator;
  readonly logoutLink: Locator;
  readonly resetAppStateLink: Locator;

  // Footer
  readonly footer: Locator;
  readonly footerCopy: Locator;

  // Product list
  readonly inventoryList: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;

  constructor(readonly page: Page) {
    this.title = page.getByTestId('title');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.activeSortOption = page.getByTestId('active-option');

    // The visible <img data-test="open-menu"> is covered by a transparent <button>, so we click the button.
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.closeMenuButton = page.getByRole('button', { name: 'Close Menu' });
    this.menuPanel = page.locator('.bm-menu-wrap');
    this.allItemsLink = page.getByTestId('inventory-sidebar-link');
    this.dynamicCatalogLink = page.getByTestId('dynamic-catalog-sidebar-link');
    this.aboutLink = page.getByTestId('about-sidebar-link');
    this.logoutLink = page.getByTestId('logout-sidebar-link');
    this.resetAppStateLink = page.getByTestId('reset-sidebar-link');

    this.footer = page.getByTestId('footer');
    this.footerCopy = page.getByTestId('footer-copy');

    this.inventoryList = page.getByTestId('inventory-list');
    this.productNames = page.getByTestId('inventory-item-name');
    this.productPrices = page.getByTestId('inventory-item-price');
  }

  // ---------- navigation ----------

  async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }

  async openProducts(): Promise<void> {
    await this.goto(URLS.inventory);
    await expect(this.inventoryList).toBeVisible();
  }

  /** Opens the hidden page /inventory-long.html (22 products). Slow users need ~10 s. */
  async openLongProducts(): Promise<void> {
    await this.goto(URLS.inventoryLong);
    await expect(this.inventoryList).toBeVisible({ timeout: 20_000 });
  }

  async openProductDetailsById(id: number): Promise<void> {
    await this.goto(URLS.productDetails(id));
    await this.waitForDetailsPage();
  }

  /**
   * The details page uses the same data-test names as the product list (inventory-item-name, …).
   * Its "Back to products" button tells that the details page is really displayed.
   */
  async waitForDetailsPage(): Promise<void> {
    await this.page.getByTestId('back-to-products').waitFor();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  // ---------- side menu ----------

  async openMenu(): Promise<void> {
    await this.menuButton.click();
    await expect(this.menuPanel).toHaveAttribute('aria-hidden', 'false');
  }

  async closeMenu(): Promise<void> {
    await this.closeMenuButton.click();
    await expect(this.menuPanel).toHaveAttribute('aria-hidden', 'true');
  }

  async clickMenuItem(item: Locator): Promise<void> {
    await this.openMenu();
    await item.click();
  }

  async logout(): Promise<void> {
    await this.clickMenuItem(this.logoutLink);
  }

  async resetAppState(): Promise<void> {
    await this.clickMenuItem(this.resetAppStateLink);
  }

  // ---------- products ----------

  /** "Add to cart" button of a product on the Products page (and in the cart: "Remove"). */
  addToCartButton(product: Product): Locator {
    return this.page.getByTestId(`add-to-cart-${product.slug}`);
  }

  removeButton(product: Product): Locator {
    return this.page.getByTestId(`remove-${product.slug}`);
  }

  /** The button of a product card, whatever its current text is. */
  productButton(product: Product): Locator {
    return this.addToCartButton(product).or(this.removeButton(product));
  }

  productTitleLink(product: Product): Locator {
    return this.page.getByTestId(`item-${product.id}-title-link`);
  }

  /** The image of a product card – it is a link to the details page, too. */
  productImageLink(product: Product): Locator {
    return this.page.getByTestId(`item-${product.id}-img-link`);
  }

  async addToCart(...products: Product[]): Promise<void> {
    for (const product of products) {
      await this.addToCartButton(product).click();
    }
  }

  async removeFromCart(...products: Product[]): Promise<void> {
    for (const product of products) {
      await this.removeButton(product).click();
    }
  }

  /** Opens the Products page and adds the products to the cart. */
  async addProductsFromInventory(...products: Product[]): Promise<void> {
    await this.openProducts();
    await this.addToCart(...products);
  }

  /** The number in the cart badge, 0 when there is no badge. */
  async cartCount(): Promise<number> {
    if ((await this.cartBadge.count()) === 0) return 0;
    return Number(await this.cartBadge.textContent());
  }

  async selectSort(option: string): Promise<void> {
    await this.sortDropdown.selectOption({ label: option });
  }

  async displayedNames(): Promise<string[]> {
    return this.productNames.allTextContents();
  }

  /** The prices of the Products page as numbers: "$29.99" → 29.99 */
  async displayedPrices(): Promise<number[]> {
    const texts = await this.productPrices.allTextContents();
    return texts.map((text) => Number(text.replace('$', '')));
  }
}
