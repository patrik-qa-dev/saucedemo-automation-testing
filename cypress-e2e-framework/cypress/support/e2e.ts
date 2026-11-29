// Loaded before every spec file (supportFile in cypress.config.ts).
import 'cypress-mochawesome-reporter/register';
import compareSnapshotCommand from 'cypress-image-diff-js';
import './commands';
import { reportKnownBugResult } from './common/known-bug';
import { resetPageErrors, recordPageError } from './common/page-errors';
import { visualSupport } from './visual.support';

// cy.compareSnapshot() – visual regression.
compareSnapshotCommand();

// error_user throws uncaught JavaScript errors on purpose. Cypress would fail every test on them,
// so they are recorded instead – the tests that care about them assert on the list.
Cypress.on('uncaught:exception', (error) => {
  recordPageError(error.message);
  return false;
});

beforeEach(() => {
  resetPageErrors();
});

afterEach(() => {
  // Writes "failed as expected because of BUG-xx: <error>" into the Mochawesome report.
  reportKnownBugResult();
  // Puts the expected / actual / diff images of failed visual comparisons into the report.
  visualSupport.attachDiffImagesToReport();
});
