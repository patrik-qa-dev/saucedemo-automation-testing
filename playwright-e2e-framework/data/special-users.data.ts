import { ALL_PRODUCTS, CUSTOMER, PRODUCTS, USERS } from './common.data';
import { productSortingData } from './product-sorting.data';

/** Test data of tests/6-special-users.spec.ts – the expected values describe the CORRECT behaviour. */
export const specialUsersData = {
  users: USERS,
  products: ALL_PRODUCTS,
  customer: CUSTOMER,
  /** Products that can be added by every user – used for the cart / checkout checks. */
  orderProducts: [PRODUCTS.backpack, PRODUCTS.bikeLight],
  /** The correct totals of Backpack + Bike Light. */
  orderTotals: { itemTotal: 'Item total: $39.98', tax: 'Tax: $3.20', total: 'Total: $43.18' },
  /** Sort options except the default one (problem_user case). */
  sortOptionsWithoutDefault: [productSortingData.nameZToA, productSortingData.priceLowToHigh, productSortingData.priceHighToLow],
  sortingCases: [productSortingData.nameAToZ, productSortingData.nameZToA, productSortingData.priceLowToHigh, productSortingData.priceHighToLow],
  /** standard_user's price list, in the default (A to Z) order. */
  correctPrices: ALL_PRODUCTS.map((product) => product.price),
  /** A price is shown with two decimals: $6.90, not $6.9 */
  priceFormat: /^\$\d+\.\d{2}$/,
  /** How many times the prices are re-rendered for the price format check (they are random). */
  priceFormatRenders: 20,
  /** BUG-34 is intermittent – how many fresh logins the cart price check tries at most. */
  cartPriceAttempts: 30,
  /** The hidden page /inventory-long.html – what standard_user gets (the CORRECT behaviour). */
  longPage: {
    correctResult: {
      productCount: 22,
      brokenImages: 0,
      firstNameAfterZToA: 'Test.allTheThings() T-Shirt (Red) (XXL)',
      sortAlerts: [] as string[],
      addedProducts: 22,
    },
  },
  /** Lines the PDF receipt must contain. */
  pdfLines: {
    /** performance_glitch_user orders the Red T-Shirt. */
    performanceGlitch: ['Test.allTheThings() T-Shirt (Red)', '15.99', 'Tax', '1.28', 'Total', '17.27'],
    /** visual_user: the receipt shows the REAL prices, not the random ones of the list. */
    visual: ['Sauce Labs Backpack', '29.99', 'Sauce Labs Bike Light', '9.99', 'Total', '43.18'],
  },
  maxLoadTimeMs: 2_000,
  aboutUrl: 'https://saucelabs.com/',
  lastNameRequiredError: 'Error: Last Name is required',
  /** The baseline screenshots of 8 Visual (tests/__screenshots__). */
  snapshots: {
    products: 'products-page.png',
    productDetails: 'product-details-page.png',
    cart: 'cart-page.png',
    checkoutInformation: 'checkout-information-page.png',
    checkoutOverview: 'checkout-overview-page.png',
    checkoutComplete: 'checkout-complete-page.png',
  },
  /** Right edge of the header in the 1280 px wide viewport – the cart icon must be near it. */
  cartIcon: { maxDistanceFromRightEdge: 80, maxTop: 30 },
} as const;
