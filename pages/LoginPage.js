const { BasePage } = require('./BasePage');

/**
 * LoginPage
 *
 * Page Object for the Login page.
 * Target: https://practicetestautomation.com/practice-test-login/
 *
 * Ported from LoginPage.java (Selenium/Java).
 * The login path is resolved relative to the configured homepageUrl,
 * matching the Java behaviour of reading "login.page.url" from system props.
 */
class LoginPage extends BasePage {
  /** Path appended to homepageUrl when no explicit login URL is given. */
  static DEFAULT_LOGIN_PATH = '/practice-test-login/';

  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} baseUrl  - homepageUrl from the Cucumber World
   */
  constructor(page, baseUrl) {
    super(page, baseUrl);

    // Honour an explicit env override, just like the Java System.getProperty
    this.loginUrl = process.env.LOGIN_PAGE_URL
      || `${baseUrl.replace(/\/$/, '')}${LoginPage.DEFAULT_LOGIN_PATH}`;

    // ── Selectors (mirror the Java @FindBy annotations) ──────────────────────
    this.selectors = {
      usernameField: '#username',
      passwordField: '#password',
      submitButton:  '#submit',
      errorMessage:  '#error'
    };
  }

  // ── Navigation ──────────────────────────────────────────────────────────────

  /** Navigates to the login page. */
  async navigateToLoginPage() {
    await this.page.goto(this.loginUrl, { waitUntil: 'domcontentloaded' });
  }

  // ── Actions ─────────────────────────────────────────────────────────────────

  /** Enters a value into the username field. */
  async enterUsername(username) {
    await this.page.fill(this.selectors.usernameField, username);
  }

  /** Enters a value into the password field. */
  async enterPassword(password) {
    await this.page.fill(this.selectors.passwordField, password);
  }

  /** Clicks the submit button. */
  async clickSubmit() {
    await this.page.click(this.selectors.submitButton);
  }

  /**
   * Convenience method: fills credentials and submits the form.
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickSubmit();
  }

  // ── Assertions / Queries ────────────────────────────────────────────────────

  /** Returns true if the error message element is visible. */
  async isErrorMessageDisplayed() {
    try {
      await this.page.waitForSelector(this.selectors.errorMessage, {
        state:   'visible',
        timeout: 5000
      });
      return true;
    } catch {
      return false;
    }
  }

  /** Returns the text content of the error message element. */
  async getErrorMessageText() {
    await this.page.waitForSelector(this.selectors.errorMessage, {
      state:   'visible',
      timeout: 5000
    });
    return this.page.locator(this.selectors.errorMessage).innerText();
  }
}

module.exports = { LoginPage };
