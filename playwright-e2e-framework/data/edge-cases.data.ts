import { ALL_PRODUCTS, CUSTOMER, PRODUCTS, USERS } from './common.data';

/** Test data of tests/7-edge-cases.spec.ts */
export const edgeCasesData = {
  products: ALL_PRODUCTS,
  customer: CUSTOMER,
  dynamicCatalog: {
    subItems: ['Lazy Load', 'Spinner', 'Slider'],
    spinnerProductCount: 6,
    /** The slider dots in order: dot 0 … dot 5 */
    sliderOrder: [
      PRODUCTS.bikeLight.name,
      PRODUCTS.boltTShirt.name,
      PRODUCTS.onesie.name,
      PRODUCTS.redTShirt.name,
      PRODUCTS.backpack.name,
      PRODUCTS.fleeceJacket.name,
    ],
    sliderAutoAdvanceTimeoutMs: 5_000,
  },
  footerLinks: [
    { name: 'X', href: 'https://x.com/saucelabs' },
    { name: 'Facebook', href: 'https://www.facebook.com/saucelabs' },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/company/sauce-labs/' },
  ],
  aboutUrl: 'https://saucelabs.com/',
  legalLinks: ['Terms of Service', 'Privacy Policy'],
  nonExistentProductId: 99,
  emptyCartTotals: { itemTotal: 'Item total: $0.00', total: 'Total: $0.00' },
  spacesCustomer: { firstName: '   ', lastName: '   ', postalCode: '   ' },
  longInput: { name: 'A'.repeat(300), postalCode: '1'.repeat(100) },
  /** A "reasonable" maximum length for the checkout fields. */
  maxFieldLength: 100,
  xssInput: '<script>alert(1)</script>',
  specialUsers: [USERS.problem, USERS.performanceGlitch, USERS.error, USERS.visual],
  pdf: {
    /** The browser time zone of the PDF test – must differ from UTC to reveal BUG-52. */
    timezoneId: 'Europe/Budapest',
    products: [PRODUCTS.backpack, PRODUCTS.bikeLight],
    expectedLines: [
      'Sauce Labs Backpack',
      '29.99',
      'Sauce Labs Bike Light',
      '9.99',
      'Item total',
      '39.98',
      'Tax',
      '3.20',
      'Total',
      '43.18',
    ],
    fileNamePattern: /^swag-labs-order-\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}\.pdf$/,
    shipToHeading: 'SHIP TO',
  },
  /** Case 8 – the hidden page /inventory-long.html */
  longPage: {
    productCount: 22,
    /** A size variant whose details page is checked. */
    sizeVariant: 'Sauce Labs Fleece Jacket (M)',
    /** Size variants added to the cart: the slug of their button and their name. */
    variants: [
      { slug: 'sauce-labs-bolt-t-shirt-(m)', name: 'Sauce Labs Bolt T-Shirt (M)' },
      { slug: 'sauce-labs-fleece-jacket-(l)', name: 'Sauce Labs Fleece Jacket (L)' },
      { slug: 'test.allthethings()-t-shirt-(red)-(s)', name: 'Test.allTheThings() T-Shirt (Red) (S)' },
    ],
  },
  /** Case 9 – navigation, session and keyboard handling */
  unknownUrl: '/valami-nem-letezo-oldal',
  /** Waiting time between two reads of the session cookie – enough to see whether its expiry is renewed. */
  sessionActivityWaitMs: 2_000,
  loggedOutError: /^Epic sadface: You can only access '.+' when you are logged in.$/,
  loginTabOrder: ['username', 'password', 'login-button'],
} as const;
