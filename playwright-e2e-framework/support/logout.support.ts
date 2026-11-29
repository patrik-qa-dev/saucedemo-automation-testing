import { type Locator, type Page } from '@playwright/test';
import { BaseSupport } from './common/base.support';

/** Methods of tests/5-logout.spec.ts – the side menu, Reset App State and Logout. */
export class LogoutSupport extends BaseSupport {
  /** The 5 main items of the side menu: data-test="…-sidebar-link" */
  readonly menuItems: Locator;

  constructor(page: Page) {
    super(page);
    this.menuItems = page.getByTestId(/-sidebar-link$/);
  }

  async menuItemTexts(): Promise<string[]> {
    return (await this.menuItems.allInnerTexts()).map((text) => text.trim());
  }

  async goBack(): Promise<void> {
    await this.page.goBack();
  }
}
