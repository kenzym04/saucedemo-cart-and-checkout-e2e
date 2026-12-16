# SauceDemo Cart and Checkout E2E

Playwright end-to-end tests for SauceDemo cart and checkout flows.

## Run the tests

```bash
npm install
npx playwright install chromium
npx playwright test
```

The suite covers standard-user checkout and required-field validation, plus a `problem_user` checkout scenario.

View the HTML report with:

```bash
npx playwright show-report
```
