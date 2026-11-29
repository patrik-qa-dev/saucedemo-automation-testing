import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for the saucedemo.com E2E suite.
 * Docs: https://playwright.dev/docs/test-configuration
 */
const BASE_URL = process.env.BASE_URL ?? 'https://www.saucedemo.com';
const IS_CI = !!process.env.CI;

/** The logged-in standard_user session written by the `setup` project. */
export const STANDARD_USER_STATE = '.auth/standard_user.json';

/** One fixed viewport for every project, so the screenshots are comparable. */
const VIEWPORT = { width: 1280, height: 720 };

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: IS_CI,
  retries: IS_CI ? 1 : 0,
  workers: IS_CI ? 2 : undefined,
  timeout: 60_000,

  expect: {
    timeout: 5_000,
    // Global options of expect(page).toHaveScreenshot() – visual regression stability.
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
      // At most 0.02 % of the pixels may differ (anti-aliasing noise), real layout changes are bigger.
      maxDiffPixelRatio: 0.0002,
    },
  },

  // One shared baseline folder: tests/__screenshots__/<name>-<platform>.png
  // The platform suffix is needed because fonts render differently on Windows, Linux and macOS.
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}-{platform}{ext}',

  reporter: IS_CI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: BASE_URL,
    // saucedemo marks its elements with data-test="…" → page.getByTestId('…')
    testIdAttribute: 'data-test',
    viewport: VIEWPORT,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  projects: [
    // 1) Logs in once as standard_user and saves the session (cookie + localStorage).
    { name: 'setup', testMatch: /auth\.setup\.ts/ },

    // 2) Functional suites 1–7, they start already logged in.
    {
      name: 'chromium',
      testIgnore: /8-visual\.spec\.ts/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], viewport: VIEWPORT, storageState: STANDARD_USER_STATE },
    },

    // 3) Visual regression suite 8, it logs in through the UI with standard_user / visual_user.
    {
      name: 'visual',
      testMatch: /8-visual\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: VIEWPORT },
    },
  ],
});
