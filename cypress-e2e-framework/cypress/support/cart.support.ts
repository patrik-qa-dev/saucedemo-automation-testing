import { BaseSupport } from './common/base.support';
import { type Product } from './common/data';

type Element = Cypress.Chainable<JQuery<HTMLElement>>;

/** Methods of e2e/3-cart.cy.ts – the Cart page. */
export class CartSupport extends BaseSupport {
  cartList = (): Element => cy.getByTestId('cart-list');
  cartItems = (): Element => cy.getByTestId('inventory-item');
  quantityHeader = (): Element => cy.getByTestId('cart-quantity-label');
  descriptionHeader = (): Element => cy.getByTestId('cart-desc-label');
  continueShoppingButton = (): Element => cy.getByTestId('continue-shopping');
  checkoutButton = (): Element => cy.getByTestId('checkout');

  /** One line of the cart (the item that contains the product name). */
  item = (product: Product): Element => cy.contains('[data-test="inventory-item"]', product.name);

  addProducts(...products: Product[]): void {
    this.addProductsFromInventory(...products);
  }

  continueShopping(): void {
    this.continueShoppingButton().click();
  }

  checkout(): void {
    this.checkoutButton().click();
  }

  /** Adds the products, opens the cart and clicks on "Checkout". */
  startCheckoutWith(...products: Product[]): void {
    this.addProducts(...products);
    this.openCart();
    this.checkout();
  }
}

export const cartSupport = new CartSupport();
