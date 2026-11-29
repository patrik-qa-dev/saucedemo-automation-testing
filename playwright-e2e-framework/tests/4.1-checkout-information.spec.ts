import { test, expect } from '@fixtures';
import { URL_PATTERNS } from '@data/common.data';
import { checkoutInformationData as data } from '@data/checkout-information.data';

test.describe('4.1 Checkout Information', () => {
  test.beforeEach(async ({ page, checkoutInformation }) => {
    await test.step('Precondition: Backpack and Bolt T-Shirt are in the cart, the "Checkout: Your Information" page is displayed', async () => {
      await checkoutInformation.openWith(...data.products);
      await expect(page).toHaveURL(URL_PATTERNS.checkoutStepOne);
    });
  });

  test('Case 1 - Verify if everything is displayed correctly on the Information page', async ({ checkoutInformation }) => {
    await test.step('Ensure the page title is displayed correctly', async () => {
      await expect(checkoutInformation.title).toHaveText(data.title);
    });
    await test.step('Verify the input fields', async () => {
      await expect(checkoutInformation.firstNameInput).toHaveAttribute('placeholder', data.placeholders.firstName);
      await expect(checkoutInformation.lastNameInput).toHaveAttribute('placeholder', data.placeholders.lastName);
      await expect(checkoutInformation.postalCodeInput).toHaveAttribute('placeholder', data.placeholders.postalCode);
    });
    await test.step('Verify the buttons', async () => {
      await expect(checkoutInformation.cancelButton).toHaveText(data.buttons.cancel);
      await expect(checkoutInformation.continueButton).toHaveValue(data.buttons.continue);
    });
  });

  test('Case 2.1 - Verify the First Name is required', async ({ checkoutInformation }) => {
    await test.step('Leave all fields empty and click on the "Continue" button', async () => {
      await checkoutInformation.continue();
      await expect(checkoutInformation.errorMessage).toHaveText(data.errors.firstNameRequired);
    });
  });

  test('Case 2.2 - Verify the Last Name is required', async ({ checkoutInformation }) => {
    await test.step(`Enter only "${data.customer.firstName}" as First Name and click on the "Continue" button`, async () => {
      await checkoutInformation.submitCustomer({ firstName: data.customer.firstName });
      await expect(checkoutInformation.errorMessage).toHaveText(data.errors.lastNameRequired);
    });
  });

  test('Case 2.3 - Verify the Zip/Postal Code is required', async ({ checkoutInformation }) => {
    const { firstName, lastName } = data.customer;
    await test.step(`Enter "${firstName}" and "${lastName}", leave the Zip/Postal Code empty, then click on the "Continue" button`, async () => {
      await checkoutInformation.submitCustomer({ firstName, lastName });
      await expect(checkoutInformation.errorMessage).toHaveText(data.errors.postalCodeRequired);
    });
  });

  test('Case 3 - Verify continuing with valid data', async ({ page, checkoutInformation }) => {
    const { firstName, lastName, postalCode } = data.customer;
    await test.step(`Enter "${firstName}", "${lastName}" and "${postalCode}" in the fields`, async () => {
      await checkoutInformation.fillCustomer(data.customer);
      await expect(checkoutInformation.firstNameInput).toHaveValue(firstName);
      await expect(checkoutInformation.lastNameInput).toHaveValue(lastName);
      await expect(checkoutInformation.postalCodeInput).toHaveValue(postalCode);
    });
    await test.step('Click on the "Continue" button', async () => {
      await checkoutInformation.continue();
      await expect(page).toHaveURL(URL_PATTERNS.checkoutStepTwo);
      await expect(checkoutInformation.title).toHaveText(data.overviewTitle);
    });
  });

  test('Case 4 - Verify cancelling the checkout', async ({ page, checkoutInformation }) => {
    await test.step('Go back to the Information page and click on the "Cancel" button', async () => {
      await checkoutInformation.cancel();
      await expect(page).toHaveURL(URL_PATTERNS.cart);
      await expect(checkoutInformation.title).toHaveText(data.cartTitle);
      await expect(checkoutInformation.cartBadge).toHaveText(String(data.products.length));
    });
  });
});
