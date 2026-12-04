const {test, expect}=require('@playwright/test');           //require('@playwright/test') imports Playwright's testing library.
const {LoginPage}=require('../../pages/LoginPage');         //imports the LoginPage class

const roles=[
    {name:'employee', email:process.env.EMPLOYEE_EMAIL, password:process.env.EMPLOYEE_PASSWORD},
    {name:'manager', email:process.env.MANAGER_EMAIL, password:process.env.MANAGER_PASSWORD},
    {name:'admin', email:process.env.ADMIN_EMAIL, password:process.env.ADMIN_PASSWORD},
];

for(const role of roles){
    test(`${role.name} can log in with valid credentials`, async ({ page }) => {
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login(role.email, role.password);
        await expect(page).toHaveURL(/dashboard/);
    });
}
