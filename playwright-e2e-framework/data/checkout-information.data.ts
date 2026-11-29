import { CUSTOMER, PAGE_TITLES, PRODUCTS } from './common.data';

/** Test data of tests/4.1-checkout-information.spec.ts */
export const checkoutInformationData = {
  title: PAGE_TITLES.checkoutInformation,
  overviewTitle: PAGE_TITLES.checkoutOverview,
  cartTitle: PAGE_TITLES.cart,
  /** Precondition: these products are in the cart. */
  products: [PRODUCTS.backpack, PRODUCTS.boltTShirt],
  placeholders: { firstName: 'First Name', lastName: 'Last Name', postalCode: 'Zip/Postal Code' },
  buttons: { cancel: 'Cancel', continue: 'Continue' },
  customer: CUSTOMER,
  errors: {
    firstNameRequired: 'Error: First Name is required',
    lastNameRequired: 'Error: Last Name is required',
    postalCodeRequired: 'Error: Postal Code is required',
  },
} as const;
