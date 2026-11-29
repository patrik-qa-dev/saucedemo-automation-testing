import { checkoutInformationSupport as information } from '../support/checkout-information.support';
import { CUSTOMER, PAGE_TITLES, URLS, USERS, products } from '../support/common/data';
import data from '../fixtures/checkout-information.json';

describe('4.1 Checkout Information', () => {
  beforeEach(() => {
    // Precondition: Backpack and Bolt T-Shirt are in the cart, the "Checkout: Your Information" page is displayed.
    cy.loginAs(USERS.standard);
    information.openWith(...products(data.products));
    cy.location('pathname').should('eq', URLS.checkoutStepOne);
  });

  it('Case 1 - Verify if everything is displayed correctly on the Information page', () => {
    // Ensure the page title is displayed correctly.
    information.title().should('have.text', PAGE_TITLES.checkoutInformation);
    // Verify the input fields.
    information.firstNameInput().should('have.attr', 'placeholder', data.placeholders.firstName);
    information.lastNameInput().should('have.attr', 'placeholder', data.placeholders.lastName);
    information.postalCodeInput().should('have.attr', 'placeholder', data.placeholders.postalCode);
    // Verify the buttons.
    information.cancelButton().should('have.text', data.buttons.cancel);
    information.continueButton().should('have.value', data.buttons.continue);
  });

  it('Case 2.1 - Verify the First Name is required', () => {
    // Leave all fields empty and click on the "Continue" button.
    information.continue();
    information.errorMessage().should('have.text', data.errors.firstNameRequired);
  });

  it('Case 2.2 - Verify the Last Name is required', () => {
    // Enter only "John" as First Name and click on the "Continue" button.
    information.submitCustomer({ firstName: CUSTOMER.firstName });
    information.errorMessage().should('have.text', data.errors.lastNameRequired);
  });

  it('Case 2.3 - Verify the Zip/Postal Code is required', () => {
    // Enter "John" and "Tester", leave the Zip/Postal Code empty, then click on the "Continue" button.
    information.submitCustomer({ firstName: CUSTOMER.firstName, lastName: CUSTOMER.lastName });
    information.errorMessage().should('have.text', data.errors.postalCodeRequired);
  });

  it('Case 3 - Verify continuing with valid data', () => {
    // Enter "John", "Tester" and "1051" in the fields.
    information.fillCustomer(CUSTOMER);
    information.firstNameInput().should('have.value', CUSTOMER.firstName);
    information.lastNameInput().should('have.value', CUSTOMER.lastName);
    information.postalCodeInput().should('have.value', CUSTOMER.postalCode);
    // Click on the "Continue" button.
    information.continue();
    cy.location('pathname').should('eq', URLS.checkoutStepTwo);
    information.title().should('have.text', PAGE_TITLES.checkoutOverview);
  });

  it('Case 4 - Verify cancelling the checkout', () => {
    // Go back to the Information page and click on the "Cancel" button.
    information.cancel();
    cy.location('pathname').should('eq', URLS.cart);
    information.title().should('have.text', PAGE_TITLES.cart);
    information.cartBadge().should('have.text', String(data.products.length));
  });
});
