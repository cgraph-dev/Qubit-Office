// Exercise every curb destination without sending tasks or changing user settings.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ reducedMotion: 'reduce', serviceWorkers: 'block' });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto('http://127.0.0.1:4747/?mock=1&city=1&lang=en');
    const transport = p.locator('select:has(option[value="taxi"])');
    const dialog = p.locator('.town.subway[open]');
    await p.locator(".town-map").waitFor();
    const venues = await p.locator('.town-destinations optgroup option').evaluateAll(nodes => nodes.map(n => n.text));
    assert.equal(venues.length, 49);
    for (const [i, mode] of ['bus','taxi','sedan','hatch'].entries()) {
      await transport.selectOption(mode, {force:true});
      const stops = dialog.locator('section button');
      await stops.first().waitFor();
      const names = await stops.allTextContents();
      assert.equal(names.length, venues.length);
      assert.equal(new Set(names).size, venues.length);
      await stops.nth([0, 15, 32, 48][i]).click();
      await dialog.waitFor({state:'hidden'});
      await p.locator('.town-map').waitFor();
      console.log(mode, names.length, 'destinations');
    }
    assert.deepEqual(errors, []);
  } finally { await b.close(); }
})();
