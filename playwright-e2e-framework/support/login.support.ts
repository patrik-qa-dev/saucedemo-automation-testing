import { type Locator, type Page } from '@playwright/test';
import { PASSWORD, URLS, URL_PATTERNS } from '@data/common.data';
import { BaseSupport } from './common/base.support';

/** Methods of tests/1-login.spec.ts – the login page. */
export class LoginSupport extends BaseSupport {
  /** The "Swag Labs" logo has no data-test attribute, so we use its class. */
  readonly logo: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly errorCloseButton: Locator;
  /** The red "x" icons inside the input fields (svg, no data-test). */
  readonly errorIcons: Locator;
  readonly acceptedUsernames: Locator;
  readonly passwordHint: Locator;

  constructor(page: Page) {
    super(page);
    this.logo = page.locator('.login_logo');
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessage = page.getByTestId('error');
    this.errorCloseButton = page.getByTestId('error-button');
    this.errorIcons = page.locator('.error_icon');
    this.acceptedUsernames = page.getByTestId('login-credentials');
    this.passwordHint = page.getByTestId('login-password');
  }

  async open(): Promise<void> {
    await this.goto(URLS.login);
  }

  async enterUsername(username: string): Promise<void> {
    await this.usernameInput.fill(username);
  }

  async enterPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async clickLogin(): Promise<void> {
    await this.loginButton.click();
  }

  async login(username: string, password: string = PASSWORD): Promise<void> {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  /**
   * Opens the login page, logs in and waits for the Products page.
   * The long timeout is for performance_glitch_user (~5 s).
   */
  async loginAs(username: string): Promise<void> {
    await this.open();
    await this.login(username);
    await this.page.waitForURL(URL_PATTERNS.inventory, { timeout: 15_000 });
  }

  /** Ends the current session (clears the session cookie) and logs in with another user. */
  async switchUser(username: string): Promise<void> {
    await this.page.context().clearCookies();
    await this.loginAs(username);
  }

  async closeError(): Promise<void> {
    await this.errorCloseButton.click();
  }
}
