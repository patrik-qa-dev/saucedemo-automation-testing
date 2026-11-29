import { type Dialog, type Locator, type Page } from '@playwright/test';
import { BaseSupport } from './common/base.support';

/** Methods of tests/2.2-product-sorting.spec.ts – the sort dropdown of the Products page. */
export class ProductSortingSupport extends BaseSupport {
  readonly sortOptions: Locator;
  readonly firstProductName: Locator;
  readonly lastProductName: Locator;
  readonly firstProductPrice: Locator;
  readonly lastProductPrice: Locator;

  constructor(page: Page) {
    super(page);
    this.sortOptions = this.sortDropdown.locator('option');
    this.firstProductName = this.productNames.first();
    this.lastProductName = this.productNames.last();
    this.firstProductPrice = this.productPrices.first();
    this.lastProductPrice = this.productPrices.last();
  }

  async sortOptionLabels(): Promise<string[]> {
    return this.sortOptions.allTextContents();
  }

  /**
   * Selects a sort option and returns the messages of the alerts it opened (error_user gets one).
   * The alerts are accepted, so they do not block the test.
   */
  async selectSortAndCollectAlerts(option: string): Promise<string[]> {
    const messages: string[] = [];
    const onDialog = async (dialog: Dialog): Promise<void> => {
      messages.push(dialog.message());
      await dialog.accept();
    };
    this.page.on('dialog', onDialog);
    await this.selectSort(option);
    // The alert is opened by the change event – give it a moment to appear.
    await this.page.waitForTimeout(300);
    this.page.off('dialog', onDialog);
    return messages;
  }
}
