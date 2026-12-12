// Run against a local Office server. Set CHROMIUM_PATH to use a system browser.
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const assert = require('node:assert/strict');
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
      [844, 390],
    ]) {
      const p = await b.newPage({ viewport: { width, height } });
      p.setDefaultTimeout(2800);
      const errors = [];
      p.on('pageerror', (e) => {
        errors.push(e.message);
        console.log(e.message);
      });
      let writes = 0;
      p.on('request', (r) => {
        if (r.method() === 'POST') writes++;
      });
      await p.goto(process.argv[2] || 'http://127.0.0.1:4747/?mock=1&city=1', {
        waitUntil: 'domcontentloaded',
      });
      let d = p.locator('dialog.town'),
        map = d.locator('.town-map'),
        sites = map.locator('button[data-place]');
      await map.waitFor();
      console.log(width, await map.boundingBox());
      assert.equal(await sites.count(), 40);
      for (let i = 0; i < 40; i++) {
        let place = sites.nth(i),
          name = await place.textContent(),
          box = await place.boundingBox();
        assert(box.y >= 0 && box.y + box.height <= height && box.x >= 0 && box.x + box.width <= width);
        if ((await place.getAttribute('data-place')) === 'tower') continue;
        await place.click();
        await d.locator('.town-work').waitFor();
        assert.equal(await d.locator('.town-work strong').textContent(), name);
        if ((await place.getAttribute('data-place')) === 'hotel')
          assert.equal(await d.locator('.town-work select').first().locator('option').count(), 3);
        await p.keyboard.press('Escape');
        await map.waitFor();
        assert(await place.evaluate((el) => document.activeElement === el));
      }
      await map.locator('[data-place=tower]').click();
      await d.waitFor({ state: 'detached' });
      if (await p.locator('.ui-world-popup[open]').count()) await p.keyboard.press('Escape');
      await p.locator('.ui-btn-town').click();
      await map.waitFor();
      console.log(width, errors, writes);
      assert(!errors.length && !writes);
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
