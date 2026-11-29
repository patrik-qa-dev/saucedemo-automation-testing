import { type Locator, type Page } from '@playwright/test';
import { type Product } from '@data/common.data';
import { BaseSupport } from './common/base.support';

export interface ProductCard {
  root: Locator;
  image: Locator;
  name: Locator;
  description: Locator;
  price: Locator;
  button: Locator;
}

/** Methods of tests/2.1-product-list.spec.ts – the Products page and the product details page. */
export class ProductListSupport extends BaseSupport {
  readonly productCards: Locator;
  readonly productImages: Locator;

  // Product details page (inventory-item.html)
  readonly detailsName: Locator;
  readonly detailsDescription: Locator;
  readonly detailsPrice: Locator;
  readonly detailsAddToCartButton: Locator;
  readonly detailsRemoveButton: Locator;
  readonly backToProductsButton: Locator;

  constructor(page: Page) {
    super(page);
    this.productCards = page.getByTestId('inventory-item');
    this.productImages = page.getByTestId(/^inventory-item-.+-img$/);

    // On the details page the same data-test names are used, but only once.
    this.detailsName = page.getByTestId('inventory-item-name');
    this.detailsDescription = page.getByTestId('inventory-item-desc');
    this.detailsPrice = page.getByTestId('inventory-item-price');
    this.detailsAddToCartButton = page.getByTestId('add-to-cart');
    this.detailsRemoveButton = page.getByTestId('remove');
    this.backToProductsButton = page.getByTestId('back-to-products');
  }

  /** All parts of one product card on the Products page. */
  card(product: Product): ProductCard {
    const root = this.productCards.filter({ hasText: product.name });
    return {
      root,
      image: root.getByRole('img'),
      name: root.getByTestId('inventory-item-name'),
      description: root.getByTestId('inventory-item-desc'),
      price: root.getByTestId('inventory-item-price'),
      // getByRole('button') would also match the image and title links (they have role="button").
      button: this.productButton(product),
    };
  }

  /** The image of the product details page: data-test="item-<slug>-img" */
  detailsImage(product: Product): Locator {
    return this.page.getByTestId(`item-${product.slug}-img`);
  }

  async openDetails(product: Product): Promise<void> {
    await this.productTitleLink(product).click();
    await this.waitForDetailsPage();
  }

  async addToCartOnDetails(): Promise<void> {
    await this.detailsAddToCartButton.click();
  }

  async removeOnDetails(): Promise<void> {
    await this.detailsRemoveButton.click();
  }

  async backToProducts(): Promise<void> {
    await this.backToProductsButton.click();
  }

  /** The src attributes of the 6 product images, in display order. */
  async imageSources(): Promise<string[]> {
    return this.productImages.evaluateAll((images) => images.map((image) => image.getAttribute('src') ?? ''));
  }
}
