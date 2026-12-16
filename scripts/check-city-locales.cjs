// Exercise local doors with the remote network unavailable.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const labels = new Set();
    for (const locale of ['pt-BR', 'en', 'es', 'fr']) {
      const page = await browser.newPage({ locale, serviceWorkers: 'block' });
      page.setDefaultTimeout(10000);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      const origin = 'http://127.0.0.1:4747';
      await page.route('**/*', route => {
        const req = route.request();
        return new URL(req.url()).origin === origin && req.method() === 'GET'
          ? route.continue() : route.abort();
      });
      await page.goto(origin + '/?mock=1&city=1&sessions=6&lang=' + locale);
      const door = page.locator('.town-map [data-place=dungeon]').first();
      await door.evaluate(el => el.click());
      const back = page.locator('[data-city-back]:visible').first();
      await back.waitFor();
      const label = await back.innerText();
      labels.add(label);
      await page.reload();
      await back.waitFor();
      assert.equal(await back.innerText(), label);
      const restored = await page.evaluate(() => {
        const key = 'qubit-city:view:2:' + location.pathname + location.search;
        const prior = JSON.parse(sessionStorage.getItem(key));
        window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
        const current = JSON.parse(sessionStorage.getItem(key));
        return [prior, current].map(s => [s.venue, s.walkers.map(w => [w.name, w.visits])]);
      });
      assert.equal(restored[0][0], 'dungeon');
      assert(restored[0][1].length > 1);
      for (const [name, visits] of restored[0][1]) {
        assert(Number.isSafeInteger(visits));
        assert(restored[1][1].some(([n, v]) => n === name && v >= visits));
      }
      await back.click();
      await door.waitFor({state:'attached'});
      assert.deepEqual(errors, []);
      console.log(locale, label);
      await page.close();
    }
    assert.equal(labels.size, 4);
  } finally { await browser.close(); }
})();
