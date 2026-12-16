# BUG REPORT

## Defect: problem_user corrupts checkout customer information

**Title:** Problem user moves the last name value into the first name field and leaves last name empty

**Steps to reproduce**
1. Open https://www.saucedemo.com/
2. Log in with `problem_user` and password `secret_sauce`.
3. Start with an empty cart.
4. Add Sauce Labs Backpack to the cart.
5. Open the cart and select Checkout.
6. Enter `Kennedy` in First Name, `Owiro` in Last Name, and `12345` in Zip/Postal Code.
7. Select Continue.

**Expected result**
- First Name contains `Kennedy`.
- Last Name contains `Owiro`.
- Zip/Postal Code contains `12345`.
- Checkout advances to `checkout-step-two.html`.

**Actual result**
- First Name contains `Owiro`.
- Last Name is empty.
- The Continue action remains on `checkout-step-one.html`.
- The page displays `Error: Last Name is required`.

**Test**
- Test: `problem user can complete the same checkout journey as the standard user`
- File: `tests/test.spec.ts`
- Failure line: the First Name value assertion and Checkout: Overview URL assertion.
- Evidence: the Playwright screenshot and error context under `test-results/` from the Chromium run.