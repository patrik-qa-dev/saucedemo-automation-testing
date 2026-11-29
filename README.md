# Sauce Demo – Test Automation (Playwright & Cypress)

[![E2E Tests](https://github.com/patrik-qa-dev/saucedemo-automation-testing/actions/workflows/e2e.yml/badge.svg)](https://github.com/patrik-qa-dev/saucedemo-automation-testing/actions/workflows/e2e.yml)
![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright&logoColor=white)
![Cypress](https://img.shields.io/badge/Cypress-16-69D3A7?logo=cypress&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Known bugs](https://img.shields.io/badge/known%20bugs-64%20automated-orange)

End-to-end and visual regression test automation for **[saucedemo.com](https://www.saucedemo.com)**, built
twice – with **Playwright** and with **Cypress** – from the same
[manual test cases](https://github.com/patrik-qa-dev/saucedemo-manual-testing).

📊 **Live HTML reports:** [Playwright](https://patrik-qa-dev.github.io/saucedemo-automation-testing/playwright/) ·
[Cypress](https://patrik-qa-dev.github.io/saucedemo-automation-testing/cypress/) ·
[both](https://patrik-qa-dev.github.io/saucedemo-automation-testing/)

🔗 **Related:** [Manual testing](https://github.com/patrik-qa-dev/saucedemo-manual-testing) ·
[Playwright framework](playwright-e2e-framework) · [Cypress framework](cypress-e2e-framework)

---

## From manual testing to automation

```
manual testing  ──►  test case workbook (185 steps, 64 bugs)  ──►  Playwright framework  ──►  CI + live report
                                                              └──►  Cypress framework   ──►  CI + live report
```

| | Playwright | Cypress |
|---|---|---|
| Folder | [`playwright-e2e-framework/`](playwright-e2e-framework) | [`cypress-e2e-framework/`](cypress-e2e-framework) |
| Tests | 158 | 158 |
| Known bugs | `test.fail()` + bug ticket above the test | `itKnownBug()` + bug ticket above the test |
| Visual regression | `toHaveScreenshot()` | `cypress-image-diff-js` |
| Login reuse | setup project + `storageState` | `cy.session()` |
| Report | Playwright HTML report | Mochawesome |
| Live report | [/playwright/](https://patrik-qa-dev.github.io/saucedemo-automation-testing/playwright/) | [/cypress/](https://patrik-qa-dev.github.io/saucedemo-automation-testing/cypress/) |

---

## What is in the repository

- **[`saucedemo-manual-test-cases.xlsx`](saucedemo-manual-test-cases.xlsx)**: the manual test cases (suites 1–7) and
  the "Bugs" sheet with 64 bugs – a copy of the workbook of the
  [manual testing repository](https://github.com/patrik-qa-dev/saucedemo-manual-testing).
- **Both frameworks mirror the manual test cases 1:1, with the same numbering.** Every manual bug is an
  automated test with its bug ticket (ID, severity, step, expected, actual) written above it.
- **Same structure in both:** `tests` / `e2e` hold only the test cases, `support` holds the methods (one file per
  spec, same name), and `data` / `fixtures` hold the test data (one file per spec).

Details, run commands and design decisions are in each framework's README:
[Playwright](playwright-e2e-framework/README.md) · [Cypress](cypress-e2e-framework/README.md).

---

## Quick start

```bash
cd playwright-e2e-framework
npm install
npx playwright install chromium
npm test
```

```bash
cd cypress-e2e-framework
npm install
npx cypress install
npm test
```

The password is read from the `SAUCE_PASSWORD` environment variable. If it is not set, saucedemo's public
demo password from the test data is used.

---

## CI (GitHub Actions)

[`.github/workflows/e2e.yml`](.github/workflows/e2e.yml) runs on every push and pull request to `main`:

- a **Playwright** job and a **Cypress** job in parallel (each: `npm ci` → typecheck → tests → report artifact)
- on `main`, both reports are published to **GitHub Pages**:
  https://patrik-qa-dev.github.io/saucedemo-automation-testing/

[`.github/workflows/update-visual-baseline.yml`](.github/workflows/update-visual-baseline.yml) is started by hand
and writes and commits the Linux visual baseline of one or both frameworks.

---

*Test automation by an ISTQB-certified QA engineer. Feel free to reach out if you need automated tests like this for your product – with detailed, customer-friendly reports.*
