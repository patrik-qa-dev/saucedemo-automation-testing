# Sauce Demo – Playwright E2E Framework

[![E2E Tests](https://github.com/patrik-qa-dev/saucedemo-automation-testing/actions/workflows/e2e.yml/badge.svg)](https://github.com/patrik-qa-dev/saucedemo-automation-testing/actions/workflows/e2e.yml)
![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tests](https://img.shields.io/badge/tests-158%20passing-brightgreen)
![Known bugs](https://img.shields.io/badge/known%20bugs-64%20automated-orange)

End-to-end and visual regression tests for **[saucedemo.com](https://www.saucedemo.com)** written with
**Playwright + TypeScript**. Every automated test mirrors a step of the
[manual test cases](https://github.com/patrik-qa-dev/saucedemo-manual-testing) **1:1, with the same numbering**,
and every bug found during manual testing is an automated test as well.

📊 **Live HTML report:** https://patrik-qa-dev.github.io/saucedemo-automation-testing/playwright/

![Playwright HTML report](docs/report-screenshot.png)

🔗 **Related:** [Manual testing](https://github.com/patrik-qa-dev/saucedemo-manual-testing) ·
[Cypress framework](../cypress-e2e-framework) · [Repository overview](../README.md)

---

## What is tested

| Suite | Spec file | Tests | What it covers |
|---|---|---:|---|
| 1 Login | `1-login.spec.ts` | 8 | login page UI, valid login, locked out / wrong / empty credentials, protected pages |
| 2.1 Product List | `2.1-product-list.spec.ts` | 3 | product cards, add / remove, product details page |
| 2.2 Product Sorting | `2.2-product-sorting.spec.ts` | 5 | the 4 sort options |
| 3 Cart | `3-cart.spec.ts` | 3 | cart content, removing, navigation |
| 4.1 Checkout Information | `4.1-checkout-information.spec.ts` | 6 | required fields, continue, cancel |
| 4.2 Checkout Overview | `4.2-checkout-overview.spec.ts` | 3 | totals, finishing the order, cancel |
| 5 Logout | `5-logout.spec.ts` | 3 | side menu, Reset App State, logout |
| 6 Special Users | `6-special-users.spec.ts` | 66 | `problem_user`, `performance_glitch_user`, `error_user`, `visual_user` (image links, PDF receipt, the hidden page), cart leaking between users |
| 7 Edge Cases | `7-edge-cases.spec.ts` | 40 | details pages, Dynamic Catalog, links & accessibility, `id=99`, invalid checkout, direct URLs, PDF receipt, the hidden page `/inventory-long.html`, unknown URL, session expiry, keyboard |
| 8 Visual | `8-visual.spec.ts` | 21 | visual regression: baseline, `standard_user` vs baseline, `visual_user` vs baseline |
| | **Total** | **158** | (+1 setup test that logs in once and saves the session) |

---

## Known bugs

All 64 bugs of the manual "Bugs" sheet are automated. A known bug is marked with Playwright's own **`test.fail()`**:

```ts
/**
 * BUG-01 | Severity: Medium | 5 Logout › Verify Reset App State
 * Step:     Check the "Sauce Labs Backpack" button.
 * Expected: The button text changes back to "Add to cart", because the cart is empty.
 * Actual:   The button still shows "Remove", although the cart is empty.
 */
test('Case 2 - Verify Reset App State', { annotation: { type: 'bug', description: 'BUG-01' } }, async ({ logout }) => {
  test.fail();
  // …the CORRECT expectations…
});
```

- The bug ticket is a comment **above** the test, and the bug ID is an annotation (visible in the report).
- The test expects the **correct** behaviour. While the bug exists, an assertion fails, so the test **passes**
  as an expected failure.
- When the bug is fixed, every assertion passes and the test **fails**: *"Expected to fail, but passed"*.
  Then the ticket can be closed and `test.fail()` removed.

So the pipeline stays green, and the report still lists every open bug.

### Findings of the automation

- **Spinner of `performance_glitch_user`** – the manual run measured it ~1 s slower, but the automated runs
  showed that the Spinner delay is random for *every* user (0.9 – 2.9 s). It was not a real bug, so the step and
  its bug were removed from the manual workbook as well (the bugs were renumbered).
- **BUG-34** (`visual_user`: cart price ≠ list price) – the app code shows why: the list renders a new random
  price on every render, the cart always uses the real one. The test waits for the cart page before it reads the
  price, because the Products page also has a Backpack card with a price.
- **BUG-29** (no "Generate PDF order" button for `error_user`) – `standard_user` doesn't get this button
  either when the Complete page is opened by URL. It is most likely a side effect of BUG-27 + BUG-51.

---

## Project structure

```
playwright-e2e-framework/
├── tests/                         # ONLY the test cases (no selectors, no page logic)
│   ├── auth.setup.ts              # setup project: logs in once, saves the session
│   ├── 1-login.spec.ts … 8-visual.spec.ts
│   └── __screenshots__/           # visual baseline: <page>-<platform>.png
├── support/                       # the methods – one file per spec, same name
│   ├── common/
│   │   ├── base.support.ts        # header, cart icon, side menu, footer, product buttons
│   │   └── pdf-reader.ts          # reads the text of the PDF receipt (no extra dependency)
│   ├── login.support.ts           # ← 1-login.spec.ts
│   ├── …
│   └── visual.support.ts          # ← 8-visual.spec.ts
├── data/                          # test data – one file per spec (+ common.data.ts)
├── fixtures/index.ts              # custom fixtures that inject the support classes
├── playwright.config.ts
└── tsconfig.json                  # strict, path aliases @support/*, @data/*, @fixtures
```

### Key ideas

- **Locators** use the app's `data-test` attributes: `testIdAttribute: 'data-test'` → `page.getByTestId('login-button')`.
- **Support classes** hold the locators and the methods, one class per spec. The tests contain no selectors.
- **Fixtures** (`fixtures/index.ts`) create the support classes for each test: `async ({ login, cart }) => …`.
- **Session:** the setup project (`tests/auth.setup.ts`) logs in as `standard_user` once and saves the session with
  `storageState`. Suites 2–5 and 7 start already logged in; suites 1 and 6 start logged out.
- **Password:** read from `process.env.SAUCE_PASSWORD`. If it isn't set, the public demo password from
  `data/common.data.ts` is used.
- **Soft assertions:** `expect.soft()` checks every item of a list, so the report shows every difference at once.

---

## How to run

```bash
npm install
npx playwright install chromium

npm test                      # every project: setup + chromium + visual
npm run test:chromium         # functional suites 1–7
npm run test:visual           # visual regression suite 8
npm run test:visual:update    # (re)write the visual baseline
npm run test:headed           # watch the browser
npm run test:ui               # Playwright UI mode
npm run typecheck             # tsc --noEmit
npm run report                # open the last HTML report
```

One spec: `npx playwright test tests/1-login.spec.ts` · one test case: `npx playwright test -g "Case 3.1"`

**Reports**
- `playwright-report/index.html`: Playwright HTML report with the steps, the bug annotations and, on failure,
  a screenshot, a video and a trace (`npx playwright show-trace <trace.zip>`)
- the visual diff images are attached to the failed comparisons in the same report

---

## Manual ↔ automated mapping

| Manual (xlsx) | Automated test (describe › test) |
|---|---|
| **1 Login** › *Case 3.1 - Verify a locked out user cannot log in* | `1 Login › Case 3.1 - Verify a locked out user cannot log in` |
| **5 Logout** › *Case 2 - Verify Reset App State* (BUG-01) | `5 Logout › Case 2 - Verify Reset App State` (`test.fail()`) |
| **6 Special Users** › *Case 1 …problem_user*, step 2 (BUG-02) | `6 Special Users › Case 1 - Verify the application with problem_user › Step 2 - Check the product images` |
| **Bugs** › BUG-52 | `7 Edge Cases › Case 7 - Verify the "Generate PDF order" button › Step 2 - Compare the file name with the order date in the PDF` |

- Suites **1–5**: one manual *Case* = one `test`. The manual steps are `test.step()`s, visible in the report.
- Suites **6–7**: every manual step is its own `test` (`Step N - …`), so every bug ID is exactly one test.

---

## Visual regression testing (suite 8)

Built-in: **`expect(page).toHaveScreenshot()`**.

| Test case | User | Expected result |
|---|---|---|
| **8 Visual › Case 1 – Baseline** | `standard_user` | writes / checks the baseline of 7 pages: Login, Products, Product details, Cart, Checkout Information, Checkout Overview, Checkout Complete |
| **8 Visual › Case 2 – Comparison with standard_user** | `standard_user` | every page matches → **passes** |
| **8 Visual › Case 3 – Comparison with visual_user** | `visual_user` | detects the visual bugs → `test.fail()` with BUG-31, 32, 35, 36, 37, 38, 39 |

**Stability:** fixed 1280×720 viewport, full-page screenshots, animations disabled, hidden caret, every image
loaded and the fonts ready before the screenshot. The threshold is `maxDiffPixelRatio: 0.0002` (0.02 % of the pixels).

**Baseline per platform:** `<page>-win32.png` / `<page>-linux.png`, because fonts render differently.

### Reading the diff images

A failed comparison attaches three images to the test in the HTML report (with a slider / side-by-side view):

| Image | Meaning |
|---|---|
| `…-expected.png` | how the page should look (`standard_user`) |
| `…-actual.png` | the screenshot of this run |
| `…-diff.png` | the differences highlighted in red |

### Updating the baseline

Only when the page changed **on purpose**:

```bash
npm run test:visual:update      # Case 1 rewrites the baseline, Cases 2–3 are skipped
git add tests/__screenshots__ && git commit -m "test(visual): update baseline"
```

For CI, run the **"Update visual baseline (Linux)"** workflow. It writes and commits the `-linux.png` files.

---

## CI (GitHub Actions)

The **Playwright** job of [`.github/workflows/e2e.yml`](../.github/workflows/e2e.yml) runs on every push and pull
request to `main`, in parallel with the Cypress job:

1. `npm ci` → `npm run typecheck` → install Chromium
2. creates the Linux visual baseline if it is not committed yet
3. `npx playwright test`
4. uploads the HTML report as an artifact (and the test results on failure)
5. on `main`, publishes the report to **GitHub Pages**: [`/playwright/`](https://patrik-qa-dev.github.io/saucedemo-automation-testing/playwright/)

---

*Test automation by an ISTQB-certified QA engineer. Feel free to reach out if you need automated tests like this for your product – with detailed, customer-friendly reports.*
