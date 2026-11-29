# Sauce Demo – Cypress E2E Framework

[![E2E Tests](https://github.com/patrik-qa-dev/saucedemo-automation-testing/actions/workflows/e2e.yml/badge.svg)](https://github.com/patrik-qa-dev/saucedemo-automation-testing/actions/workflows/e2e.yml)
![Cypress](https://img.shields.io/badge/Cypress-16-69D3A7?logo=cypress&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Report](https://img.shields.io/badge/report-Mochawesome-orange)
![Known bugs](https://img.shields.io/badge/known%20bugs-64%20automated-orange)

End-to-end and visual regression tests for **[saucedemo.com](https://www.saucedemo.com)** written with
**Cypress + TypeScript**: the same test cases as the
[Playwright framework](../playwright-e2e-framework), and the same structure.
Every automated test mirrors a manual test case of [`saucedemo-manual-test-cases.xlsx`](../saucedemo-manual-test-cases.xlsx) **1:1, with the same
numbering**, and every bug found during manual testing is an automated test as well.

📊 **Live Mochawesome report:** https://patrik-qa-dev.github.io/saucedemo-automation-testing/cypress/

---

## What is tested

| Suite | Spec file | Tests | What it covers |
|---|---|---:|---|
| 1 Login | `1-login.cy.ts` | 8 | login page UI, valid login, locked out / wrong / empty credentials, protected pages |
| 2.1 Product List | `2.1-product-list.cy.ts` | 3 | product cards, add / remove, product details page |
| 2.2 Product Sorting | `2.2-product-sorting.cy.ts` | 5 | the 4 sort options |
| 3 Cart | `3-cart.cy.ts` | 3 | cart content, removing, navigation |
| 4.1 Checkout Information | `4.1-checkout-information.cy.ts` | 6 | required fields, continue, cancel |
| 4.2 Checkout Overview | `4.2-checkout-overview.cy.ts` | 3 | totals, finishing the order, cancel |
| 5 Logout | `5-logout.cy.ts` | 3 | side menu, Reset App State, logout |
| 6 Special Users | `6-special-users.cy.ts` | 66 | `problem_user`, `performance_glitch_user`, `error_user`, `visual_user` (image links, PDF receipt, the hidden page), cart leaking between users |
| 7 Edge Cases | `7-edge-cases.cy.ts` | 40 | details pages, Dynamic Catalog, links & accessibility, `id=99`, invalid checkout, direct URLs, PDF receipt, the hidden page `/inventory-long.html`, unknown URL, session expiry, keyboard |
| 8 Visual | `8-visual.cy.ts` | 21 | visual regression: baseline, `standard_user` vs baseline, `visual_user` vs baseline |

### Known bugs

All 64 bugs of the manual "Bugs" sheet are automated. Cypress has no `test.fail()`, so the framework has its
own: **`itKnownBug(title, 'BUG-xx', body)`** (`cypress/support/common/known-bug.ts`).

```ts
/**
 * BUG-01 | Severity: Medium | 5 Logout › Verify Reset App State
 * Step:     Check the "Sauce Labs Backpack" button.
 * Expected: The button text changes back to "Add to cart", because the cart is empty.
 * Actual:   The button still shows "Remove", although the cart is empty.
 */
itKnownBug('Case 2 - Verify Reset App State', 'BUG-01', () => {
  // …the CORRECT expectations…
});
```

- The bug ticket is a comment **above** the test.
- While the bug exists, an assertion fails. The failure is swallowed, so the test **passes**, and the reason
  is added to the report ("Known bug BUG-01 – failed as expected: …").
- When the bug is fixed, every assertion passes and the test **fails** with
  *"…expected to fail because of BUG-01, but it passed – is the bug fixed?"*. Then `itKnownBug` can become `it`.

Findings of the automation:
- **Spinner of `performance_glitch_user`** – the manual run measured it ~1 s slower, but the automated runs
  showed that the Spinner delay is random for *every* user (0.9 – 2.9 s). It was not a real bug, so the step and
  its bug were removed from the manual workbook as well (the bugs were renumbered).
- **BUG-34** (`visual_user`: cart price ≠ list price) is intermittent – it shows up after about every
  2nd–6th login, so the test repeats the check with a fresh login until the prices differ (at most 30 times).
- **BUG-29**: `standard_user` doesn't get the "Generate PDF order" button either when the Complete page is opened by URL.

---

## Project structure

```
cypress-e2e-framework/
├── cypress/
│   ├── e2e/                          # ONLY the test cases (no selectors, no page logic)
│   │   └── 1-login.cy.ts … 8-visual.cy.ts
│   ├── support/                      # the methods – one file per spec, same name
│   │   ├── e2e.ts                    # global setup: plugins, uncaught errors, afterEach hooks
│   │   ├── commands.ts               # custom commands: cy.getByTestId, cy.loginAs (cy.session), cy.password …
│   │   ├── index.d.ts                # TypeScript types of the custom commands
│   │   ├── common/
│   │   │   ├── base.support.ts       # header, cart icon, side menu, footer, product buttons
│   │   │   ├── known-bug.ts          # itKnownBug() – Cypress version of test.fail()
│   │   │   ├── data.ts               # typed access to fixtures/common.json
│   │   │   ├── page-errors.ts        # uncaught JavaScript errors of the app
│   │   │   └── test-state.ts         # state shared by the support file and the specs
│   │   ├── login.support.ts          # ← 1-login.cy.ts
│   │   ├── …
│   │   └── visual.support.ts         # ← 8-visual.cy.ts
│   ├── fixtures/                     # test data (JSON) – one file per spec + common.json
│   ├── plugins/                      # Node side: tasks (PDF reader, baseline handling), event combining
│   └── tsconfig.json                 # strict TypeScript
├── cypress-image-diff-screenshots/
│   └── baseline/                     # visual baseline: <page>-<platform>.png (committed)
├── cypress.config.ts
└── cypress-image-diff.config.cjs     # visual comparison settings
```

**Key ideas**

- **Locators** use the app's `data-test` attributes: `cy.getByTestId('login-button')` → `cy.get('[data-test="login-button"]')`.
- **Support classes** expose elements as *functions* (`login.errorMessage()`): a Cypress chain can't be stored
  and reused, so every call queries the DOM again.
- **Session:** `cy.loginAs(user)` uses `cy.session()`: the first test logs in through the UI, the others only
  restore the saved cookie + localStorage (the Cypress counterpart of Playwright's `storageState`).
- **Password:** `cy.password()` reads the `SAUCE_PASSWORD` secret with `cy.env()` (Cypress 16). If it isn't set,
  the public demo password from `cypress/fixtures/common.json` is used.
- **Collect, then assert:** Cypress has no soft assertions, so the support methods collect values
  (e.g. the name shown after clicking every product), and the test asserts the whole list at once.

---

## How to run

```bash
npm install
npx cypress install           # needed with npm 11+, which blocks install scripts by default

npm test                      # every spec in Chrome (headless)
npm run test:functional       # suites 1–7
npm run test:visual           # visual regression suite 8
npm run test:visual:update    # (re)write the visual baseline
npm run cy:open               # interactive Cypress app
npm run typecheck             # tsc --noEmit
```

One spec: `npx cypress run --browser chrome --spec cypress/e2e/1-login.cy.ts`

**Reports**
- `cypress/reports/html/index.html`: Mochawesome HTML report with charts, screenshots of failures, the known-bug reasons and the visual diff images
- `cypress-image-diff-html-report/`: the visual plugin's own report (JSON)

---

## Manual ↔ automated mapping

| Manual (xlsx) | Automated test (describe › it) |
|---|---|
| **1 Login** › *Case 3.1 - Verify a locked out user cannot log in* | `1 Login › Case 3.1 - Verify a locked out user cannot log in` |
| **5 Logout** › *Case 2 - Verify Reset App State* (BUG-01) | `5 Logout › Case 2 - Verify Reset App State` (`itKnownBug`) |
| **6 Special Users** › *Case 1 …problem_user*, step 2 (BUG-02) | `6 Special Users › Case 1 - Verify the application with problem_user › Step 2 - Check the product images` |
| **Bugs** › BUG-52 | `7 Edge Cases › Case 7 - Verify the "Generate PDF order" button › Step 2 - Compare the file name with the order date in the PDF` |

- Suites **1–5**: one manual *Case* = one `it`. The manual steps are comments in the test.
- Suites **6–7**: every manual step is its own `it` (`Step N - …`), so every bug ID is exactly one test.

---

## Visual regression testing (suite 8)

Plugin: **[cypress-image-diff-js](https://github.com/uktrade/cypress-image-diff)** (`cy.compareSnapshot`).

| Test case | User | Expected result |
|---|---|---|
| **8 Visual › Case 1 – Baseline** | `standard_user` | writes / checks the baseline of 7 pages: Login, Products, Product details, Cart, Checkout Information, Checkout Overview, Checkout Complete |
| **8 Visual › Case 2 – Comparison with standard_user** | `standard_user` | every page matches → **passes** |
| **8 Visual › Case 3 – Comparison with visual_user** | `visual_user` | detects the visual bugs → `itKnownBug` with BUG-31, 32, 35, 36, 37, 38, 39 |

**Stability:** fixed 1280×720 viewport, full-page screenshots, timers and animations disabled, every image
loaded and the fonts ready before the screenshot. The threshold is `0.01`. The plugin measures
`sqrt(different pixels / all pixels)`, so this is about 0.01 % of the pixels. The smallest real bug
(only the misplaced cart icon) scores 0.017.

**Baseline per platform:** `<page>-win32.png` / `<page>-linux.png`, because fonts render differently.

### Reading the diff images

A failed comparison writes three images, which are attached to the test in the Mochawesome report:

| Image | Meaning |
|---|---|
| `…-baseline.png` | how the page should look (`standard_user`) |
| `…-comparison.png` | the screenshot of this run |
| `…-diff.png` | the differences highlighted in red |

### Updating the baseline

Only when the page changed **on purpose**:

```bash
npm run test:visual:update      # Case 1 deletes and rewrites the baseline, Cases 2–3 are skipped
git add cypress-image-diff-screenshots/baseline && git commit -m "test(visual): update baseline"
```

For CI, run the **"Update visual baseline (Linux)"** workflow. It writes and commits the `-linux.png` files.

---

## CI (GitHub Actions)

The **Cypress** job of [`.github/workflows/e2e.yml`](../.github/workflows/e2e.yml) (repository root) runs on every push and pull request to `main`: `npm ci` → typecheck →
(Linux baseline if missing) → `npm test` → Mochawesome report + visual diffs as artifacts → on `main` the
report is published to **GitHub Pages** (`/cypress/`, next to the Playwright report) (*Settings → Pages → Source: GitHub Actions*).
