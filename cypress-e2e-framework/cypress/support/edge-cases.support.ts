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
