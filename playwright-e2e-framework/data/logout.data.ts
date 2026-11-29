import { BUTTON_TEXT, PRODUCTS } from './common.data';

/** Test data of tests/5-logout.spec.ts */
export const logoutData = {
  menuItems: ['All Items', 'Dynamic Catalog', 'About', 'Logout', 'Reset App State'],
  product: PRODUCTS.backpack,
  buttons: BUTTON_TEXT,
} as const;
