import { Builder, By, until } from "selenium-webdriver";
import assert from "assert";
import chrome from "selenium-webdriver/chrome.js";
import fs from "fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

import pageLogin from "../pages/page_login.js";
import pageProduct from "../pages/page_product.js";

describe("session_11", function () {
  let driver;

  this.beforeEach(async function () {
    // Dengan headless mode
    const options = new chrome.Options();
    options.addArguments("--headless");
    driver = await new Builder()
      .forBrowser("chrome")
      .setChromeOptions(options)
      .build();

    // Tanpa headless mode
    // driver = await new Builder().forBrowser("chrome").build();

    await driver.get("https://www.saucedemo.com/");
    await driver.manage().window().maximize();
  });

  this.afterEach(async function () {
    await driver.quit();
  });

  it("Login Test Case", async function () {
    // Konfirmasi halaman login terbuka
    const title = await driver.getTitle();
    assert.strictEqual(title, "Swag Labs");

    // Inisialisasi elemen pada halaman login menggunakan pom
    const usernameFieldPOM = await driver.findElement(pageLogin.usernameField);
    const passwordFieldPOM = await driver.findElement(pageLogin.passwordField);
    const loginButtonPOM = await driver.findElement(pageLogin.loginButton);
    await usernameFieldPOM.isDisplayed();
    await usernameFieldPOM.sendKeys("standard_user");
    await passwordFieldPOM.sendKeys("secret_sauce");
    await loginButtonPOM.click();

    // Assertion kalau urlnya sudah ada inventory atau sudah berhasil login
    await driver.wait(until.urlContains("inventory"), 60000);
    assert.ok((await driver.getCurrentUrl()).includes("inventory"));

    // Assertion apps logo yang tampil pada halaman landing page itu Swag Labs
    let appsLogo = await driver.findElement(By.className("app_logo"));
    let appsLogoText = await appsLogo.getText();
    assert.strictEqual(appsLogoText, "Swag Labs");
  });

  it("Sorting Item Test Case", async function () {
    // Login terlebih dahulu
    // Konfirmasi halaman login terbuka
    const title = await driver.getTitle();
    assert.strictEqual(title, "Swag Labs");
    // Inisialisasi elemen pada halaman login
    const usernameFieldPOM = await driver.findElement(pageLogin.usernameField);
    const passwordFieldPOM = await driver.findElement(pageLogin.passwordField);
    const loginButtonPOM = await driver.findElement(pageLogin.loginButton);
    await usernameFieldPOM.isDisplayed();
    await usernameFieldPOM.sendKeys("standard_user");
    await passwordFieldPOM.sendKeys("secret_sauce");
    await loginButtonPOM.click();

    // Assertion halaman udah di landing page
    await driver.wait(until.urlContains("inventory"), 60000);
    assert.ok((await driver.getCurrentUrl()).includes("inventory"));

    // Sorting item dari Z to A
    let sortDropdownPOM = await driver.findElement(pageProduct.sortDropdown);
    await sortDropdownPOM.click();
    // Bisa pake await sortDropdown.sendKeys("Name (Z to A)"); juga
    let sortOptionPOM = await driver.findElement(pageProduct.sortOptionZtoA);
    await sortOptionPOM.click();

    // Get semua product name yang tampil setelah sorting
    const items = await driver.findElements(
      By.className("inventory_item_name")
    );
    const productNames = [];
    for (let item of items) {
      productNames.push(await item.getText());
    }
    // console.log("Product Names after sorting Z to A:", productNames);

    // Buat assertion untuk memastikan item terurut dari Z to A
    const expectedSortedItem = [...productNames].sort().reverse();
    assert.deepStrictEqual(productNames, expectedSortedItem);
  });

  it("Visual Test Case", async function () {
    // Konfirmasi halaman login terbuka
    const title = await driver.getTitle();
    assert.strictEqual(title, "Swag Labs");

    // Inisialisasi elemen pada halaman login menggunakan pom
    const usernameFieldPOM = await driver.findElement(pageLogin.usernameField);
    const passwordFieldPOM = await driver.findElement(pageLogin.passwordField);
    const loginButtonPOM = await driver.findElement(pageLogin.loginButton);
    await usernameFieldPOM.isDisplayed();
    await usernameFieldPOM.sendKeys("standard_user");
    await passwordFieldPOM.sendKeys("secret_sauce");
    await loginButtonPOM.click();

    // Assertion kalau urlnya sudah ada inventory atau sudah berhasil login
    await driver.wait(until.urlContains("inventory"), 60000);
    assert.ok((await driver.getCurrentUrl()).includes("inventory"));

    // Melakukan screenshot 1 halaman
    let ssFull = await driver.takeScreenshot();
    fs.writeFileSync(
      "screenshot/actual_product_page.png",
      Buffer.from(ssFull, "base64")
    );

    // Membuat expected
    if (!fs.existsSync("screenshot/expected_product_page.png")) {
      fs.copyFileSync(
        "screenshot/actual_product_page.png",
        "screenshot/expected_product_page.png"
      );
    }

    // Compare screenshot/expected_product_page.png dan screenshot/actual_product_page.png apakah sama
    let expectedImg = PNG.sync.read(
      fs.readFileSync("screenshot/expected_product_page.png")
    );
    let actualImg = PNG.sync.read(
      fs.readFileSync("screenshot/actual_product_page.png")
    );
    let { width, height } = expectedImg;
    let diff = new PNG({ width, height });

    let numDiffPixels = pixelmatch(
      expectedImg.data,
      actualImg.data,
      diff.data,
      width,
      height,
      { threshold: 0.1 }
    );

    fs.writeFileSync(
      "screenshot/different_product_page.png",
      PNG.sync.write(diff)
    );

    if (numDiffPixels > 0) {
      console.log(
        `Visual differences found! Pixels different: ${numDiffPixels}`
      );
    } else {
      console.log("No visual differences found.");
    }
  });
});
