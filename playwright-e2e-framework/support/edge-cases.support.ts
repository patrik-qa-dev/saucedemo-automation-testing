import { type Locator, type Page } from '@playwright/test';
import { URLS } from '@data/common.data';
import { BaseSupport } from './common/base.support';
import { readPdfLines } from './common/pdf-reader';

export interface PdfReceipt {
  fileName: string;
  lines: string[];
}

/**
 * Methods of tests/7-edge-cases.spec.ts – Dynamic Catalog, links, accessibility, the PDF receipt.
 * The 6 Special Users suite reuses the Dynamic Catalog, footer and alt text checks.
 */
export class EdgeCasesSupport extends BaseSupport {
  // Dynamic Catalog
  readonly dynamicCatalogSubmenu: Locator;
  readonly lazyLoadLink: Locator;
  readonly spinnerLink: Locator;
  readonly sliderLink: Locator;
  readonly lazyLoadProductNames: Locator;
  readonly lazyLoadSentinel: Locator;
  readonly spinner: Locator;
  readonly spinnerProducts: Locator;
  readonly sliderProductName: Locator;

  // Accessibility
  readonly images: Locator;
  readonly buttons: Locator;
  readonly mainHeadings: Locator;

  constructor(page: Page) {
    super(page);
    this.dynamicCatalogSubmenu = page.getByTestId('dynamic-catalog-submenu');
    this.lazyLoadLink = page.getByTestId('dynamic-catalog-lazy-load-link');
    this.spinnerLink = page.getByTestId('dynamic-catalog-spinner-link');
    this.sliderLink = page.getByTestId('dynamic-catalog-slider-link');
    this.lazyLoadProductNames = page.getByTestId(/^lazy-load-item-\d+-name$/);
    this.lazyLoadSentinel = page.getByTestId('dynamic-catalog-lazy-load-sentinel');
    this.spinner = page.getByTestId('dynamic-catalog-spinner');
    this.spinnerProducts = page.getByTestId(/^spinner-item-\d+$/);
    this.sliderProductName = page.getByTestId('dynamic-catalog-slider-item-name');

    this.images = page.getByRole('img');
    this.buttons = page.getByRole('button');
    this.mainHeadings = page.getByRole('heading', { level: 1 });
  }

  // ---------- Dynamic Catalog ----------

  async openDynamicCatalogMenu(): Promise<void> {
    await this.openMenu();
    await this.dynamicCatalogLink.click();
  }

  async openLazyLoad(): Promise<void> {
    await this.openDynamicCatalogMenu();
    await this.lazyLoadLink.click();
  }

  async openSpinner(): Promise<void> {
    await this.openDynamicCatalogMenu();
    await this.spinnerLink.click();
  }

  async openSlider(): Promise<void> {
    await this.openDynamicCatalogMenu();
    await this.sliderLink.click();
  }

  /** Scrolls to the end of the Lazy Load list, which triggers loading the next products. */
  async scrollLazyLoadToBottom(): Promise<void> {
    await this.lazyLoadSentinel.scrollIntoViewIfNeeded();
    await this.page.mouse.wheel(0, 5_000);
  }

  sliderDot(index: number): Locator {
    return this.page.getByTestId(`dynamic-catalog-slider-dot-${index}`);
  }

  async clickSliderDot(index: number): Promise<void> {
    await this.sliderDot(index).click();
  }

  // ---------- links ----------

  footerLink(name: string): Locator {
    return this.footer.getByRole('link', { name, exact: true });
  }

  // ---------- accessibility ----------

  /** The src of every <img> whose alt text is empty or missing. */
  async imagesWithoutAltText(): Promise<string[]> {
    return this.page
      .locator('img')
      .evaluateAll((images) =>
        images.filter((image) => !image.getAttribute('alt')?.trim()).map((image) => image.getAttribute('src') ?? ''),
      );
  }

  /** The outer HTML of every button that has no accessible name (no text, no aria-label, no value). */
  async buttonsWithoutName(): Promise<string[]> {
    return this.page.locator('button, input[type="submit"], input[type="button"]').evaluateAll((buttons) =>
      buttons
        .filter((button) => {
          const text = button.textContent?.trim();
          const label = button.getAttribute('aria-label')?.trim();
          const value = (button as HTMLInputElement).value?.trim();
          return !text && !label && !value;
        })
        .map((button) => button.outerHTML.slice(0, 80)),
    );
  }

  /** Number of <h1> headings on each of the given pages. */
  async mainHeadingCounts(paths: readonly string[]): Promise<Record<string, number>> {
    const counts: Record<string, number> = {};
    for (const path of paths) {
      await this.goto(path);
      await this.footer.waitFor();
      counts[path] = await this.mainHeadings.count();
    }
    return counts;
  }

  // ---------- checkout ----------

  async openNonExistentProduct(id: number): Promise<void> {
    await this.goto(URLS.productDetails(id));
  }

  /** Watches for alert() dialogs (e.g. an executed <script>alert(1)</script>). */
  collectDialogs(): string[] {
    const messages: string[] = [];
    this.page.on('dialog', async (dialog) => {
      messages.push(dialog.message());
      await dialog.dismiss();
    });
    return messages;
  }

  // ---------- PDF receipt ----------

  /** Clicks on "Generate PDF order", waits for the download and reads the text of the PDF. */
  async downloadPdfReceipt(generateButton: Locator): Promise<PdfReceipt> {
    const [download] = await Promise.all([this.page.waitForEvent('download'), generateButton.click()]);
    const filePath = await download.path();
    return { fileName: download.suggestedFilename(), lines: readPdfLines(filePath) };
  }

  /** "swag-labs-order-2026-11-28_21-42-00.pdf" → "21:42" */
  timeInFileName(fileName: string): string {
    const match = /_(\d{2})-(\d{2})-\d{2}\.pdf$/.exec(fileName);
    return match ? `${match[1]}:${match[2]}` : '';
  }

  /** The order date line of the receipt, "November 28, 2026 at 10:42 PM" → "22:42" */
  timeInReceipt(lines: readonly string[]): string {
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
