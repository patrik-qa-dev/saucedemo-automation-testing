/** Uncaught JavaScript errors of the application (the "console errors" of the manual tests). */
const errors: string[] = [];

export function recordPageError(message: string): void {
  errors.push(message);
}

export function resetPageErrors(): void {
  errors.length = 0;
}

/** A copy of the errors recorded so far in this test. */
export function pageErrors(): Cypress.Chainable<string[]> {
  return cy.then(() => [...errors]);
}
