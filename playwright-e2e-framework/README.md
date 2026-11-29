# Sauce Demo – Playwright E2E Framework

[![E2E Tests](https://github.com/patrik-qa-dev/saucedemo-automation-testing/actions/workflows/e2e.yml/badge.svg)](https://github.com/patrik-qa-dev/saucedemo-automation-testing/actions/workflows/e2e.yml)
![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tests](https://img.shields.io/badge/tests-159%20passing-brightgreen)
![Known bugs](https://img.shields.io/badge/known%20bugs-64%20automated-orange)

End-to-end and visual regression tests for **[saucedemo.com](https://www.saucedemo.com)** written with
**Playwright + TypeScript**. Every automated test mirrors a manual test case from
[`saucedemo-manual-test-cases.xlsx`](../saucedemo-manual-test-cases.xlsx) **1:1, with the same numbering** – and every bug found during manual
testing is an automated test as well.

📊 **Live HTML report:** https://patrik-qa-dev.github.io/saucedemo-automation-testing/playwright/

![HTML report](docs/report-screenshot.png)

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
| 6 Special Users | `6-special-users.spec.ts` | 66 | bug hunting with `problem_user`, `performance_glitch_user`, `error_user`, `visual_user` (image links, PDF receipt, the hidden page), cart leaking between users |
| 7 Edge Cases | `7-edge-cases.spec.ts` | 40 | all details pages, Dynamic Catalog, links & accessibility, `id=99`, empty / invalid checkout, direct URLs, PDF receipt, the hidden page `/inventory-long.html`, unknown URL, session expiry, keyboard |
| 8 Visual | `8-visual.spec.ts` | 21 | visual regression: baseline, `standard_user` vs baseline, `visual_user` vs baseline |

**Known bugs:** all 64 bugs of the manual "Bugs" sheet are automated. A test of a known bug:

- has the bug ticket (ID, severity, step, expected, actual) as a comment **above** the test,
- carries a `bug` annotation (visible in the HTML report),
- is marked with `test.fail()` – it **passes while the bug exists**, and turns red when the bug is fixed
  (then the ticket can be closed and `test.fail()` removed).

So the pipeline stays green, and the report still lists every open bug.

Findings of the automation:

- **Spinner of `performance_glitch_user`** – the manual run measured it ~1 s slower, but the automated runs
  showed that the Spinner delay is random for *every* user (0.9 – 2.9 s). It was not a real bug, so the step and
  its bug were removed from the manual workbook as well (the bugs were renumbered).
- **BUG-34** (`visual_user`: cart price ≠ list price) is intermittent – it shows up after about every
  2nd–6th login, so the test repeats the check with a fresh login until the prices differ (at most 30 times).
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
│   ├── product-list.support.ts    # ← 2.1-product-list.spec.ts
│   ├── …
│   └── visual.support.ts          # ← 8-visual.spec.ts
├── data/                          # test data – one file per spec (+ common.data.ts)
├── fixtures/index.ts              # custom fixtures that inject the support classes
├── playwright.config.ts
└── tsconfig.json                  # strict, path aliases @support/*, @data/*, @fixtures
```

**How the layers work together**

```ts
// tests/1-login.spec.ts
test('Case 3.1 - Verify a locked out user cannot log in', async ({ login }) => {   // ← fixture
  await test.step('Enter "locked_out_user" and the password, then click on the "Login" button', async () => {
    await login.login(data.lockedOutUser);                                       // ← support method
    await expect(login.errorMessage).toHaveText(data.errors.lockedOut);          // ← data
  });
});
```

- **Locators** use the app's `data-test` attributes: `testIdAttribute: 'data-test'` → `page.getByTestId('login-button')`.
- **Fixtures** (`fixtures/index.ts`) create the support classes for each test: `async ({ login, cart }) => …`.
- **Setup project** (`tests/auth.setup.ts`) logs in as `standard_user` once and saves the session with
  `storageState` (`.auth/standard_user.json`). Suites 2–5 and 7 start already logged in.
  Suites 1 and 6 start logged out (`test.use({ storageState: LOGGED_OUT })`).
- **Password:** read from `process.env.SAUCE_PASSWORD`. If it isn't set, the public demo password from `data/common.data.ts` is used.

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

Run one suite or one test case:

```bash
npx playwright test tests/1-login.spec.ts
npx playwright test -g "Case 3.1"
npx playwright test -g "Case 5 - Verify that carts are separated"
```

**Reports:** Playwright HTML report in `playwright-report/`. On failure it contains a screenshot, a video and a
trace (open the trace in the report or with `npx playwright show-trace <trace.zip>`).

---

## Manual ↔ automated mapping

The manual workbook and the code use the same names, so a manual case is easy to find in the report:

| Manual (xlsx) | Automated test title |
|---|---|
| Sheet **1 Login** › *Case 3.1 - Verify a locked out user cannot log in* | `1 Login › Case 3.1 - Verify a locked out user cannot log in` |
| Sheet **2.2 Product Sorting** › *Case 3.2 - Verify sorting by Price (high to low)* | `2.2 Product Sorting › Case 3.2 - Verify sorting by Price (high to low)` |
| Sheet **5 Logout** › *Case 2 - Verify Reset App State* (Failed, BUG-01) | `5 Logout › Case 2 - Verify Reset App State` + `test.fail()` |
| Sheet **6 Special Users** › *Case 1 …problem_user* › step 2 (BUG-02) | `6 Special Users › Case 1 - Verify the application with problem_user › Step 2 - Check the product images` |
| Sheet **Bugs** › BUG-52 | `7 Edge Cases › Case 7 - Verify the "Generate PDF order" button › Step 2 - Compare the file name with the order date in the PDF` |

- In suites **1–5** one manual *Case* = one test; the manual steps are `test.step()`s (they appear in the report).
- In suites **6 and 7** many cases mix passing and failing steps, so **every manual step is its own test**
  (`Step N - …`). This way every bug ID is exactly one test.
- The manual steps are written in the step titles word for word.

---

## Visual regression testing (suite 8)

| Test case | User | Expected result |
|---|---|---|
| **8 Visual › Case 1 – Baseline** (`@baseline`) | `standard_user` | writes / checks the baseline of 7 pages: Login, Products, Product details, Cart, Checkout Information, Checkout Overview, Checkout Complete |
| **8 Visual › Case 2 – Comparison with standard_user** | `standard_user` | every page matches the baseline → **passes** |
| **8 Visual › Case 3 – Comparison with visual_user** | `visual_user` | must detect the visual bugs → `test.fail()` with BUG-31, 32, 35, 36, 37, 38, 39 (the login page is identical, it passes) |

**Stability:** fixed 1280×720 viewport, full-page screenshots, `animations: 'disabled'`, hidden caret,
`scale: 'css'`, `maxDiffPixelRatio: 0.0002`. Before every screenshot all images are loaded and the fonts are ready.
No masking is needed: saucedemo has no dynamic content for `standard_user`. The `mask` option would be the
tool for dates or random values, but here the random prices of `visual_user` *are* the bug, so they must not be hidden.

**Baseline per platform:** fonts render differently on Windows and Linux, so the files are named
`<page>-win32.png` / `<page>-linux.png`. Locally, `npm run test:visual:update` writes your platform's files.
The **"Update visual baseline (Linux)"** workflow (Actions tab → Run workflow) writes and commits the Linux files for CI.
Until they are committed, CI creates them in each run before the comparison.

### Reading the diff images

When a comparison fails, Playwright attaches three images to the test in the HTML report:

| Image | Meaning |
|---|---|
| `<page>-expected.png` | the baseline (how the page *should* look) |
| `<page>-actual.png` | the screenshot of this run |
| `<page>-diff.png` | the baseline faded, **every different pixel in red** |

The report also has a slider / side-by-side view. Example: in `8 Visual › Case 3 › 3.4 Cart page` the diff
shows the cart icon moved below the title (BUG-36) and the "Checkout" button jumped to the top (BUG-39).

### Updating the baseline

Update the baseline only when the page changed **on purpose** (a new design), never to make a failing test green:

```bash
npm run test:visual:update      # = playwright test --project=visual --grep @baseline --update-snapshots=all
git add tests/__screenshots__ && git commit -m "test(visual): update baseline"
```

Only *Case 1 – Baseline* writes files. The comparison tests are skipped during an update, so `visual_user`'s
buggy pages can never overwrite the baseline.

---

## CI (GitHub Actions)

The **Playwright** job of [`.github/workflows/e2e.yml`](../.github/workflows/e2e.yml) (repository root) runs on every push and pull request to `main`, in parallel with the Cypress job:

1. `npm ci` → `npm run typecheck` → install Chromium
2. creates the Linux visual baseline if it is not committed yet
3. `npx playwright test`
4. uploads `playwright-report/` as an artifact (and `test-results/` on failure)
5. on `main`, publishes the report to **GitHub Pages** (`/playwright/`, next to the Cypress report)

One-time setup: *Settings → Pages → Source: **GitHub Actions***. Optionally add a `SAUCE_PASSWORD` secret.
