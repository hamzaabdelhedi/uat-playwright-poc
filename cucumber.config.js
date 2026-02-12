module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    require: [
      'features/support/**/*.js',
      'features/step-definitions/**/*.js'
    ],
    format: [
      'progress-bar',
      'json:reports/cucumber-report.json',
      'html:reports/cucumber-report.html'
    ],
    formatOptions: {
      snippetInterface: 'async-await'
    },
    publishQuiet: true,
    worldParameters: {
      browser:     process.env.BROWSER      || 'chrome',
      dockerized:  process.env.DOCKERIZED   === 'true',
      homepageUrl: process.env.HOMEPAGE_URL || 'http://localhost:3000'
    }
  }
};
