// Local demo, camera controls only. Never assign or dispatch work.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const [width, height] of [[1440,900], [390,844], [844,390]]) {
      const p = await b.newPage({ viewport: {width,height}, hasTouch:true, serviceWorkers:'block' });
      p.setDefaultTimeout(7500);
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.goto((process.env.CITY_URL || 'http://127.0.0.1:4747') + '/?mock=1&city=demo&sessions=24&speed=0.001&lang=en&seed=2');
      const map = p.locator('.town-map');
      const tools = map.locator('.town-tools');
      const input = tools.locator('.town-finder').getByRole('searchbox');
      const follow = tools.locator('.town-follow');
      const cards = tools.locator('.town-portraits button:visible');
      const garden = map.locator('[data-place=garden]');
      const bench = map.locator('[data-bench="0"]');
      await garden.waitFor({state:'attached'});
      const missing = await map.locator('button[data-place]:not([data-place=tower])').evaluateAll(nodes =>
        nodes.filter(el => !el.title || !el.getAttribute('aria-description')?.includes(el.title)).map(el => el.dataset.place));
      assert.deepEqual(missing, [], 'activity hints');
      await bench.focus();
      await bench.press('ArrowRight');
      assert.equal(await p.evaluate(() => document.activeElement.dataset.bench), '1');
      await p.keyboard.press('ArrowLeft');
      assert(await bench.evaluate(el => el === document.activeElement && !!el.getAttribute('aria-label')));
      const settings = p.locator('.town-settings');
      await p.waitForFunction(() => document.querySelector('.town-follow')?.options.length > 2);
      await settings.focus();
      await p.keyboard.press('/');
      await input.waitFor();
      const tree = await tools.ariaSnapshot();
      assert.match(tree, /searchbox ".+"/);
      assert.match(tree, /button "Follow · .+"/);
      assert(await input.evaluate(el => document.activeElement === el));
      assert.equal(await cards.count(), await follow.locator('option').count() - 1);
      const r = await tools.boundingBox();
      assert(r.x >= 0 && r.y >= 0 && r.x+r.width <= width && r.y+r.height <= height);
      const name = await cards.first().innerText();
      await input.fill(name);
      await cards.first().tap();
      assert(await follow.inputValue());
      await settings.tap();
      await input.fill(await garden.textContent());
      await input.press('Enter');
      await tools.waitFor({state:'hidden'});
      assert.equal(await follow.inputValue(), '');
      assert(await garden.evaluate(el => {
        const r = el.getBoundingClientRect();
        return r.width > 60 && r.x + r.width/2 > 0 && r.x + r.width/2 < innerWidth;
      }));
      await garden.click();
      const back = p.locator('[data-city-back]:visible');
      await back.waitFor();
      assert.equal(await back.getAttribute('aria-keyshortcuts'), 'Escape');
      assert((await p.locator('dialog.town.scene').getAttribute('aria-label')).includes('›'));
      await p.keyboard.press('Escape');
      await map.waitFor();
      assert(await garden.evaluate(el => document.activeElement === el));
      await p.keyboard.press('/');
      await tools.locator('[data-recent=garden]').waitFor();
      await tools.locator('.town-finder canvas').click();
      await tools.waitFor({state:'hidden'});
      assert(await map.isVisible());
      await p.keyboard.press('Escape');
      await map.waitFor({state:'hidden'});
      assert.deepEqual(errors, []);
      console.log(width, 'portraits, keyboard search, door, back, recent, minimap and office');
      await p.close();
    }
  } finally { await b.close(); }
})();
