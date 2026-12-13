const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1480, height: 910 } });
    p.setDefaultTimeout(45000);
    const errors = [];
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    await p.goto('http://127.0.0.1:4747/?mock=1&city=demo&speed=0.001&sessions=24&seed=2&hora=13');
    const d = p.locator('dialog.town:not(.subway)');
    await d.locator('[data-place=trailers][data-visitor]').waitFor({ state: 'attached' });
    await d.locator('.town-destinations').selectOption('trailers');
    await d.locator('[data-offices]').click();
    const scene = d.locator('canvas.town-native');
    await scene.waitFor();
    assert.equal(await scene.getAttribute('data-present'), '1');
    assert(Number(await scene.getAttribute('data-rooms')) >= 2);
    await p.waitForTimeout(3000);
    if (process.env.CITY_SHOTS) await d.screenshot({ path: process.env.CITY_SHOTS + '/native.jpg' });
    await d.locator('canvas.town-native[data-present="0"]').waitFor();
    assert.equal(await scene.getAttribute('data-rooms'), '1');
    await d.locator('[data-city-back]').click();
    await d.locator('.town-destinations').selectOption('tower');
    await d.waitFor({ state: 'hidden' });
    assert.deepEqual(errors, []);
    console.log('Venue project room created on entry and released on exit while viewing the interior.');
  } finally {
    await b.close();
  }
})();
