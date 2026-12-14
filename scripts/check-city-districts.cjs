// Run against the local demo. Set CITY_SHEET to save four interiors and the working quay.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { writeFileSync } = require('node:fs');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 910 }, serviceWorkers: 'block' });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto('http://127.0.0.1:4747/?mock=1&city=1&lang=en&hora=13&speed=0.001');
    const town = p.locator('dialog.town:not(.subway)');
    const menu = town.locator('.town-destinations');
    const views = new Set();
    const prefix = process.env.CITY_SHEET;
    for (const id of ['school', 'suburb', 'island', 'port']) {
      await menu.selectOption(id);
      const explore = town.locator('[data-explore]');
      if (await explore.isVisible()) await explore.click();
      const stage = town.locator('.town-play canvas[data-activity]');
      await stage.waitFor();
      const sample = () =>
        stage.evaluate((canvas) => {
          const c = canvas.getContext('2d');
          return Array.from(c.getImageData(24, 10, 40, 28).data).join(',');
        });
      const first = await sample();
      views.add(first);
      await p.waitForTimeout(700);
      assert.notEqual((await sample()) === first, true, id + ' window should move');
      if (prefix) {
        const png = await stage.evaluate((el) => el.toDataURL().split(',')[1]);
        writeFileSync(prefix + '-' + id + '.png', Buffer.from(png, 'base64'));
      }
      await town.locator('[data-city-back]').click();
    }
    assert.equal(views.size, 4);
    if (prefix) {
      const map = town.locator('.town-map');
      await map.evaluate((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        for (let i = 0; i < 16; i++)
          el.dispatchEvent(
            new WheelEvent('wheel', { clientX: x + width / 2, clientY: y + height / 2, deltaY: -10 }),
          );
      });
      await p.keyboard.press('Tab');
      await map.locator('[data-place=port]').focus();
      await p.waitForTimeout(900);
      await map.screenshot({ path: prefix + '-quay.png' });
    }
    assert.deepEqual(errors, []);
    console.log('Four distinct animated district views');
  } finally {
    await b.close();
  }
})();
