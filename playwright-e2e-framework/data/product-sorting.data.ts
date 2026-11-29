import { PRODUCTS } from './common.data';

const NAMES_A_TO_Z = [
  PRODUCTS.backpack.name,
  PRODUCTS.bikeLight.name,
  PRODUCTS.boltTShirt.name,
  PRODUCTS.fleeceJacket.name,
  PRODUCTS.onesie.name,
  PRODUCTS.redTShirt.name,
];
const PRICES_LOW_TO_HIGH = [7.99, 9.99, 15.99, 15.99, 29.99, 49.99];
// The two $15.99 T-shirts keep their A-Z order in both price sorts.
const NAMES_LOW_TO_HIGH = [
  PRODUCTS.onesie.name,
  PRODUCTS.bikeLight.name,
  PRODUCTS.boltTShirt.name,
  PRODUCTS.redTShirt.name,
  PRODUCTS.backpack.name,
  PRODUCTS.fleeceJacket.name,
];
const NAMES_HIGH_TO_LOW = [
  PRODUCTS.fleeceJacket.name,
  PRODUCTS.backpack.name,
  PRODUCTS.boltTShirt.name,
  PRODUCTS.redTShirt.name,
  PRODUCTS.bikeLight.name,
  PRODUCTS.onesie.name,
];

/** Test data of tests/2.2-product-sorting.spec.ts */
export const productSortingData = {
  options: ['Name (A to Z)', 'Name (Z to A)', 'Price (low to high)', 'Price (high to low)'],
  nameAToZ: {
    option: 'Name (A to Z)',
    names: NAMES_A_TO_Z,
    first: PRODUCTS.backpack.name,
    last: PRODUCTS.redTShirt.name,
  },
  nameZToA: {
    option: 'Name (Z to A)',
    names: [...NAMES_A_TO_Z].reverse(),
    first: PRODUCTS.redTShirt.name,
    last: PRODUCTS.backpack.name,
  },
  priceLowToHigh: {
    option: 'Price (low to high)',
    names: NAMES_LOW_TO_HIGH,
    prices: PRICES_LOW_TO_HIGH,
    first: { name: PRODUCTS.onesie.name, price: '$7.99' },
    last: { name: PRODUCTS.fleeceJacket.name, price: '$49.99' },
  },
  priceHighToLow: {
    option: 'Price (high to low)',
    names: NAMES_HIGH_TO_LOW,
    prices: [...PRICES_LOW_TO_HIGH].reverse(),
    first: { name: PRODUCTS.fleeceJacket.name, price: '$49.99' },
    last: { name: PRODUCTS.onesie.name, price: '$7.99' },
  },
} as const;
