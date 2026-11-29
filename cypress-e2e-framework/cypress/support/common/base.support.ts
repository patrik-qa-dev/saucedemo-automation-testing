import { URLS, type Product } from './data';

type Element = Cypress.Chainable<JQuery<HTMLElement>>;

/**
 * Parent class of every support class: header, cart icon, side menu, footer and the
 * "Add to cart" / "Remove" buttons of the product list.
 * Elements are functions (`title()`), because a Cypress chain cannot be reused – every call queries again.
 */
export class BaseSupport {
  // Header
  title = (): Element => cy.getByTestId('title');
  cartLink = (): Element => cy.getByTestId('shopping-cart-link');
  cartBadge = (): Element => cy.getByTestId('shopping-cart-badge');
  sortDropdown = (): Element => cy.getByTestId('product-sort-container');
  activeSortOption = (): Element => cy.getByTestId('active-option');

  // Side menu – the visible <img data-test="open-menu"> is covered by a <button>, so we use the button.
  menuButton = (): Element => cy.get('#react-burger-menu-btn');
  closeMenuButton = (): Element => cy.get('#react-burger-cross-btn');
  /** The sliding panel has no data-test, its aria-hidden tells if it is open. */
  menuPanel = (): Element => cy.get('.bm-menu-wrap');
  allItemsLink = (): Element => cy.getByTestId('inventory-sidebar-link');
  dynamicCatalogLink = (): Element => cy.getByTestId('dynamic-catalog-sidebar-link');
  aboutLink = (): Element => cy.getByTestId('about-sidebar-link');
  logoutLink = (): Element => cy.getByTestId('logout-sidebar-link');
  resetAppStateLink = (): Element => cy.getByTestId('reset-sidebar-link');

  // Footer
  footer = (): Element => cy.getByTestId('footer');
  footerCopy = (): Element => cy.getByTestId('footer-copy');

  // Product list
  inventoryList = (options?: Partial<Cypress.Timeoutable>): Element => cy.getByTestId('inventory-list', options);
  productNames = (): Element => cy.getByTestId('inventory-item-name');
  productPrices = (): Element => cy.getByTestId('inventory-item-price');

  // ---------- navigation ----------

  visit(path: string): void {
    cy.visit(path);
  }

  openProducts(): void {
    cy.visit(URLS.inventory);
    this.inventoryList({ timeout: 15_000 }).should('be.visible');
  }

  /** Opens the hidden page /inventory-long.html (22 products). Slow users need ~10 s. */
  openLongProducts(): void {
    cy.visit(URLS.inventoryLong);
    this.inventoryList({ timeout: 20_000 }).should('be.visible');
  }

  openProductDetailsById(id: number): void {
    cy.visit(`${URLS.productDetails}${id}`);
    this.waitForDetailsPage();
  }

  /** The details page uses the same data-test names as the list – its "Back to products" button identifies it. */
  waitForDetailsPage(): void {
    cy.getByTestId('back-to-products').should('be.visible');
  }

  openCart(): void {
    this.cartLink().click();
  }

  // ---------- side menu ----------

  openMenu(): void {
    this.menuButton().click();
    this.menuPanel().should('have.attr', 'aria-hidden', 'false');
  }

  closeMenu(): void {
    this.closeMenuButton().click();
    this.menuPanel().should('have.attr', 'aria-hidden', 'true');
  }

  logout(): void {
    this.openMenu();
    this.logoutLink().click();
  }

  resetAppState(): void {
    this.openMenu();
    this.resetAppStateLink().click();
  }

  // ---------- products ----------

  addToCartButton = (product: Product): Element => cy.getByTestId(`add-to-cart-${product.slug}`);
  removeButton = (product: Product): Element => cy.getByTestId(`remove-${product.slug}`);
  /** The button of a product card, whatever its current text is. */
  productButton = (product: Product): Element =>
    cy.get(`[data-test="add-to-cart-${product.slug}"], [data-test="remove-${product.slug}"]`);
  productTitleLink = (product: Product): Element => cy.getByTestId(`item-${product.id}-title-link`);
  /** The image of a product card – it is a link to the details page, too. */
  productImageLink = (product: Product): Element => cy.getByTestId(`item-${product.id}-img-link`);

  addToCart(...products: Product[]): void {
    products.forEach((product) => this.addToCartButton(product).click());
  }

  removeFromCart(...products: Product[]): void {
    products.forEach((product) => this.removeButton(product).click());
  }

  addProductsFromInventory(...products: Product[]): void {
    this.openProducts();
    this.addToCart(...products);
  }

  /** The number in the cart badge, 0 when there is no badge. */
  cartCount(): Cypress.Chainable<number> {
    return cy.get('body').then(($body) => {
      const badge = $body.find('[data-test="shopping-cart-badge"]');
      return badge.length ? Number(badge.text()) : 0;
    });
  }

  selectSort(option: string): void {
    this.sortDropdown().select(option);
  }

  displayedNames(): Cypress.Chainable<string[]> {
    return this.productNames().then(($names) => [...$names].map((name) => name.innerText.trim()));
  }

  /** "$29.99" → 29.99 */
  displayedPrices(): Cypress.Chainable<number[]> {
    return this.productPrices().then(($prices) => [...$prices].map((price) => Number(price.innerText.replace('$', ''))));
  }
}
