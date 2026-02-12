const { Given, When, Then }         = require('@cucumber/cucumber');
const { expect }                    = require('@playwright/test');
const { LoginPage }                 = require('../../pages/LoginPage');
const { LoggedInSuccessfullyPage }  = require('../../pages/LoggedInSuccessfullyPage');

// ─── Background ───────────────────────────────────────────────────────────────

Given('I am on the login page', async function () {
  this.loginPage = new LoginPage(this.page, this.homepageUrl);
  await this.loginPage.navigateToLoginPage();
});

// ─── When – individual field steps ───────────────────────────────────────────

When('I enter username {string}', async function (username) {
  await this.loginPage.enterUsername(username);
});

When('I enter password {string}', async function (password) {
  await this.loginPage.enterPassword(password);
});

When('I click the submit button', async function () {
  await this.loginPage.clickSubmit();
});

// ─── When – combined convenience step (used by Scenario Outline) ─────────────

When('I login with username {string} and password {string}', async function (username, password) {
  await this.loginPage.login(username, password);
});

// ─── Then – success path ──────────────────────────────────────────────────────

Then('I should be redirected to the success page', async function () {
  // Wait for navigation to settle after form submit
  await this.page.waitForLoadState('domcontentloaded');
  this.successPage = new LoggedInSuccessfullyPage(this.page, this.homepageUrl);

  const redirected = this.successPage.urlContains('logged-in-successfully');
  expect(redirected).toBe(true);
});

Then('the page should contain {string}', async function (expectedText) {
  const found = await this.successPage.pageContainsText(expectedText);
  expect(found, `Expected page to contain "${expectedText}"`).toBe(true);
});

Then('the logout button should be displayed', async function () {
  const displayed = await this.successPage.isLogoutButtonDisplayed();
  expect(displayed).toBe(true);
});

// ─── Then – error path ────────────────────────────────────────────────────────

Then('an error message should be displayed', async function () {
  const displayed = await this.loginPage.isErrorMessageDisplayed();
  expect(displayed, 'Expected error message to be visible').toBe(true);
});

Then('the error message should say {string}', async function (expectedMessage) {
  const actualMessage = await this.loginPage.getErrorMessageText();
  expect(actualMessage.trim()).toContain(expectedMessage);
});
