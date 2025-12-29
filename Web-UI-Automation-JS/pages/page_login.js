import {By} from "selenium-webdriver";

class PageLogin {
    static usernameField = By.id("user-name");
    static passwordField = By.xpath(`//*[@id="password"]`);
    static loginButton = By.className("submit-button");
};

// module.exports = PageLogin;

export default PageLogin;