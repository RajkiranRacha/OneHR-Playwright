const {test, expect}=require('@playwright/test');           //require('@playwright/test') imports Playwright's testing library.
const {LoginPage}=require('../../pages/LoginPage');         //imports the LoginPage class


test('user can log in with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(process.env.TEST_EMAIL, process.env.TEST_PASSWORD);
    await expect(page).toHaveURL(/dashboard/);
});