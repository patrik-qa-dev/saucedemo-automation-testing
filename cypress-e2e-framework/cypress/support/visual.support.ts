import { BaseSupport } from './common/base.support';
import { testState } from './common/test-state';
import { type Customer, type Product } from './common/data';
import { loginSupport as login } from './login.support';
import { cartSupport as cart } from './cart.support';
import { checkoutInformationSupport as information } from './checkout-information.support';
import { checkoutOverviewSupport as overview } from './checkout-overview.support';

export type VisualPageKey =
  | 'login'
  | 'products'
  | 'productDetails'
  | 'cart'
  | 'checkoutInformation'
  | 'checkoutOverview'
  | 'checkoutComplete';

export interface VisualJourney {
  user: string;
  cartProducts: Product[];
  detailsProduct: Product;
  customer: Customer;
}


/**
 * Methods of e2e/8-visual.cy.ts – brings every page into a reproducible state and compares it
 * with the baseline (cypress-image-diff-js). The 6 Special Users suite reuses it.
 */
export class VisualSupport extends BaseSupport {
  /** true while the baseline is being written: npm run test:visual:update (--expose updateBaseline=true). */
  isUpdatingBaseline(): boolean {
    return Cypress.expose('updateBaseline') === true || Cypress.expose('updateBaseline') === 'true';
  }

  /** The baseline file name: <page>-<platform>, because fonts render differently on Windows / Linux / macOS. */
  snapshotName(snapshot: string): string {
    return `${snapshot}-${Cypress.platform}`;
  }

  /** Logged out, empty cart, login page displayed – so several pages can be compared in one test. */
  startFreshSession(): void {
    cy.clearAllCookies();
    cy.clearAllLocalStorage();
    login.open();
  }

  /** Walks through the shop as a real user until the requested page is displayed. */
  openPage(key: VisualPageKey, journey: VisualJourney): void {
    this.startFreshSession();
    if (key !== 'login') {
      login.login(journey.user);
      this.inventoryList({ timeout: 15_000 }).should('be.visible');
    }
    switch (key) {
      case 'login':
      case 'products':
        break;
      case 'productDetails':
        this.openProductDetailsById(journey.detailsProduct.id);
        break;
      case 'cart':
        this.addToCart(...journey.cartProducts);
        this.openCart();
        break;
      case 'checkoutInformation':
        this.addToCart(...journey.cartProducts);
        this.openCart();
        cart.checkout();
        break;
      case 'checkoutOverview':
        this.addToCart(...journey.cartProducts);
        this.openCart();
        cart.checkout();
        information.submitCustomer(journey.customer);
        break;
      case 'checkoutComplete':
        this.addToCart(...journey.cartProducts);
        this.openCart();
        cart.checkout();
        information.submitCustomer(journey.customer);
        overview.finish();
        break;
    }
    this.prepareForScreenshot();
  }

  /** Stability: every image loaded and decoded, web fonts ready, page scrolled to the top. */
  prepareForScreenshot(): void {
    // The footer is on every page after login, the login button on the login page.
    cy.get('[data-test="footer"], [data-test="login-button"]').should('be.visible');
    cy.window({ log: false }).then(async (win) => {
      const images = Array.from(win.document.images);
      images.forEach((image) => (image.loading = 'eager'));
      await Promise.all(
        images.map((image) =>
          image.complete && image.naturalWidth > 0 ? Promise.resolve() : image.decode().catch(() => undefined),
        ),
      );
      await win.document.fonts.ready;
      win.scrollTo(0, 0);
    });
  }

  /**
   * Compares the whole page with the baseline. With updateBaseline=true the old baseline is deleted
   * first, so cypress-image-diff-js saves the new screenshot as the baseline.
   */
  compareWithBaseline(snapshot: string): void {
    const name = this.snapshotName(snapshot);
    testState.comparedSnapshots.push(name);
    if (this.isUpdatingBaseline()) cy.task('deleteBaseline', name);
    cy.compareSnapshot({ name, exactName: true });
  }

  /** afterEach: puts the expected / actual / diff images of a failed comparison into the report. */
  attachDiffImagesToReport(): void {
    const names = testState.comparedSnapshots.splice(0);
    names.forEach((name) => {
      cy.task<{ title: string; value: string }[]>('collectVisualDiff', name, { log: false }).then((images) => {
        images.forEach((image) => cy.addTestContext({ title: `${name} – ${image.title}`, value: image.value }));
      });
    });
  }
}

export const visualSupport = new VisualSupport();
