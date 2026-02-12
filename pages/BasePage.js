/**
 * BasePage
 *
 * All page objects should extend this class.
 * It gives access to the Playwright `page` and the configured `baseUrl`.
 */
class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} baseUrl
   */
  constructor(page, baseUrl) {
    this.page    = page;
    this.baseUrl = baseUrl;
  }

  /**
   * Navigate to a path relative to the base URL, or to an absolute URL.
   * @param {string} path
   */
  async navigate(path = '') {
    const url = path.startsWith('http') ? path : `${this.baseUrl}${path}`;
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Wait for a selector to be visible.
   * @param {string} selector
   * @param {number} timeout  ms
   */
  async waitForVisible(selector, timeout = 5000) {
    await this.page.waitForSelector(selector, { state: 'visible', timeout });
  }

  /**
   * Returns the current page title.
   * @returns {Promise<string>}
   */
  async getTitle() {
    return this.page.title();
  }

  /**
   * Returns the current page URL.
   * @returns {string}
   */
  getUrl() {
    return this.page.url();
  }
}

module.exports = { BasePage };
