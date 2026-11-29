import { loginSupport as login } from '../support/login.support';
import { PAGE_TITLES, URLS, USERS } from '../support/common/data';
import data from '../fixtures/login.json';

describe('1 Login', () => {
  beforeEach(() => {
    // Precondition: the login page is loaded, the user is logged out (every test starts with a clean browser).
    login.open();
  });

  it('Case 1 - Verify if everything is displayed correctly on the login page', () => {
    // Ensure the logo is displayed correctly.
    login.logo().should('have.text', data.logoText);
    // Verify the Username field is displayed correctly.
    login.usernameInput().should('be.visible').and('have.attr', 'placeholder', data.placeholders.username);
    // Verify the Password field is displayed correctly.
    login.passwordInput().should('be.visible').and('have.attr', 'placeholder', data.placeholders.password);
    // Verify the text on the Login button is correct.
    login.loginButton().should('have.value', data.loginButtonText);
    // Verify the accepted usernames and the password are displayed.
    data.acceptedUsernames.forEach((username) => login.acceptedUsernames().should('contain.text', username));
    cy.password().then((value) => login.passwordHint().should('contain.text', value));
  });

  it('Case 2 - Verify successful login with a valid user', () => {
    // Enter "standard_user" in the Username field.
    login.enterUsername(USERS.standard);
    login.usernameInput().should('have.value', USERS.standard);
    // Enter the password in the Password field – type="password" → masked characters.
    cy.password().then((value) => login.enterPassword(value));
    login.passwordInput().should('have.attr', 'type', 'password');
    // Click on the "Login" button.
    login.clickLogin();
    cy.location('pathname').should('eq', URLS.inventory);
    // Check the page title.
    login.title().should('have.text', PAGE_TITLES.products);
  });

  it('Case 3.1 - Verify a locked out user cannot log in', () => {
    // Enter "locked_out_user" and the password, then click on the "Login" button.
    login.login(USERS.lockedOut);
    login.errorMessage().should('have.text', data.errors.lockedOut);
    // Check the input fields.
    login.usernameInput().should('have.class', 'input_error');
    login.passwordInput().should('have.class', 'input_error');
    login.errorIcons().should('have.length', 2);
    // Click on the "X" button of the error message.
    login.closeError();
    login.errorMessage().should('not.exist');
    login.errorIcons().should('not.exist');
  });

  it('Case 3.2 - Verify login with a wrong password', () => {
    login.login(USERS.standard, data.wrongPassword);
    login.errorMessage().should('have.text', data.errors.noMatch);
  });

  it('Case 3.3 - Verify login with an unknown user', () => {
    login.login(data.unknownUser);
    login.errorMessage().should('have.text', data.errors.noMatch);
  });

  it('Case 3.4 - Verify login with an empty username', () => {
    login.login('');
    login.errorMessage().should('have.text', data.errors.usernameRequired);
  });

  it('Case 3.5 - Verify login with an empty password', () => {
    login.login(USERS.standard, '');
    login.errorMessage().should('have.text', data.errors.passwordRequired);
  });

  it('Case 4 - Verify that protected pages require login', () => {
    // Without logging in, open /inventory.html directly.
    cy.visit(URLS.inventory);
    cy.location('pathname').should('eq', URLS.login);
    login.errorMessage().should('have.text', data.errors.protectedInventory);
  });
});
