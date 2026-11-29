import { CUSTOMER, PRODUCTS, USERS } from './common.data';

export type VisualPageKey =
  | 'login'
  | 'products'
  | 'productDetails'
  | 'cart'
  | 'checkoutInformation'
  | 'checkoutOverview'
  | 'checkoutComplete';

export interface VisualPage {
  key: VisualPageKey;
  /** number inside the case: Case 1 › 1.<no>, Case 2 › 2.<no>, Case 3 › 3.<no> */
  no: number;
  name: string;
  /** file name of the baseline in tests/__screenshots__/ */
  snapshot: string;
}

/** Test data of tests/8-visual.spec.ts */
export const visualData = {
  baselineUser: USERS.standard,
  visualUser: USERS.visual,
  /** Products in the cart on the Cart / Checkout pages. */
  cartProducts: [PRODUCTS.backpack, PRODUCTS.bikeLight],
  detailsProduct: PRODUCTS.backpack,
  customer: CUSTOMER,
  pages: [
    { key: 'login', no: 1, name: 'Login page', snapshot: 'login-page.png' },
    { key: 'products', no: 2, name: 'Products page', snapshot: 'products-page.png' },
    { key: 'productDetails', no: 3, name: 'Product details page', snapshot: 'product-details-page.png' },
    { key: 'cart', no: 4, name: 'Cart page', snapshot: 'cart-page.png' },
    { key: 'checkoutInformation', no: 5, name: 'Checkout Information page', snapshot: 'checkout-information-page.png' },
    { key: 'checkoutOverview', no: 6, name: 'Checkout Overview page', snapshot: 'checkout-overview-page.png' },
    { key: 'checkoutComplete', no: 7, name: 'Checkout Complete page', snapshot: 'checkout-complete-page.png' },
  ] satisfies VisualPage[],
} as const;
