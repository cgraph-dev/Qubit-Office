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
    p.on('console', (m) => {
      if (m.type() === 'error' && m.text().includes('[mundo]')) errors.push(m.text());
    });
    const shots = process.env.CITY_SHOTS;
    await p.goto('http://127.0.0.1:4747/?mock=1&city=demo&speed=0.001&sessions=24&seed=2&hora=13');
    const d = p.locator('dialog.town:not(.subway)');
    await d.locator('[data-place=trailers][data-outside]').waitFor({ state: 'attached' });
    await d.locator('.town-destinations').selectOption('trailers');
    const scene = d.locator('canvas.town-native');
    await scene.waitFor();
    assert.equal(await scene.getAttribute('data-present'), '0');
    assert.equal(await scene.getAttribute('data-rooms'), '2');
    if (shots) await d.screenshot({path: shots + '/empty.jpg'});
    await d.locator('canvas.town-native[data-present="1"]').waitFor();
    assert.equal(await scene.getAttribute('data-present'), '1');
    assert(Number(await scene.getAttribute('data-rooms')) >= 3);
    await p.waitForTimeout(9000);
    if (shots) await d.screenshot({ path: shots + '/native.jpg' });
    await d.locator('canvas.town-native[data-present="0"]').waitFor();
    assert.equal(await scene.getAttribute('data-rooms'), '2');
    // A named office remains when a temporary project has left. The second
    // building must never inherit the first one's empty custom rooms.
    await d.locator('[data-venue-guide], [data-island-object=guide]').first().click();
    await d.locator('[data-desks]').click();
    const form = d.locator('.town-work form');
    await form.locator('input').fill('Route planning');
    await form.locator('button').click();
    await d.locator('[data-offices]').click();
    await scene.waitFor();
    assert.equal(await scene.getAttribute('data-rooms'), '3');
    assert.equal(await scene.getAttribute('data-present'), '0');
    await d.locator('[data-city-back]').click();
    await d.locator('.town-destinations').selectOption('tech');
    await scene.waitFor();
    // Tech always has a lobby, public wing, administration and meeting floor.
    assert.equal(await scene.getAttribute('data-rooms'), '4');
    await d.locator('[data-city-back]').click();
    await d.locator('.town-destinations').selectOption('tower');
    await d.waitFor({ state: 'hidden' });
    assert.deepEqual(errors, []);
    console.log('Venue project room created on entry and released on exit while viewing the interior.');
  } finally {
    await b.close();
  }
})();
