/**
 * Shared test data used by several specs: users, password, products and URLs.
 * Every spec also has its own data file (e.g. login.spec.ts → login.data.ts).
 */

/**
 * saucedemo's public demo password – override it with the SAUCE_PASSWORD env variable.
 * `||` (not `??`): an unset GitHub secret arrives as an empty string.
 */
export const PASSWORD = process.env.SAUCE_PASSWORD || 'secret_sauce';

export const USERS = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
  error: 'error_user',
  visual: 'visual_user',
} as const;

export type Username = (typeof USERS)[keyof typeof USERS];

export interface Product {
  /** id in /inventory-item.html?id=… and in data-test="item-<id>-title-link" */
  id: number;
  name: string;
  /** used in data-test="add-to-cart-<slug>" and data-test="remove-<slug>" */
  slug: string;
  price: number;
  description: string;
  /** start of the correct image file name, e.g. /assets/sauce-backpack-1200x1500-….jpg */
  image: string;
}

export const PRODUCTS = {
  backpack: {
    id: 4,
    name: 'Sauce Labs Backpack',
    slug: 'sauce-labs-backpack',
    price: 29.99,
    description:
      'carry.allTheThings() with the sleek, streamlined Sly Pack that melds uncompromising style with unequaled laptop and tablet protection.',
    image: 'sauce-backpack',
  },
  bikeLight: {
    id: 0,
    name: 'Sauce Labs Bike Light',
    slug: 'sauce-labs-bike-light',
    price: 9.99,
    description:
      "A red light isn't the desired state in testing but it sure helps when riding your bike at night. Water-resistant with 3 lighting modes, 1 AAA battery included.",
    image: 'bike-light',
  },
  boltTShirt: {
    id: 1,
    name: 'Sauce Labs Bolt T-Shirt',
    slug: 'sauce-labs-bolt-t-shirt',
    price: 15.99,
    description:
      'Get your testing superhero on with the Sauce Labs bolt T-shirt. From American Apparel, 100% ringspun combed cotton, heather gray with red bolt.',
    image: 'bolt-shirt',
  },
  fleeceJacket: {
    id: 5,
    name: 'Sauce Labs Fleece Jacket',
    slug: 'sauce-labs-fleece-jacket',
    price: 49.99,
    description:
      "It's not every day that you come across a midweight quarter-zip fleece jacket capable of handling everything from a relaxing day outdoors to a busy day at the office.",
    image: 'sauce-pullover',
  },
  onesie: {
    id: 2,
    name: 'Sauce Labs Onesie',
    slug: 'sauce-labs-onesie',
    price: 7.99,
    description:
      "Rib snap infant onesie for the junior automation engineer in development. Reinforced 3-snap bottom closure, two-needle hemmed sleeved and bottom won't unravel.",
    image: 'red-onesie',
  },
  redTShirt: {
    id: 3,
    name: 'Test.allTheThings() T-Shirt (Red)',
    slug: 'test.allthethings()-t-shirt-(red)',
    price: 15.99,
    description:
      'This classic Sauce Labs t-shirt is perfect to wear when cozying up to your keyboard to automate a few tests. Super-soft and comfy ringspun combed cotton.',
    image: 'red-tatt',
  },
} as const satisfies Record<string, Product>;

/** All 6 products in the default order of the Products page (Name A to Z). */
export const ALL_PRODUCTS: readonly Product[] = Object.values(PRODUCTS);

export const URLS = {
  login: '/',
  inventory: '/inventory.html',
  /** Hidden page with 22 products (size variants) – not linked anywhere in the UI. */
  inventoryLong: '/inventory-long.html',
  cart: '/cart.html',
  checkoutStepOne: '/checkout-step-one.html',
  checkoutStepTwo: '/checkout-step-two.html',
  checkoutComplete: '/checkout-complete.html',
  productDetails: (id: number): string => `/inventory-item.html?id=${id}`,
} as const;

/** URL patterns for expect(page).toHaveURL(). */
export const URL_PATTERNS = {
  login: /saucedemo\.com\/$/,
  inventory: /\/inventory\.html$/,
  inventoryLong: /\/inventory-long\.html$/,
  productDetails: /\/inventory-item\.html\?id=\d+$/,
  cart: /\/cart\.html$/,
  checkoutStepOne: /\/checkout-step-one\.html$/,
  checkoutStepTwo: /\/checkout-step-two\.html$/,
  checkoutComplete: /\/checkout-complete\.html$/,
} as const;

export const BUTTON_TEXT = {
  addToCart: 'Add to cart',
  remove: 'Remove',
} as const;

export const PAGE_TITLES = {
  products: 'Products',
  cart: 'Your Cart',
  checkoutInformation: 'Checkout: Your Information',
  checkoutOverview: 'Checkout: Overview',
  checkoutComplete: 'Checkout: Complete!',
} as const;

/** The customer data used in the manual test cases. */
export const CUSTOMER = { firstName: 'John', lastName: 'Tester', postalCode: '1051' } as const;

export type Customer = { firstName: string; lastName: string; postalCode: string };

/** 29.99 → "$29.99" */
export const formatPrice = (value: number): string => `$${value.toFixed(2)}`;
