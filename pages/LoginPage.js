class Loginpage{
    constructor(page){
        this.page=page;    //stores the playwright page
        this.emailInput=page.getByLabel('Email');    //locator
        this.passwordInput=page.getByLabel('password');   //locator
        this.loginButton=page.getByRole('button',{name:'Log in'});    //locator
    }
    
    async goto(){
        await this.page.goto('/login');
    }
    async login(email, password){
        await this.emailInput.fill(TEST_EMAIL);
        await this.passwordInput.fill(TEST_PASSWORD);
        await this.loginButton.click();


    }
}
module.exports={LoginPage};