import { type Locator, type Page } from '@playwright/test';
import { type Product } from '@data/common.data';
import { BaseSupport } from './common/base.support';

export interface CartItem {
  root: Locator;
  quantity: Locator;
  name: Locator;
  description: Locator;
  price: Locator;
}

/** Methods of tests/3-cart.spec.ts – the Cart page. */
export class CartSupport extends BaseSupport {
  readonly cartList: Locator;
  readonly cartItems: Locator;
  readonly quantityHeader: Locator;
  readonly descriptionHeader: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.cartList = page.getByTestId('cart-list');
    this.cartItems = page.getByTestId('inventory-item');
    this.quantityHeader = page.getByTestId('cart-quantity-label');
    this.descriptionHeader = page.getByTestId('cart-desc-label');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
    this.checkoutButton = page.getByTestId('checkout');
  }

  item(product: Product): CartItem {
    const root = this.cartItems.filter({ hasText: product.name });
    return {
      root,
      quantity: root.getByTestId('item-quantity'),
      name: root.getByTestId('inventory-item-name'),
      description: root.getByTestId('inventory-item-desc'),
      price: root.getByTestId('inventory-item-price'),
    };
  }

  /** Precondition of the cart suite: the products are added on the Products page. */
  async addProducts(...products: Product[]): Promise<void> {
    await this.addProductsFromInventory(...products);
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }

  /** Adds the products, opens the cart and clicks on "Checkout". */
  async startCheckoutWith(...products: Product[]): Promise<void> {
    await this.addProducts(...products);
    await this.openCart();
    await this.checkout();
  }
}
