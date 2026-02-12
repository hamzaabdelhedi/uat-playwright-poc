#!/usr/bin/env node
/**
 * run-tests.js
 *
 * CLI launcher for the UAT framework.
 *
 * Usage:
 *   node run-tests.js [options]
 *
 * Options:
 *   --browser    <chrome|firefox|edge>   Browser to use          (default: chrome)
 *   --dockerized                          Connect to a dockerized browser
 *   --homepage   <url>                    Homepage URL under test  (default: http://localhost:3000)
 *   --headless                            Run in headless mode     (default: headed)
 *   --tags       <@tag>                   Cucumber tag filter      (e.g. @smoke)
 *   --video                               Record video of each scenario
 *   --help                                Show this help message
 *
 * Examples:
 *   node run-tests.js --browser firefox --homepage https://example.com
 *   node run-tests.js --browser chrome --headless --homepage https://staging.myapp.com
 *   node run-tests.js --browser chrome --dockerized --homepage https://staging.myapp.com
 *   node run-tests.js --browser edge --homepage https://myapp.com --tags @smoke
 */

const { execSync } = require('child_process');

// ── Parse CLI arguments ────────────────────────────────────────────────────────

const args    = process.argv.slice(2);
const options = {
  browser:    'chrome',
  dockerized: false,
  homepage:   'http://localhost:3000',
  headless:   false,   // headed by default; use --headless flag to enable
  tags:       null,
  video:      false
};

for (let i = 0; i < args.length; i++) {
  switch (args[i]) {
    case '--browser':
      options.browser = args[++i];
      break;
    case '--dockerized':
      options.dockerized = true;
      break;
    case '--homepage':
      options.homepage = args[++i];
      break;
    case '--headless':
      options.headless = true;
      break;
    case '--tags':
      options.tags = args[++i];
      break;
    case '--video':
      options.video = true;
      break;
    case '--help':
      console.log(`
UAT Framework Launcher
──────────────────────────────────────────────────────────────────
  --browser    <chrome|firefox|edge>   Browser to use        (default: chrome)
  --dockerized                          Use a containerized browser
  --homepage   <url>                    App URL under test    (default: http://localhost:3000)
  --headless                            Run in headless mode  (default: headed)
  --tags       <@tag>                   Cucumber tag filter   (e.g. @smoke)
  --video                               Record scenario videos
  --help                                Show this message

Examples:
  node run-tests.js --browser firefox --homepage https://example.com
  node run-tests.js --browser chrome --headless --homepage https://staging.myapp.com
  node run-tests.js --browser chrome --dockerized --homepage https://staging.myapp.com
  node run-tests.js --browser edge --homepage https://myapp.com --tags @smoke
`);
      process.exit(0);
  }
}

// ── Validate browser choice ────────────────────────────────────────────────────

const supportedBrowsers = ['chrome', 'firefox', 'edge'];
if (!supportedBrowsers.includes(options.browser.toLowerCase())) {
  console.error(`❌  Unsupported browser: "${options.browser}". Choose from: ${supportedBrowsers.join(', ')}`);
  process.exit(1);
}

// ── Build the cucumber-js command ─────────────────────────────────────────────

let command = `npx cucumber-js --config cucumber.config.js`;

if (options.tags) {
  command += ` --tags "${options.tags}"`;
}

// ── Set environment variables ──────────────────────────────────────────────────

const env = {
  ...process.env,
  BROWSER:       options.browser.toLowerCase(),
  DOCKERIZED:    String(options.dockerized),
  HOMEPAGE_URL:  options.homepage,
  HEADLESS:      String(options.headless),
  RECORD_VIDEO:  String(options.video)
};

// ── Run ───────────────────────────────────────────────────────────────────────

console.log(`
╔══════════════════════════════════════════════════════════════╗
║                    UAT Framework Runner                       ║
╠══════════════════════════════════════════════════════════════╣
║  Browser    : ${options.browser.padEnd(46)}║
║  Dockerized : ${String(options.dockerized).padEnd(46)}║
║  Homepage   : ${options.homepage.padEnd(46)}║
║  Headless   : ${String(options.headless).padEnd(46)}║
║  Tags       : ${(options.tags || 'all').padEnd(46)}║
║  Video      : ${String(options.video).padEnd(46)}║
╚══════════════════════════════════════════════════════════════╝
`);

try {
  execSync(command, { stdio: 'inherit', env, cwd: __dirname });
} catch (err) {
  process.exit(err.status || 1);
}
