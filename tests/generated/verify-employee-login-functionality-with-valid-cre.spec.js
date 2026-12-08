const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');

test('Successful login with valid employee credentials', async ({ page }) => {
  const loginPage = new LoginPage(page);

  // Preconditions: The user is on the application login page.
  await loginPage.goto();

  // Steps 1-3: Enter valid credentials and click Login
  await loginPage.login('employee@example.com', 'ValidPassword123');

  // Steps 4-6: Verify successful login and redirect to employee dashboard
  await expect(page).toHaveURL(/.*dashboard/);
});

test('Unsuccessful login with invalid username and valid password', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login('invalid_user@example.com', 'ValidPassword123!');

  await expect(page).toHaveURL(/.*\/login/);
  // Note: Verification of the error message is skipped due to missing locator in LoginPage.
});

test('Unsuccessful login with valid username and invalid password', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login('validuser@example.com', 'invalidPassword123');

  await expect(page).toHaveURL(/.*\/login/);
});

test('Unsuccessful login with empty username', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.login('', 'ValidPassword123!');

    await expect(page).toHaveURL(/.*\/login/);
});

test('Unsuccessful login with empty password', async ({ page }) => {
  const loginPage = new LoginPage(page);
  
  await loginPage.goto();
  await loginPage.login('validuser@example.com', '');
  
  await expect(page).toHaveURL(/.*\/login/);
  // Verification of the password validation error message is omitted due to missing dependencies.
});

test('Unsuccessful login with both fields empty', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('', '');
  await expect(loginPage.loginButton).toBeVisible();
});
