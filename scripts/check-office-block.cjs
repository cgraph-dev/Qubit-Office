// Run locally against a built client. Screenshots use the existing demonstration sessions only.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const errors = [];
    const page = await b.newPage({ viewport: { width: 1440, height: 940 }, reducedMotion: 'reduce' });
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(10500);
    const url = new URL(process.argv[2] || 'http://127.0.0.1:4747');
    url.search = '?mock=1&city=1';
    await page.goto(url.href);
    await page.locator('.town-map').waitFor();
    await page.locator('[data-hq-street]').click();
    const canvas = page.locator('.office-block canvas');
    const tile = async (x, y) =>
      page.locator('.office-block canvas[data-tile="' + x + ',' + y + '"]').waitFor();
    const view = async (name) => {
      await page.locator('[data-camera=' + name + ']').click();
      await page.waitForTimeout(140);
    };
    const snap = async (id) => {
      if (process.env.CITY_SHOTS) {
        fs.mkdirSync(process.env.CITY_SHOTS, { recursive: true });
        await page.screenshot({ path: process.env.CITY_SHOTS + '/' + id + '.png' });
      }
    };
    const click = async (x, y, w = 720, h = 480) => {
      const box = await canvas.boundingBox(),
        s = Math.min(box.width / w, box.height / h);
      await canvas.click({
        position: {
          x: box.width / 2 + ((x + 0.5) * 16 - w / 2) * s,
          y: box.height / 2 + ((y + 0.5) * 16 - h / 2) * s,
        },
      });
    };
    const region = async (x, y, w, h) =>
      canvas.evaluate(
        (el, [x, y, w, h]) => {
          const s = Math.min(el.width / 720, el.height / 480);
          const data = el
            .getContext('2d')
            .getImageData(
              Math.round(el.width / 2 + (x - 360) * s),
              Math.round(el.height / 2 + (y - 240) * s),
              Math.ceil(w * s),
              Math.ceil(h * s),
            ).data;
          return Array.from(data).join();
        },
        [x, y, w, h],
      );
    await tile(22, 18);
    await page.waitForTimeout(500);
    await snap('street');
    await view('district');
    await snap('district');
    await view('overview');
    await snap('overview');
    await click(18, 21);
    await page.waitForTimeout(375);
    await tile(22, 18);
    await click(22, 25);
    for (let y = 19; y <= 25; y++) await tile(22, y);
    console.log('Crossing and blocked road passed');
    const leaves = await region(213, 225, 6, 6),
      background = await region(207, 200, 18, 40),
      roof = await region(351, 110, 18, 30);
    await click(13, 14);
    await tile(13, 14);
    assert.equal(await region(213, 225, 6, 6), leaves);
    assert.notEqual(await region(207, 200, 18, 40), background);
    await snap('tree');
    await click(13, 8);
    await tile(13, 8);
    for (let x = 14; x <= 22; x++) {
      await canvas.press('ArrowRight');
      await tile(x, 8);
    }
    assert.equal(await region(351, 110, 18, 30), roof);
    await canvas.press('ArrowDown');
    await page.waitForTimeout(350);
    await tile(22, 8);
    console.log('Canopy, roof and solid footprint passed');
    await click(22, 12);
    await tile(22, 15);
    await tile(15, 16);
    await page.locator('.office-block header button').first().click({trial:true});
    await snap('office');
    await view('street');
    await snap('desks');
    await view('overview');
    await click(15, 13, 496, 320);
    await tile(15, 13);
    await click(23, 10, 496, 320);
    await tile(23, 11);
    await snap('meeting');
    await click(21, 15, 496, 320);
    await tile(21, 16);
    await snap('coffee');
    await click(2, 16, 496, 320);
    await tile(2, 17);
    await snap('library');
    await page.keyboard.press('Escape');
    await tile(22, 18);
    await view('follow');
    await canvas.press('ArrowLeft');
    await tile(21, 18);
    await page.locator('[data-harbor]').click();
    await page.locator('.town-map').waitFor();
    assert.deepEqual(errors, []);
    console.log(
      'HQ, desk approach, meeting chair, coffee, reading, return, follow and harbor handoff passed',
    );
  } finally {
    await b.close();
  }
})();
