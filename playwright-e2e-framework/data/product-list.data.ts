import { ALL_PRODUCTS, BUTTON_TEXT, PAGE_TITLES, PRODUCTS, formatPrice } from './common.data';

/** Test data of tests/2.1-product-list.spec.ts */
export const productListData = {
  title: PAGE_TITLES.products,
  products: ALL_PRODUCTS,
  productCount: 6,
  defaultSort: 'Name (A to Z)',
  buttons: BUTTON_TEXT,
  footer: {
    links: [
      { name: 'X', href: 'https://x.com/saucelabs' },
      { name: 'Facebook', href: 'https://www.facebook.com/saucelabs' },
      { name: 'LinkedIn', href: 'https://www.linkedin.com/company/sauce-labs/' },
    ],
    copyright: /© \d{4} Sauce Labs\. All Rights Reserved\./,
  },
  firstProduct: PRODUCTS.backpack,
  secondProduct: PRODUCTS.bikeLight,
  detailsProduct: { ...PRODUCTS.backpack, priceText: formatPrice(PRODUCTS.backpack.price) },
} as const;
