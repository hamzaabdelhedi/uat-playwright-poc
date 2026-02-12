const { BasePage } = require('./BasePage');

/**
 * HomePage
 *
 * Page object representing the application home page.
 * Extend or replace with selectors and actions that match your app.
 */
class HomePage extends BasePage {
  constructor(page, baseUrl) {
    super(page, baseUrl);

    // ── Selectors ──────────────────────────────────────────────────────────
    this.selectors = {
      heading:       'h1',
      navLinks:      'nav a',
      loginButton:   '[data-testid="login-btn"], a[href*="login"], button:has-text("Login")',
      searchInput:   '[data-testid="search-input"], input[type="search"]',
      cookieBanner:  '[data-testid="cookie-banner"], #cookie-banner'
    };
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  async open() {
    await this.navigate('/');
  }

  async getHeadingText() {
    await this.waitForVisible(this.selectors.heading);
    return this.page.locator(this.selectors.heading).first().innerText();
  }

  async dismissCookieBanner() {
    const banner = this.page.locator(this.selectors.cookieBanner);
    if (await banner.isVisible({ timeout: 2000 }).catch(() => false)) {
      await banner.locator('button').first().click();
    }
  }

  async clickLogin() {
    await this.page.locator(this.selectors.loginButton).first().click();
  }

  async search(term) {
    await this.page.locator(this.selectors.searchInput).fill(term);
    await this.page.keyboard.press('Enter');
  }
}

module.exports = { HomePage };
