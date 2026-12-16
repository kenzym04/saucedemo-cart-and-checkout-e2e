import { test, expect, type Page } from '@playwright/test';

const BASE_URL = 'https://www.saucedemo.com/';

// Authenticates as a selected SauceDemo user before checkout setup begins.
async function login(page: Page, username: 'standard_user' | 'problem_user') {
  await page.goto(BASE_URL);
  await expect(page).toHaveURL(BASE_URL);
  await expect(page.getByText('Swag Labs')).toBeVisible();

    await page.getByPlaceholder('Username').fill(username);
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');
    await expect(page.getByText('Products')).toBeVisible();
}

// Adds the backpack, opens the cart, and navigates to checkout information.
async function goToBackpackAndCheckout(page: Page) {
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();

    const cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    await expect(cartBadge).toHaveText('1');
    await page.locator('[data-test="shopping-cart-link"]').click();

    await expect(page).toHaveURL('https://www.saucedemo.com/cart.html');
    await expect(page.locator('[data-test="item-4-title-link"]')).toHaveText('Sauce Labs Backpack');
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeVisible();
    await page.getByRole('button', { name: 'Checkout' }).click();

        await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-one.html');
        await expect(page.getByText('Checkout: Your Information', {exact: true})).toBeVisible();
}

// Fills the three customer fields shared across checkout scenarios.
async function fillCheckoutInformation(page: Page, firstName: string, lastName: string, postalCode: string) {
    await page.getByPlaceholder('First Name').fill(firstName);
    await page.getByPlaceholder('Last Name').fill(lastName);
    await page.getByPlaceholder('Zip/Postal Code').fill(postalCode);
}

test.describe('Standard User Checkout', () => {
    test.beforeEach(async ({ page }) => {
        await login(page, 'standard_user');
    });

    test('happy path reaches checkout overview with valid customer information', async ({ page }) => {
        await goToBackpackAndCheckout(page);

        await fillCheckoutInformation(page, 'Kennedy', 'Owiro', '12345');
        // Verify that valid customer values are displayed before submission.
        await expect(page.getByPlaceholder('First Name')).toHaveValue('Kennedy');
        await expect(page.getByPlaceholder('Last Name')).toHaveValue('Owiro');
        await expect(page.getByPlaceholder('Zip/Postal Code')).toHaveValue('12345');

        await page.getByRole('button', { name: 'Continue' }).click();

        // Validate the overview page and the expected backpack order total.
        await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-two.html');
        await expect(page.getByText('Checkout: Overview', {exact: true})).toBeVisible();
        await expect(page.locator('[data-test="item-4-title-link"]')).toHaveText('Sauce Labs Backpack');
        await expect(page.locator('[data-test="subtotal-label"]')).toContainText('$29.99');
        
        await page.getByRole('button', { name: 'Finish' }).click();
        await expect(page).toHaveURL('https://www.saucedemo.com/checkout-complete.html');
        await expect(page.getByText('Checkout: Complete!', {exact: true})).toBeVisible();
        await expect(page.getByText('Thank you for your order!', { exact: true })).toBeVisible();
    });

    test('all customer information fields are mandatory', async ({ page }) => {
        await goToBackpackAndCheckout(page);

        await page.getByRole('button', { name: 'Continue' }).click();
        // Empty fields must keep the checkout form open and show the first missing field.
        await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-one.html');
        await expect(page.locator('[data-test="error"]')).toHaveText('Error: First Name is required');
    });

    // Define the required-field scenarios once so the test steps are reused.
    const requiredFieldCases = [
        {
            field: 'first name',
            firstName: '',
            lastName: 'Owiro',
            postalCode: '12345',
            error: 'Error: First Name is required',
        },
        {
            field: 'last name',
            firstName: 'Kennedy',
            lastName: '',
            postalCode: '12345',
            error: 'Error: Last Name is required',
        },
        {
            field: 'postal code',
            firstName: 'Kennedy',
            lastName: 'Owiro',
            postalCode: '',
            error: 'Error: Postal Code is required',
        },
    ];

    for (const { field, firstName, lastName, postalCode, error } of requiredFieldCases) {
        test(`${field} is required when the other fields are completed`, async ({ page }) => {
            await goToBackpackAndCheckout(page);
            await fillCheckoutInformation(page, firstName, lastName, postalCode);
            await page.getByRole('button', { name: 'Continue' }).click();

            // Verify both the unchanged page and the field-specific validation message.
            await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-one.html');
            await expect(page.locator('[data-test="error"]')).toHaveText(error);
        });
    }
});

test.describe('Problem User Checkout Investigation', () => {
    test.beforeEach(async ({ page }) => {
        await login(page, 'problem_user');
    });

    test('problem user can complete the same checkout journey as the standard user', async ({ page }) => {
        await goToBackpackAndCheckout(page);
        await fillCheckoutInformation(page, 'Kennedy', 'Owiro', '12345');
        // Confirm the entered values are preserved for the problem-user scenario.
        await expect(page.getByPlaceholder('First Name')).toHaveValue('Kennedy');
        await expect(page.getByPlaceholder('Last Name')).toHaveValue('Owiro');
        await expect(page.getByPlaceholder('Zip/Postal Code')).toHaveValue('12345');

        await page.getByRole('button', { name: 'Continue' }).click();

        await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-two.html');
        await expect(page.getByText('Checkout: Overview', {exact: true})).toBeVisible();
        await expect(page.locator('[data-test="item-4-title-link"]')).toHaveText('Sauce Labs Backpack');
        await expect(page.locator('[data-test="subtotal-label"]')).toContainText('$29.99');

        await page.getByRole('button', { name: 'Finish' }).click();
        await expect(page).toHaveURL('https://www.saucedemo.com/checkout-complete.html');
        await expect(page.getByText('Checkout: Complete!', {exact: true})).toBeVisible();
        await expect(page.getByText('Thank you for your order!', { exact: true })).toBeVisible();
    });
});
