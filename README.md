# UAT Framework

A lightweight User Acceptance Testing framework built on **Playwright**, **Cucumber**, and **Gherkin**.

Supports local and containerized (Docker) browser execution across **Chrome**, **Firefox**, and **Edge**.

---

## Project Structure

```
uat-framework/
├── config/
│   └── browser-factory.js        # Creates local or dockerized browser instances
├── features/
│   ├── support/
│   │   └── world.js              # Cucumber World – shared context (browser, page, hooks)
│   ├── step-definitions/
│   │   └── homepage.steps.js     # Step implementations
│   └── homepage.feature          # Gherkin scenarios
├── pages/
│   ├── BasePage.js               # Base page object (navigate, waitForVisible, …)
│   └── HomePage.js               # Example page object
├── reports/                      # Auto-generated test reports & screenshots
├── .env.example                  # All available environment variables
├── cucumber.config.js            # Cucumber configuration
├── docker-compose.yml            # Run tests against a dockerized browser
├── run-tests.js                  # CLI launcher with argument parsing
└── package.json
```

---

## Installation

```bash
npm install
npx playwright install          # Download browser binaries
npx playwright install-deps     # Install OS dependencies (Linux only)
```

---

## Running Tests

### Via the CLI launcher (recommended)

```bash
# Basic usage – chrome, local, against localhost:3000
node run-tests.js

# Choose browser
node run-tests.js --browser firefox
node run-tests.js --browser edge

# Point at a staging environment
node run-tests.js --browser chrome --homepage https://staging.myapp.com

# Use a dockerized browser (start docker-compose first)
node run-tests.js --browser chrome --dockerized --homepage https://myapp.com

# Run only @smoke tagged scenarios
node run-tests.js --browser chrome --homepage https://myapp.com --tags @smoke

# Run headed (visible browser window)
node run-tests.js --browser chrome --headless false

# Record videos of every scenario
node run-tests.js --browser chrome --video

# Show all options
node run-tests.js --help
```

### Via npm scripts

```bash
npm test                   # chrome, local
npm run test:firefox       # firefox, local
npm run test:edge          # edge, local
npm run test:docker        # chrome, dockerized
```

### Via environment variables directly

```bash
BROWSER=firefox HOMEPAGE_URL=https://myapp.com npx cucumber-js --config cucumber.config.js
```

---

## Dockerized Browser

The `docker-compose.yml` uses [browserless/chrome](https://github.com/browserless/chrome) to provide
a headless Chrome instance accessible over WebSocket.

```bash
# Start the dockerized browser and run tests against it
docker-compose up --abort-on-container-exit

# Or start only the browser and run tests from your host
docker-compose up chrome
node run-tests.js --browser chrome --dockerized --homepage https://myapp.com
```

**Custom WS endpoint** (e.g. a remote Selenium Grid or Playwright server):

```bash
DOCKER_WS_ENDPOINT=ws://my-grid:4444 node run-tests.js --dockerized
```

---

## Environment Variables

| Variable              | Default                  | Description                                       |
|-----------------------|--------------------------|---------------------------------------------------|
| `BROWSER`             | `chrome`                 | Browser: `chrome`, `firefox`, `edge`              |
| `DOCKERIZED`          | `false`                  | Connect to a containerized browser                |
| `DOCKER_WS_ENDPOINT`  | `ws://localhost:3000`    | WebSocket URL of the remote browser               |
| `HOMEPAGE_URL`        | `http://localhost:3000`  | Base URL of the application under test            |
| `HEADLESS`            | `true`                   | Set to `false` for headed mode                    |
| `RECORD_VIDEO`        | `false`                  | Set to `true` to save scenario videos             |

Copy `.env.example` to `.env` and fill in your values – dotenv is loaded automatically.

---

## Writing Tests

### 1. Add a Gherkin feature file

```gherkin
# features/login.feature
@login
Feature: Login

  Scenario: Successful login
    Given I am on the home page
    When I click the login button
    And I fill in "user@example.com" and "password123"
    Then I should see the dashboard
```

### 2. Add a page object

```js
// pages/LoginPage.js
const { BasePage } = require('./BasePage');

class LoginPage extends BasePage {
  constructor(page, baseUrl) {
    super(page, baseUrl);
    this.selectors = {
      emailInput:    '#email',
      passwordInput: '#password',
      submitButton:  'button[type="submit"]'
    };
  }

  async login(email, password) {
    await this.page.fill(this.selectors.emailInput, email);
    await this.page.fill(this.selectors.passwordInput, password);
    await this.page.click(this.selectors.submitButton);
  }
}

module.exports = { LoginPage };
```

### 3. Add step definitions

```js
// features/step-definitions/login.steps.js
const { When, Then } = require('@cucumber/cucumber');
const { LoginPage }  = require('../../pages/LoginPage');

When('I click the login button', async function () {
  await this.homePage.clickLogin();
  this.loginPage = new LoginPage(this.page, this.homepageUrl);
});

When('I fill in {string} and {string}', async function (email, password) {
  await this.loginPage.login(email, password);
});

Then('I should see the dashboard', async function () {
  await this.page.waitForURL('**/dashboard');
});
```

---

## Reports

After each run, reports are available in the `reports/` directory:

- `reports/cucumber-report.html` – human-readable HTML report
- `reports/cucumber-report.json` – machine-readable JSON (useful for CI)
- `reports/videos/` – scenario recordings (when `--video` or `RECORD_VIDEO=true`)
- Screenshots of failed scenarios are embedded directly in the HTML report.
