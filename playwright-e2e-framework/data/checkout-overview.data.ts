import { BUTTON_TEXT, CUSTOMER, PAGE_TITLES, PRODUCTS } from './common.data';

/** Test data of tests/4.2-checkout-overview.spec.ts */
export const checkoutOverviewData = {
  title: PAGE_TITLES.checkoutOverview,
  completeTitle: PAGE_TITLES.checkoutComplete,
  productsTitle: PAGE_TITLES.products,
  /** Precondition: these products are in the cart. */
  products: [PRODUCTS.backpack, PRODUCTS.boltTShirt],
  customer: CUSTOMER,
  quantity: '1',
  paymentInformation: 'SauceCard #31337',
  shippingInformation: 'Free Pony Express Delivery!',
  totals: { itemTotal: 'Item total: $45.98', tax: 'Tax: $3.68', total: 'Total: $49.66' },
  completeHeader: 'Thank you for your order!',
  addToCartText: BUTTON_TEXT.addToCart,
  cartCountAfterCancel: '2',
} as const;
