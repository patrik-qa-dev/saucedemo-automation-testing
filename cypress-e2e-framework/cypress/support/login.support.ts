import { BaseSupport } from './common/base.support';
import { URLS } from './common/data';

type Element = Cypress.Chainable<JQuery<HTMLElement>>;

/** Methods of e2e/1-login.cy.ts – the login page. */
export class LoginSupport extends BaseSupport {
  /** The "Swag Labs" logo has no data-test attribute, so we use its class. */
  logo = (): Element => cy.get('.login_logo');
  usernameInput = (): Element => cy.getByTestId('username');
  passwordInput = (): Element => cy.getByTestId('password');
  loginButton = (): Element => cy.getByTestId('login-button');
  errorMessage = (): Element => cy.getByTestId('error');
  errorCloseButton = (): Element => cy.getByTestId('error-button');
  /** The red "x" icons in the input fields (svg, no data-test). */
  errorIcons = (): Element => cy.get('.error_icon');
  acceptedUsernames = (): Element => cy.getByTestId('login-credentials');
  passwordHint = (): Element => cy.getByTestId('login-password');

  open(): void {
    cy.visit(URLS.login);
  }

  enterUsername(username: string): void {
    this.usernameInput().clear();
    if (username) this.usernameInput().type(username);
  }

  enterPassword(value: string): void {
    this.passwordInput().clear();
    if (value) this.passwordInput().type(value, { log: false });
  }

  clickLogin(): void {
    this.loginButton().click();
  }

  /** Without `pass` the real password is used (cy.password()). */
  login(username: string, pass?: string): void {
    this.enterUsername(username);
    if (pass !== undefined) this.enterPassword(pass);
    else cy.password().then((value) => this.enterPassword(value));
    this.clickLogin();
  }

  /** Logs in through the UI and waits for the Products page (performance_glitch_user needs ~5 s). */
  loginViaUi(username: string): void {
    this.open();
    this.login(username);
    cy.location('pathname', { timeout: 15_000 }).should('eq', URLS.inventory);
  }

  closeError(): void {
    this.errorCloseButton().click();
  }
}

export const loginSupport = new LoginSupport();
