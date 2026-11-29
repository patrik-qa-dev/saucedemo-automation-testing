// Configuration of cypress-image-diff-js (visual regression).
// FAILURE_THRESHOLD is sqrt(different pixels / all pixels): 0.01 ≈ 0.01 % of the pixels may differ.
module.exports = {
  FAILURE_THRESHOLD: 0.01,
  FAIL_ON_MISSING_BASELINE: false,
  COMPARISON_OPTIONS: { threshold: 0.1 },
  CYPRESS_SCREENSHOT_OPTIONS: { capture: 'fullPage', disableTimersAndAnimations: true, overwrite: true },
  JSON_REPORT: { FILENAME: 'visual-report', OVERWRITE: true },
};
