import common from '../../fixtures/common.json';

/** Typed access to the shared test data of cypress/fixtures/common.json. */
export type ProductKey = keyof typeof common.products;
export type Product = (typeof common.products)[ProductKey];
export type Customer = typeof common.customer;

export const USERS = common.users;
export const URLS = common.urls;
export const BUTTON_TEXT = common.buttonText;
export const PAGE_TITLES = common.pageTitles;
export const CUSTOMER = common.customer;
export const PRODUCTS = common.products;

/** All 6 products in the default order of the Products page (Name A to Z). */
export const ALL_PRODUCTS: Product[] = Object.values(common.products);

/** 'backpack' → the backpack product object */
export const product = (key: string): Product => common.products[key as ProductKey];
export const products = (keys: string[]): Product[] => keys.map(product);

/** 29.99 → "$29.99" */
export const formatPrice = (value: number): string => `$${value.toFixed(2)}`;
