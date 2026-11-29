import { BaseSupport } from './common/base.support';
import { type Product } from './common/data';

type Element = Cypress.Chainable<JQuery<HTMLElement>>;

/** Methods of e2e/2.1-product-list.cy.ts – the Products page and the product details page. */
export class ProductListSupport extends BaseSupport {
  productCards = (): Element => cy.getByTestId('inventory-item');
  productImages = (): Element => cy.get('[data-test^="inventory-item-"][data-test$="-img"]');

  // Product details page – the same data-test names as the list, but only once.
  detailsName = (): Element => cy.getByTestId('inventory-item-name');
  detailsDescription = (): Element => cy.getByTestId('inventory-item-desc');
  detailsPrice = (): Element => cy.getByTestId('inventory-item-price');
  detailsAddToCartButton = (): Element => cy.getByTestId('add-to-cart');
  detailsRemoveButton = (): Element => cy.getByTestId('remove');
  backToProductsButton = (): Element => cy.getByTestId('back-to-products');
  detailsImage = (product: Product): Element => cy.getByTestId(`item-${product.slug}-img`);

  /** One product card on the Products page: cy.contains finds the card that contains the name. */
  card = (product: Product): Element => cy.contains('[data-test="inventory-item"]', product.name);

  openDetails(product: Product): void {
    this.productTitleLink(product).click();
    this.waitForDetailsPage();
  }

  addToCartOnDetails(): void {
    this.detailsAddToCartButton().click();
  }

  removeOnDetails(): void {
    this.detailsRemoveButton().click();
  }

  backToProducts(): void {
    this.backToProductsButton().click();
  }

  /** The src attributes of the 6 product images, in display order. */
  imageSources(): Cypress.Chainable<string[]> {
    return this.productImages().then(($images) => [...$images].map((image) => image.getAttribute('src') ?? ''));
  }
}

export const productListSupport = new ProductListSupport();
