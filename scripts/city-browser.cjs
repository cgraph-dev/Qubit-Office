// Use Playwright's matching browser builds outside the system Chrome run.
const { chromium, firefox, webkit } = require('playwright-core');
module.exports = function launchCityBrowser() {
  switch(process.env.CITY_BROWSER || 'chromium'){
    case 'chromium': return chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    case 'firefox': return firefox.launch();
    case 'webkit': return webkit.launch();
    default: throw Error('Unsupported CITY_BROWSER '+process.env.CITY_BROWSER);
  }
};
