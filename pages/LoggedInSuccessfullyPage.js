const { BasePage } = require('./BasePage');

/**
 * LoggedInSuccessfullyPage
 *
 * Page Object for the page shown after a successful login.
 *
 * Ported from LoggedInSuccessfullyPage.java (Selenium/Java).
 */
class LoggedInSuccessfullyPage extends BasePage {

  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} baseUrl
   */
  constructor(page, baseUrl) {
    super(page, baseUrl);

    // ── Selectors (mirror the Java @FindBy annotations) ──────────────────────
    this.selectors = {
      pageTitle:      '.post-title',
      successMessage: '.content',
      logoutButton:   'a:has-text("Log out")'   // mirrors linkText = "Log out"
    };
  }

  // ── Queries ─────────────────────────────────────────────────────────────────

  /** Returns the full text of the success message block. */
  async getSuccessMessageText() {
    await this.page.waitForSelector(this.selectors.successMessage, {
      state:   'visible',
      timeout: 5000
    });
    return this.page.locator(this.selectors.successMessage).innerText();
  }

  /**
   * Returns true if the success message block contains the expected text.
   * @param {string} expectedText  e.g. "Congratulations" or "successfully logged in"
   */
  async pageContainsText(expectedText) {
    const text = await this.getSuccessMessageText();
    return text.includes(expectedText);
  }

  /** Returns true if the "Log out" link is visible. */
  async isLogoutButtonDisplayed() {
    try {
      await this.page.waitForSelector(this.selectors.logoutButton, {
        state:   'visible',
        timeout: 5000
      });
      return true;
    } catch {
      return false;
    }
  }

  // ── Actions ──────────────────────────────────────────────────────────────────

  /** Clicks the "Log out" link. */
  async clickLogout() {
    await this.page.click(this.selectors.logoutButton);
  }

  /**
   * Returns true if the current URL contains the expected path fragment.
   * @param {string} expectedPath  e.g. "logged-in-successfully"
   */
  urlContains(expectedPath) {
    return this.page.url().includes(expectedPath);
  }
}

module.exports = { LoggedInSuccessfullyPage };
