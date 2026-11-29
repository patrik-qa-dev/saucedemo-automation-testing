import { type Page, type TestInfo } from '@playwright/test';
import { URL_PATTERNS, type Customer, type Product } from '@data/common.data';
import { type VisualPageKey } from '@data/visual.data';
import { BaseSupport } from './common/base.support';
import { LoginSupport } from './login.support';
import { CartSupport } from './cart.support';
import { CheckoutInformationSupport } from './checkout-information.support';
import { CheckoutOverviewSupport } from './checkout-overview.support';

export interface VisualJourney {
  user: string;
  cartProducts: readonly Product[];
  detailsProduct: Product;
  customer: Customer;
}

/** Options of every full-page comparison (the global options are in playwright.config.ts). */
export const FULL_PAGE = { fullPage: true } as const;

/**
 * Methods of tests/8-visual.spec.ts – brings every page into a reproducible state before a screenshot.
 * The 6 Special Users suite reuses it to compare other users' pages with the same baseline.
 */
export class VisualSupport extends BaseSupport {
  private readonly login: LoginSupport;
  private readonly cart: CartSupport;
  private readonly information: CheckoutInformationSupport;
  private readonly overview: CheckoutOverviewSupport;

  constructor(page: Page) {
    super(page);
    this.login = new LoginSupport(page);
    this.cart = new CartSupport(page);
    this.information = new CheckoutInformationSupport(page);
    this.overview = new CheckoutOverviewSupport(page);
  }

  /**
   * Walks through the shop as a real user until the requested page is displayed.
   * Every page is reached through the UI, so the app state is the same as in the manual tests.
   */
  async openPage(key: VisualPageKey, journey: VisualJourney): Promise<void> {
    await this.startFreshSession();
    if (key === 'login') {
      await this.prepareForScreenshot();
      return;
    }

    await this.login.login(journey.user);
    await this.page.waitForURL(URL_PATTERNS.inventory, { timeout: 15_000 });

    switch (key) {
      case 'products':
        break;
      case 'productDetails':
        await this.openProductDetailsById(journey.detailsProduct.id);
        break;
      case 'cart':
        await this.addToCart(...journey.cartProducts);
        await this.openCart();
        break;
      case 'checkoutInformation':
        await this.addToCart(...journey.cartProducts);
        await this.openCart();
        await this.cart.checkout();
        break;
      case 'checkoutOverview':
        await this.addToCart(...journey.cartProducts);
        await this.openCart();
        await this.cart.checkout();
        await this.information.submitCustomer(journey.customer);
        break;
      case 'checkoutComplete':
        await this.addToCart(...journey.cartProducts);
        await this.openCart();
        await this.cart.checkout();
        await this.information.submitCustomer(journey.customer);
        await this.overview.finish();
        break;
    }
    await this.prepareForScreenshot();
  }

  /**
   * Logged out, empty cart, login page displayed – so several pages can be compared in one test
   * without the cart of the previous page (the cart lives in localStorage).
   */
  async startFreshSession(): Promise<void> {
    await this.page.context().clearCookies();
    await this.login.open();
    await this.page.evaluate(() => window.localStorage.clear());
    await this.login.open();
  }

  /**
   * Stability before a screenshot:
   *  - every image is loaded (lazy images are switched to eager) and decoded,
   *  - the web fonts are ready,
   *  - the page is scrolled back to the top.
   */
  async prepareForScreenshot(): Promise<void> {
    await this.page.waitForLoadState('load');
    await this.page.evaluate(async () => {
      const images = Array.from(document.images);
      images.forEach((image) => (image.loading = 'eager'));
      await Promise.all(
        images.map((image) =>
          image.complete && image.naturalWidth > 0 ? Promise.resolve() : image.decode().catch(() => undefined),
        ),
      );
      await document.fonts.ready;
      window.scrollTo(0, 0);
    });
  }

  /**
   * true while the baseline is being written (`--update-snapshots`).
   * Only "8 Visual › Case 1 – Baseline" may write it – the comparison tests are skipped then,
   * otherwise visual_user's buggy pages would overwrite the correct baseline.
   */
  isUpdatingBaseline(testInfo: TestInfo): boolean {
    return testInfo.config.updateSnapshots === 'all' || testInfo.config.updateSnapshots === 'changed';
  }
}
