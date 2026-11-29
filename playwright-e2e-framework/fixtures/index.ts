import { test as base, expect } from '@playwright/test';
import { LoginSupport } from '@support/login.support';
import { ProductListSupport } from '@support/product-list.support';
import { ProductSortingSupport } from '@support/product-sorting.support';
import { CartSupport } from '@support/cart.support';
import { CheckoutInformationSupport } from '@support/checkout-information.support';
import { CheckoutOverviewSupport } from '@support/checkout-overview.support';
import { LogoutSupport } from '@support/logout.support';
import { SpecialUsersSupport } from '@support/special-users.support';
import { EdgeCasesSupport } from '@support/edge-cases.support';
import { VisualSupport } from '@support/visual.support';

/**
 * Custom fixtures: every test can ask for the support classes it needs, e.g.
 *   test('…', async ({ login, cart }) => { … })
 * Playwright creates them lazily (only the requested ones) with the test's own `page`.
 */
type SupportFixtures = {
  login: LoginSupport;
  productList: ProductListSupport;
  productSorting: ProductSortingSupport;
  cart: CartSupport;
  checkoutInformation: CheckoutInformationSupport;
  checkoutOverview: CheckoutOverviewSupport;
  logout: LogoutSupport;
  specialUsers: SpecialUsersSupport;
  edgeCases: EdgeCasesSupport;
  visual: VisualSupport;
};

export const test = base.extend<SupportFixtures>({
  login: async ({ page }, use) => use(new LoginSupport(page)),
  productList: async ({ page }, use) => use(new ProductListSupport(page)),
  productSorting: async ({ page }, use) => use(new ProductSortingSupport(page)),
  cart: async ({ page }, use) => use(new CartSupport(page)),
  checkoutInformation: async ({ page }, use) => use(new CheckoutInformationSupport(page)),
  checkoutOverview: async ({ page }, use) => use(new CheckoutOverviewSupport(page)),
  logout: async ({ page }, use) => use(new LogoutSupport(page)),
  specialUsers: async ({ page }, use) => use(new SpecialUsersSupport(page)),
  edgeCases: async ({ page }, use) => use(new EdgeCasesSupport(page)),
  visual: async ({ page }, use) => use(new VisualSupport(page)),
});

export { expect };

/** Use it in a spec that must start logged out (it overrides the saved standard_user session). */
export const LOGGED_OUT = { cookies: [], origins: [] };
