import { BaseSupport } from './common/base.support';
import { URLS } from './common/data';

type Element = Cypress.Chainable<JQuery<HTMLElement>>;

export interface PdfReceipt {
  fileName: string;
  lines: string[];
}

/**
 * Methods of e2e/7-edge-cases.cy.ts – Dynamic Catalog, links, accessibility, the PDF receipt.
 * The 6 Special Users suite reuses the Dynamic Catalog, footer and alt text checks.
 */
export class EdgeCasesSupport extends BaseSupport {
  // Dynamic Catalog
  dynamicCatalogSubmenuItems = (): Element => cy.get('[data-test="dynamic-catalog-submenu"] a');
  lazyLoadLink = (): Element => cy.getByTestId('dynamic-catalog-lazy-load-link');
  spinnerLink = (): Element => cy.getByTestId('dynamic-catalog-spinner-link');
  sliderLink = (): Element => cy.getByTestId('dynamic-catalog-slider-link');
  lazyLoadProductNames = (): Element => cy.get('[data-test^="lazy-load-item-"][data-test$="-name"]');
  lazyLoadSentinel = (): Element => cy.getByTestId('dynamic-catalog-lazy-load-sentinel');
  spinner = (): Element => cy.getByTestId('dynamic-catalog-spinner');
  spinnerProducts = (options?: Partial<Cypress.Timeoutable>): Element =>
    cy.get('[data-test^="spinner-item-"]:not([data-test*="-img"]):not([data-test*="-name"]):not([data-test*="-price"])', options);
  sliderProductName = (options?: Partial<Cypress.Timeoutable>): Element => cy.getByTestId('dynamic-catalog-slider-item-name', options);
  sliderDot = (index: number): Element => cy.getByTestId(`dynamic-catalog-slider-dot-${index}`);

  /** A social link of the footer by its data-test, e.g. "social-x". */
  footerLink = (testId: string): Element => cy.getByTestId(testId);

  // ---------- Dynamic Catalog ----------

  openDynamicCatalogMenu(): void {
    this.openMenu();
    this.dynamicCatalogLink().click();
  }

  openLazyLoad(): void {
    this.openDynamicCatalogMenu();
    this.lazyLoadLink().click();
  }

  openSpinner(): void {
    this.openDynamicCatalogMenu();
    this.spinnerLink().click();
  }

  openSlider(): void {
    this.openDynamicCatalogMenu();
    this.sliderLink().click();
  }

  /** Scrolls to the end of the Lazy Load list, which loads the next products. */
  scrollLazyLoadToBottom(): void {
    this.lazyLoadSentinel().scrollIntoView();
    cy.scrollTo('bottom', { ensureScrollable: false });
  }

  clickSliderDot(index: number): void {
    this.sliderDot(index).click();
  }

  // ---------- links & accessibility ----------

  /** Texts of the links in the footer. */
  footerLinkTexts(): Cypress.Chainable<string[]> {
    return this.footer().then(($footer) => [...$footer.find('a')].map((link) => link.innerText.trim()));
  }

  /** The src of every <img> whose alt text is empty or missing. */
  imagesWithoutAltText(): Cypress.Chainable<string[]> {
    return cy.get('body').then(($body) =>
      [...$body.find('img')].filter((image) => !image.getAttribute('alt')?.trim()).map((image) => image.getAttribute('src') ?? ''),
    );
  }

  /** Buttons without an accessible name (no text, no aria-label, no value). */
  buttonsWithoutName(): Cypress.Chainable<string[]> {
    return cy.get('body').then(($body) =>
      [...$body.find('button, input[type="submit"], input[type="button"]')]
        .filter((button) => !button.textContent?.trim() && !button.getAttribute('aria-label')?.trim() && !(button as unknown as HTMLInputElement).value?.trim())
        .map((button) => button.outerHTML.slice(0, 80)),
    );
  }

  /** Number of <h1> headings on each of the given pages. */
  mainHeadingCounts(paths: string[]): Cypress.Chainable<Record<string, number>> {
    const counts: Record<string, number> = {};
    paths.forEach((path) => {
      cy.visit(path);
      this.footer().should('be.visible');
      cy.get('body').then(($body) => (counts[path] = $body.find('h1').length));
    });
    return cy.then(() => counts);
  }

  openNonExistentProduct(id: number): void {
    cy.visit(`${URLS.productDetails}${id}`);
    this.waitForDetailsPage();
  }

  // ---------- PDF receipt ----------

  /** Overrides the browser's time zone (Chrome DevTools Protocol) – Cypress has no option for it. */
  setBrowserTimezone(timezoneId: string): void {
    cy.wrap(
      Cypress.automation('remote:debugger:protocol', { command: 'Emulation.setTimezoneOverride', params: { timezoneId } }),
      { log: false },
    );
  }

  /** Clicks on "Generate PDF order", waits for the download and reads the text of the PDF. */
  // ---------- hidden page /inventory-long.html (Case 8) ----------

  longPageProductNames(): Cypress.Chainable<string[]> {
    this.openLongProducts();
    return this.productNames().then(($names) => [...$names].map((name) => name.innerText));
  }

  /** Clicks on a product name of the long list and waits for the details page. */
  openLongProductDetails(name: string): void {
    this.openLongProducts();
    this.productNames().filter((_, el) => el.innerText === name).first().click();
    this.waitForDetailsPage();
  }

  /** Adds size variants on the long list by the slug of their "Add to cart" button. */
  addLongVariantsToCart(slugs: string[]): void {
    this.openLongProducts();
    slugs.forEach((slug) => cy.getByTestId(`add-to-cart-${slug}`).click());
  }

  // ---------- session and keyboard (Case 9) ----------

  /** Expiry (Unix seconds) of the session-username cookie, -1 when there is no such cookie. */
  sessionCookieExpiry(): Cypress.Chainable<number> {
    return cy.getCookie('session-username').then((cookie) => cookie?.expiry ?? -1);
  }

  /** The product ids kept in the browser's localStorage (the cart of the app). */
  cartInLocalStorage(): Cypress.Chainable<number[]> {
    return cy.window().then((win) => {
      const value = win.localStorage.getItem('cart-contents');
      return value ? (JSON.parse(value) as number[]) : [];
    });
  }

  /** data-test of the element that has the keyboard focus ("" for the page body). */
  focusedTestId(): Cypress.Chainable<string> {
    return cy.document().then((doc) => doc.activeElement?.getAttribute('data-test') ?? '');
  }

  /** The style that can show the focus (outline, shadow, border) – to compare a focused and an unfocused field. */
  focusRelevantStyle(element: () => Element): Cypress.Chainable<string> {
    return element().then(($el) => {
      const style = getComputedStyle($el[0]!);
      return `outline: ${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}; shadow: ${style.boxShadow}; border: ${style.borderColor}; background: ${style.backgroundColor}`;
    });
  }

  downloadPdfReceipt(generateButton: () => Element): Cypress.Chainable<PdfReceipt> {
    cy.task('clearDownloads');
    generateButton().click();
    const waitForPdf = (triesLeft: number): Cypress.Chainable<PdfReceipt> =>
      cy.task<PdfReceipt | null>('readLatestPdf', undefined, { log: false }).then((receipt) => {
        if (receipt && receipt.lines.length > 0) return cy.wrap(receipt, { log: false });
        if (triesLeft === 0) throw new Error('The PDF receipt was not downloaded');
        return cy.wait(250, { log: false }).then(() => waitForPdf(triesLeft - 1));
      });
    return waitForPdf(40);
  }

  /** "swag-labs-order-2026-11-28_21-42-00.pdf" → "21:42" */
  timeInFileName(fileName: string): string {
    const match = /_(\d{2})-(\d{2})-\d{2}\.pdf$/.exec(fileName);
    return match ? `${match[1]}:${match[2]}` : '';
  }

  /** The order date line of the receipt, "November 28, 2026 at 10:42 PM" → "22:42" */
  timeInReceipt(lines: string[]): string {
    for (const line of lines) {
      const match = / at (\d{1,2}):(\d{2}) (AM|PM)$/.exec(line);
      if (!match) continue;
      let hours = Number(match[1]) % 12;
      if (match[3] === 'PM') hours += 12;
      return `${String(hours).padStart(2, '0')}:${match[2]}`;
    }
    return '';
  }
}

export const edgeCasesSupport = new EdgeCasesSupport();
