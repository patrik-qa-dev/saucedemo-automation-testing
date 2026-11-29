import { PASSWORD, USERS, PAGE_TITLES } from './common.data';

/** Test data of tests/1-login.spec.ts */
export const loginData = {
  logoText: 'Swag Labs',
  placeholders: { username: 'Username', password: 'Password' },
  loginButtonText: 'Login',
  acceptedUsernames: Object.values(USERS),
  password: PASSWORD,
  validUser: USERS.standard,
  lockedOutUser: USERS.lockedOut,
  wrongPassword: 'wrong_password',
  unknownUser: 'unknown_user',
  productsTitle: PAGE_TITLES.products,
  errors: {
    lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
    noMatch: 'Epic sadface: Username and password do not match any user in this service',
    usernameRequired: 'Epic sadface: Username is required',
    passwordRequired: 'Epic sadface: Password is required',
    protectedInventory: "Epic sadface: You can only access '/inventory.html' when you are logged in.",
  },
} as const;
