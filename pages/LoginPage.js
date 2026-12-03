class LoginPage{
    constructor(page){
        this.page=page;    //stores the playwright page
        this.emailInput=page.getByLabel('Email address');    //locator
        this.passwordInput=page.getByRole('textbox',{name:'Password'});   //locator
        this.loginButton=page.getByRole('button',{name:'Sign in'});    //locator
    }
    
    async goto(){
        await this.page.goto('/login');
    }
    async login(email, password){
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }
}
module.exports={LoginPage};