const { chromium, firefox } = require('playwright');

/**
 * Supported browsers and their Playwright channel mappings.
 */
const BROWSER_MAP = {
  chrome:  { engine: chromium, channel: 'chrome'          },
  edge:    { engine: chromium, channel: 'msedge'           },
  firefox: { engine: firefox,  channel: null               }
};

/**
 * Default CDP / remote debugging ports for dockerized browsers.
 * These match the standard ports exposed by browserless/playwright images.
 */
const DOCKER_WS_ENDPOINTS = {
  chrome:  'ws://localhost:3000',
  edge:    'ws://localhost:3000',
  firefox: 'ws://localhost:3000'
};

/**
 * Creates and returns a Playwright browser instance.
 *
 * @param {string}  browserName  - 'chrome' | 'edge' | 'firefox'
 * @param {boolean} dockerized   - whether to connect to a remote containerized browser
 * @param {object}  launchOptions - extra Playwright launch options
 * @returns {Promise<Browser>}
 */
async function createBrowser(browserName = 'chrome', dockerized = false, launchOptions = {}) {
  const key = browserName.toLowerCase();

  if (!BROWSER_MAP[key]) {
    throw new Error(
      `Unsupported browser "${browserName}". Choose one of: ${Object.keys(BROWSER_MAP).join(', ')}`
    );
  }

  const { engine, channel } = BROWSER_MAP[key];

  if (dockerized) {
    const wsEndpoint = process.env.DOCKER_WS_ENDPOINT || DOCKER_WS_ENDPOINTS[key];
    console.log(`🐳  Connecting to dockerized browser at ${wsEndpoint}`);
    return engine.connect({ wsEndpoint });
  }

  const options = {
    headless: process.env.HEADLESS !== 'false',
    ...launchOptions
  };

  if (channel) {
    options.channel = channel;
  }

  console.log(`🌐  Launching ${browserName} locally (headless: ${options.headless})`);
  return engine.launch(options);
}

module.exports = { createBrowser };
