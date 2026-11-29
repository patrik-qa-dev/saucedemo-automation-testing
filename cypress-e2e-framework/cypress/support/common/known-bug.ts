import { testState } from './test-state';

/**
 * Cypress has no test.fail() like Playwright, so this file implements it:
 *
 *   itKnownBug('Case 2 - Verify Reset App State', 'BUG-01', () => { …the CORRECT expectations… });
 *
 *  - while the bug exists, an assertion fails → the failure is swallowed → the test PASSES (green),
 *  - when the bug is fixed, every assertion passes → the last command throws → the test FAILS (red):
 *    "…expected to fail because of BUG-01, but it passed – is the bug fixed?"
 *
 * The reason of the expected failure is written into the Mochawesome report.
 */
const UNEXPECTED_PASS = 'but it passed – is the bug fixed?';

export function itKnownBug(title: string, bugIds: string, body: (this: Mocha.Context) => void): Mocha.Test {
  return it(title, function () {
    testState.expectedFailure = { bugIds };

    cy.on('fail', (error) => {
      // The "bug is fixed" error must really fail the test.
      if (error.message.includes(UNEXPECTED_PASS)) throw error;
      if (testState.expectedFailure) testState.expectedFailure.error = error.message.split('\n')[0];
      Cypress.log({ name: 'known bug', message: `${bugIds} – failed as expected` });
      return false; // swallow the error → the test passes
    });

    body.call(this);

    // Reached only when no assertion failed.
    cy.then(() => {
      throw new Error(`"${title}" is expected to fail because of ${bugIds}, ${UNEXPECTED_PASS}`);
    });
  });
}

/** Called in afterEach (support/e2e.ts): adds the result of a known bug test to the report. */
export function reportKnownBugResult(): void {
  const result = testState.expectedFailure;
  testState.expectedFailure = undefined;
  if (result?.error) {
    cy.addTestContext({ title: `Known bug ${result.bugIds} – failed as expected`, value: result.error });
  }
}
