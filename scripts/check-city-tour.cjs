// Run against a local client on port 4747 with CHROMIUM_PATH set.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1480, height: 910 } });
    p.setDefaultTimeout(25000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto('http://127.0.0.1:4747/?mock=1&city=demo&speed=0.001&sessions=24&seed=2&hora=13');
    const d = p.locator('dialog.town:not(.subway)');
    const tour = d.locator('[data-city-tour]');
    const site = d.locator('[data-place=trailers]');
    const directory = d.locator('.town-destinations');
    const path = process.env.CITY_SHOTS;
    const capture = async (id) => {
      if (path) await d.screenshot({ path: path + '/' + id + '.jpg' });
    };
    await d.waitFor();
    assert.equal(await tour.getAttribute('aria-pressed'), 'true');
    await d.locator('[data-place=trailers][data-outside]').waitFor({ state: 'attached' });
    const guest = await site.getAttribute('data-outside');
    assert(guest);
    assert.equal(await site.getAttribute('data-visitor'), null);
    const terrain = d.locator('.town-terrain');
    const start = await terrain.evaluate((el) => el.style.transform);
    await p.waitForTimeout(3600);
    await capture('square');
    await p.waitForFunction((old) => document.querySelector('.town-terrain').style.transform !== old, start);
    await p.waitForTimeout(1700);
    await capture('trailers');
    await d.locator('[data-place=trailers][data-visitor]').waitFor({ state: 'attached' });
    assert.equal(await site.getAttribute('data-visitor'), guest);
    await directory.selectOption('trailers');
    assert.equal(await tour.getAttribute('aria-pressed'), 'false');
    const explore = d.locator('[data-explore]');
    if (await explore.isVisible()) await explore.click();
    await d.locator('footer button[aria-label]').filter({visible:true}).first().waitFor();
    assert.equal((await d.locator('footer span').first().textContent()).split(' · ')[0], guest);
    await d.locator('[data-city-back]').click();
    await d.locator('[data-place=trailers][data-visitor]').waitFor({ state: 'detached', timeout: 45000 });
    // The guest crosses the threshold between the interior and yard markers.
    await p.waitForFunction(name => document.querySelector('[data-place=trailers]')?.dataset.outside === name, guest);
    await d.locator('.town-settings').click();
    await tour.click();
    assert.equal(await tour.getAttribute('aria-pressed'), 'true');
    await d.locator('.town-tools button').nth(2).click();
    if (await d.locator('.town-tools').isVisible()) await d.locator('.town-settings').click();
    assert.equal(await tour.getAttribute('aria-pressed'), 'false');
    assert.equal(await d.locator('option[value="visit/vice"]').count(), 0);
    await directory.selectOption('vice');
    await p.locator('.town-advisory[open] button').last().click();
    await d.locator('[data-city-back]').click();
    assert.equal(await d.locator('option[value="visit/vice"]').count(), 1);
    await directory.selectOption('tower');
    await d.waitFor({ state: 'hidden' });
    assert.deepEqual(errors, []);
    console.log('City tour, guest entry and exit, advisory and HQ return passed.');
  } finally {
    await b.close();
  }
})();
