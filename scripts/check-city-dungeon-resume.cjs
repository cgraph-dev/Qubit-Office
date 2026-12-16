// Local residents only. Stage a saved visit, then exercise a second, unmodified reload.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    page.setDefaultTimeout(12000);
    await page.route('**/*', r => r.request().url().startsWith('http://127.0.0.1:4747/') &&
      r.request().method() === 'GET' ? r.continue() : r.abort());
    await page.goto('http://127.0.0.1:4747/?mock=1&city=1&sessions=0&lang=en');
    await page.locator('.town-map [data-place=dungeon]').first().evaluate(b => b.click());
    const room = page.locator('canvas.town-native:visible');
    await room.waitFor();
    const pack = JSON.stringify({version:1, crystal:2, stone:1, plume:false});
    await page.evaluate(pack => {
      localStorage.setItem('qubit-city.relics.v1.demo', pack);
      window.addEventListener('pagehide', () => {
        const key = 'qubit-city:view:2:' + location.pathname + location.search;
        const view = JSON.parse(sessionStorage.getItem(key));
        view.clock = 60;
        for (const w of view.walkers) {
          if (w.name === 'Kira' || w.name === 'Rosa')
            Object.assign(w, { outside:'dungeon', target:w.name === 'Kira' ? 'cemetery' : 'castle',
              x:1224, y:88, route:[], visits:3, entered:39, pause:85 });
        }
        sessionStorage.setItem(key, JSON.stringify(view));
      }, {once:true});
    }, pack);
    for (let pass = 0; pass < 2; pass++) {
      await page.reload();
      await room.waitFor();
      await page.waitForSelector('canvas.town-native[data-present="2"]');
      await page.locator('[data-explore]').click();
      await page.waitForSelector('.town-play canvas[data-present="2"]');
      assert.equal(await page.evaluate(() => localStorage.getItem('qubit-city.relics.v1.demo')), pack);
      console.log('Dungeon pair present, inventory unchanged', pass);
    }
  } finally { await browser.close(); }
})();
