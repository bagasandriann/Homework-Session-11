import {By} from "selenium-webdriver";

class PageProduct {
    static sortDropdown = By.className("product_sort_container");
    static sortOptionZtoA = By.xpath(`//*[@id="header_container"]/div[2]/div/span/select/option[2]`);
};

// module.exports = PageProduct;      

export default PageProduct;