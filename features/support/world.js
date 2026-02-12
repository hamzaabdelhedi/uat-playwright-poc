const { setWorldConstructor, World, Before, After, AfterAll } = require('@cucumber/cucumber');
const { createBrowser } = require('../../config/browser-factory');

/**
 * UATWorld – the shared context injected into every Cucumber step.
 *
 * Available on `this` inside step definitions:
 *   this.browser      – Playwright Browser
 *   this.context      – Playwright BrowserContext
 *   this.page         – Playwright Page
 *   this.homepageUrl  – base URL for the application under test
 */
class UATWorld extends World {
  constructor(options) {
    super(options);

    const { browser, dockerized, homepageUrl } = this.parameters;

    this.browserName  = browser     || 'chrome';
    this.dockerized   = dockerized  || false;
    this.homepageUrl  = homepageUrl || 'http://localhost:3000';

    this.browser  = null;
    this.context  = null;
    this.page     = null;
  }
}

setWorldConstructor(UATWorld);

// ─── Hooks ────────────────────────────────────────────────────────────────────

Before(async function () {
  this.browser = await createBrowser(this.browserName, this.dockerized);

  this.context = await this.browser.newContext({
    baseURL: this.homepageUrl,
    viewport: { width: 1280, height: 720 },
    // Record a video for every scenario (saved in reports/videos/)
    recordVideo: process.env.RECORD_VIDEO === 'true'
      ? { dir: 'reports/videos/' }
      : undefined
  });

  this.page = await this.context.newPage();

  // Expose a helper to navigate relative to the homepage
  this.goto = async (path = '') => {
    const url = path.startsWith('http') ? path : `${this.homepageUrl}${path}`;
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  };
});

After(async function (scenario) {
  // Attach a screenshot on failure
  if (scenario.result?.status === 'FAILED') {
    const screenshot = await this.page.screenshot({ fullPage: true });
    await this.attach(screenshot, 'image/png');
  }

  await this.context?.close();

  // Only close the browser for local runs; dockerized connections are shared
  if (!this.dockerized) {
    await this.browser?.close();
  }
});
