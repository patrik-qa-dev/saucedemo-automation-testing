import { BUTTON_TEXT, PAGE_TITLES, PRODUCTS } from './common.data';

/** Test data of tests/3-cart.spec.ts */
export const cartData = {
  title: PAGE_TITLES.cart,
  checkoutTitle: PAGE_TITLES.checkoutInformation,
  productsTitle: PAGE_TITLES.products,
  columnHeaders: { quantity: 'QTY', description: 'Description' },
  /** Precondition: these products are in the cart. */
  products: [PRODUCTS.backpack, PRODUCTS.bikeLight],
  quantity: '1',
  buttons: { continueShopping: 'Continue Shopping', checkout: 'Checkout', remove: BUTTON_TEXT.remove },
} as const;
