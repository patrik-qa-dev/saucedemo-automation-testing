import { test, expect, LOGGED_OUT } from '@fixtures';
import { URL_PATTERNS, URLS } from '@data/common.data';
import { loginData as data } from '@data/login.data';

// The login tests must start logged out – this overrides the saved standard_user session.
test.use({ storageState: LOGGED_OUT });

test.describe('1 Login', () => {
  test.beforeEach(async ({ login }) => {
    await test.step('Precondition: the login page is loaded, the user is logged out', async () => {
      await login.open();
    });
  });

  test('Case 1 - Verify if everything is displayed correctly on the login page', async ({ login }) => {
    await test.step('Ensure the logo is displayed correctly', async () => {
      await expect(login.logo).toHaveText(data.logoText);
    });
    await test.step('Verify the Username field is displayed correctly', async () => {
      await expect(login.usernameInput).toBeVisible();
      await expect(login.usernameInput).toHaveAttribute('placeholder', data.placeholders.username);
    });
    await test.step('Verify the Password field is displayed correctly', async () => {
      await expect(login.passwordInput).toBeVisible();
      await expect(login.passwordInput).toHaveAttribute('placeholder', data.placeholders.password);
    });
    await test.step('Verify the text on the Login button is correct', async () => {
      await expect(login.loginButton).toHaveValue(data.loginButtonText);
    });
    await test.step('Verify the accepted usernames and the password are displayed', async () => {
      for (const username of data.acceptedUsernames) {
        await expect(login.acceptedUsernames).toContainText(username);
      }
      await expect(login.passwordHint).toContainText(data.password);
    });
  });

  test('Case 2 - Verify successful login with a valid user', async ({ page, login }) => {
    await test.step(`Enter "${data.validUser}" in the Username field`, async () => {
      await login.enterUsername(data.validUser);
      await expect(login.usernameInput).toHaveValue(data.validUser);
    });
    await test.step('Enter the password in the Password field', async () => {
      await login.enterPassword(data.password);
      // type="password" → the browser shows masked characters
      await expect(login.passwordInput).toHaveAttribute('type', 'password');
    });
    await test.step('Click on the "Login" button', async () => {
      await login.clickLogin();
      await expect(page).toHaveURL(URL_PATTERNS.inventory);
    });
    await test.step('Check the page title', async () => {
      await expect(login.title).toHaveText(data.productsTitle);
    });
  });

  test('Case 3.1 - Verify a locked out user cannot log in', async ({ login }) => {
    await test.step(`Enter "${data.lockedOutUser}" and the password, then click on the "Login" button`, async () => {
      await login.login(data.lockedOutUser);
      await expect(login.errorMessage).toHaveText(data.errors.lockedOut);
    });
    await test.step('Check the input fields', async () => {
      await expect(login.usernameInput).toHaveClass(/input_error/);
      await expect(login.passwordInput).toHaveClass(/input_error/);
      await expect(login.errorIcons).toHaveCount(2);
    });
    await test.step('Click on the "X" button of the error message', async () => {
      await login.closeError();
      await expect(login.errorMessage).toBeHidden();
      await expect(login.errorIcons).toHaveCount(0);
    });
  });

  test('Case 3.2 - Verify login with a wrong password', async ({ login }) => {
    await test.step(`Enter "${data.validUser}" and "${data.wrongPassword}", then click on the "Login" button`, async () => {
      await login.login(data.validUser, data.wrongPassword);
      await expect(login.errorMessage).toHaveText(data.errors.noMatch);
    });
  });

  test('Case 3.3 - Verify login with an unknown user', async ({ login }) => {
    await test.step(`Enter "${data.unknownUser}" and the password, then click on the "Login" button`, async () => {
      await login.login(data.unknownUser);
      await expect(login.errorMessage).toHaveText(data.errors.noMatch);
    });
  });

  test('Case 3.4 - Verify login with an empty username', async ({ login }) => {
    await test.step('Leave the Username field empty, enter the password, then click on the "Login" button', async () => {
      await login.login('');
      await expect(login.errorMessage).toHaveText(data.errors.usernameRequired);
    });
  });

  test('Case 3.5 - Verify login with an empty password', async ({ login }) => {
    await test.step(`Enter "${data.validUser}", leave the Password field empty, then click on the "Login" button`, async () => {
      await login.login(data.validUser, '');
      await expect(login.errorMessage).toHaveText(data.errors.passwordRequired);
    });
  });

  test('Case 4 - Verify that protected pages require login', async ({ page, login }) => {
    await test.step('Without logging in, open /inventory.html directly', async () => {
      await login.goto(URLS.inventory);
      await expect(page).toHaveURL(URL_PATTERNS.login);
      await expect(login.errorMessage).toHaveText(data.errors.protectedInventory);
    });
  });
});
