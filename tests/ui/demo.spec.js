
const { test, expect } = require('@playwright/test');

test('Verify Playwright website title', async ({ page }) => {

    // Navigate to Playwright website
    await page.goto('https://playwright.dev');

    // Verify the page title contains Playwright
    await expect(page).toHaveTitle(/Playwright/);

});
