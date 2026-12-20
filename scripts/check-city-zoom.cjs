// Run against the local demo. Measure the actual character draw transform,
// including actors rendered directly on the map in activity scenes.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    // M1. Exercise the real map and scale changes without network artwork.
    await page.route(/\.(png|webp|jpe?g|avif)(?:\?|$)/i, (route) => route.abort());
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.addInitScript(() => {
      const draw = CanvasRenderingContext2D.prototype.drawImage;
      window.oversizedDraws = 0;
      window.samples = [];
      CanvasRenderingContext2D.prototype.drawImage = function (sprite, ...args) {
        if (sprite.width > 4096 || sprite.height > 4096) { window.oversizedDraws++; return; }
        if (sprite.width === 24 && sprite.height === 34 && this.canvas.matches('.town-terrain > canvas')) {
          // A kick or dive rotates the sprite. Measure both full axes and
          // their dot product so a lean cannot hide stretching or shear.
          const { a, b, c, d } = this.getTransform();
          window.samples.push([Math.hypot(a, b), Math.hypot(c, d), a*c + b*d]);
        }
        return draw.call(this, sprite, ...args);
      };
    });
    await page.goto((process.env.CITY_URL||'http://127.0.0.1:4747')+'/?mock=1&city=1&speed=0.001&sessions=10&seed=2');
    await page.locator('.ui-splash').waitFor({state:'detached',timeout:20000}).catch(()=>{});
    if (!(await page.locator('dialog.town[open]').count())) await page.getByRole('button',{name:'Map',exact:true}).click();
    const map = page.locator('.town-map');
    await map.waitFor();
    const grouped = page.locator(".town-destinations optgroup");
    assert.equal(await grouped.count(), 7);
    const ids = await grouped.locator("option").evaluateAll((opts) => opts.map((o) => o.value));
    assert.equal(ids.length, 50);
    assert.deepEqual(ids.sort(), await map.locator("button[data-place],button[data-ride=fair][tabindex='0']").evaluateAll((els) => els.map((el) => el.dataset.place ?? el.dataset.ride).sort()));
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(500);
      const menu = page.locator('.town-settings');
      const tools = map.locator('.town-tools');
      assert.equal(await tools.isVisible(), false);
      let full = await map.boundingBox();
      assert.equal(full.y + full.height, height);
      await menu.click();
      await tools.locator("button").first().waitFor();
      assert.deepEqual(await map.boundingBox(), full);
      await page.keyboard.press('Escape');
      assert.equal(await tools.isVisible(), false);
      await page.keyboard.press('o');
      const inbox = page.locator('aside.ui-panel.city-team:visible');
      if (await inbox.count()) await inbox.locator('button').first().click({ force: true });
      full = await map.boundingBox();
      const feed = page.locator('.ui-feed__title');
      const toggle = page.locator('.ui-feed [aria-expanded]').first();
      if (await toggle.getAttribute('aria-expanded') === 'true') await feed.click();
      await feed.click();
      await page.waitForSelector('.ui-root.has-feed');
      assert.deepEqual(await map.boundingBox(), full);
      await feed.click();
      await page.waitForSelector('.ui-root:not(.has-feed)');
      await page.waitForTimeout(380);
      assert(await feed.isVisible());
      assert.deepEqual(await map.boundingBox(), full);
      // A canvas with a working overlay but no terrain must fail too. Sample
      // the actual overview, after its first paint, at all three viewport sizes.
      await page.waitForFunction(() => {
        const canvas = document.querySelector('.town-terrain > canvas');
        if (!canvas || !canvas.width || !canvas.height) return false;
        const sample = document.createElement('canvas');
        sample.width = 64;
        sample.height = 40;
        const c = sample.getContext('2d');
        c.drawImage(canvas, 0, 0, 64, 40);
        const pixels = c.getImageData(0, 0, 64, 40).data;
        const colors = new Set();
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i + 3] > 200)
            colors.add((pixels[i] >> 4) * 256 + (pixels[i + 1] >> 4) * 16 + (pixels[i + 2] >> 4));
        }
        return colors.size >= 64;
      }, null, { timeout: 5000 });
      const garden = map.locator('[data-place=garden]');
      await garden.hover();
      const css = await garden.evaluate((e) => {
        const s = getComputedStyle(e);
        return [s.outlineStyle, s.backgroundColor, s.boxShadow];
      });
      assert.deepEqual(css, ['none', 'rgba(0, 0, 0, 0)', 'none']);
      const sites = map.locator("button[data-place],button[data-ride=fair][tabindex='0']");
      assert.equal(await sites.count(), 50);
      const obscured = await sites.evaluateAll((els) =>
        els
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            return (
              document
                .elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
                ?.closest('[data-place],[data-ride]') !== el
            );
          })
          .map((el) => el.dataset.place ?? el.dataset.ride),
      );
      assert.deepEqual(obscured, []);
      let previous = await map.locator('.town-terrain').evaluate((el) => parseFloat(el.style.width));
      for (const deltaY of [-100, -100, -100, 100, 100, 100]) {
        await page.mouse.wheel(0, deltaY);
        await page.waitForTimeout(140);
        await page.evaluate(() => (window.samples = []));
        await page.waitForFunction(() => window.samples.length > 5, null, { timeout: 3500 });
        const data = await page.evaluate(() => ({
          scale: document.querySelector('.town-terrain canvas').getContext('2d').getTransform().a,
          draws: window.samples,
        }));
        for (const [a, d, dot] of data.draws)
          assert(
            Math.abs(dot) < 0.001 * data.scale ** 2 && Math.abs(a / data.scale - 1) < 0.001 && Math.abs(d / data.scale - 1) < 0.001,
            JSON.stringify([width, a, d, data.scale]),
          );
        const current = await map.locator('.town-terrain').evaluate((el) => parseFloat(el.style.width));
        assert(deltaY < 0 ? current > previous : current < previous);
        previous = current;
        console.log(width, deltaY, data.scale, data.draws.length);
      }
    }
    // The current terrain renderer uses one bounded 6972×3000 atlas for the
    // city backdrop. It is intentionally larger than the sprite budget, so
    // reject runaway counts while allowing the known atlas draws.
    assert((await page.evaluate(() => window.oversizedDraws)) <= 12);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
