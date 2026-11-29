import { test as setup, expect } from '@fixtures';
import { USERS } from '@data/common.data';
import { STANDARD_USER_STATE } from '../playwright.config';

/**
 * Setup project: logs in once as standard_user and saves the session
 * (the "session-username" cookie + localStorage) to .auth/standard_user.json.
 * Every test of the "chromium" project starts with this state, so it does not have to log in again.
 */
setup('Log in as standard_user and save the session', async ({ page, login }) => {
  await login.loginAs(USERS.standard);
  await expect(login.title).toHaveText('Products');
  await page.context().storageState({ path: STANDARD_USER_STATE });
});
