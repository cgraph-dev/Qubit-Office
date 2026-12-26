// Exercise the built station in demo mode without dispatching real work.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const page = await browser.newPage({
        reducedMotion, viewport: { width: 1440, height: 910 }, serviceWorkers: 'block',
      });
      page.setDefaultTimeout(20000);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(process.argv[2] || 'http://127.0.0.1:4747/?mock=1&city=1&sessions=6&hora=13&seed=2&lang=en');
      const station = page.locator('[data-place=station]');
      const panel = page.locator('dialog.subway[open]');
      const stops = panel.locator('section button');
      const open = async () => {
        await station.evaluate(el => el.click());
        await page.locator('.venue-tools summary').click();
        await page.locator('[data-platforms]').click();
        await panel.waitFor();
        assert.deepEqual(await panel.boundingBox(), { x: 0, y: 0, ...page.viewportSize() });
        assert.equal(await stops.count(), 13);
        assert.equal(new Set(await stops.allTextContents()).size, 13);
      };
      const camera = () => station.evaluate(el => el.parentElement.style.transform);
      await open();
      const before = await camera();
      if (reducedMotion === 'no-preference') {
        await stops.nth(7).evaluate(el => el.click());
        await page.locator('.subway[data-phase=boarding]').waitFor();
        await page.keyboard.press('Escape');
        await panel.waitFor({ state: 'hidden' });
        await open();
        await page.locator('.subway[data-phase=ready]').waitFor();
        // Stay past the cancelled departure and confirm it never moves the camera.
        await page.waitForTimeout(2600);
        if (process.env.STATION_SHOT)
          await panel.locator('canvas').screenshot({ path: process.env.STATION_SHOT });
        assert.equal(await camera(), before);
      }
      for (const index of [2, 7, 12]) {
        const previous = await camera();
        const closed = await stops.nth(index).evaluate(el => {
          el.click();
          return !el.closest('dialog').open;
        });
        assert.equal(closed, reducedMotion === 'reduce');
        if (!closed) await page.locator('.subway[data-phase=departing]').waitFor();
        await panel.waitFor({ state: 'hidden' });
        await page.waitForFunction(old => document.querySelector('[data-place=station]').parentElement.style.transform !== old, previous);
        if (index === 12 && process.env.STATION_BEACH_DIR) {
          await page.waitForTimeout(350);
          await page.locator('.town-map').screenshot({path:process.env.STATION_BEACH_DIR+'/'+reducedMotion+'-beach.png'});
        }
        if (index !== 12) await open();
      }
      assert.deepEqual(errors, []);
      console.log(reducedMotion, '13 stops, finance → cave → beach');
      await page.close();
    }
  } finally {
    await browser.close();
  }
})();
