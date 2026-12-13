// Run against the local demo. Measure the actual character draw transform,
// including actors rendered directly on the map in activity scenes.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.addInitScript(() => {
      const draw = CanvasRenderingContext2D.prototype.drawImage;
      window.samples = [];
      CanvasRenderingContext2D.prototype.drawImage = function (sprite, ...args) {
        if (sprite.width === 24 && sprite.height === 34 && this.canvas.matches('.town-terrain > canvas')) {
          const { a, d } = this.getTransform();
          window.samples.push([Math.abs(a), Math.abs(d)]);
        }
        return draw.call(this, sprite, ...args);
      };
    });
    await page.goto('http://127.0.0.1:4747/?mock=1&city=1&speed=0.001&sessions=10&seed=2');
    const map = page.locator('.town-map');
    await map.waitFor();
    const grouped = page.locator(".town-destinations optgroup");
    assert.equal(await grouped.count(), 7);
    const ids = await grouped.locator("option").evaluateAll((opts) => opts.map((o) => o.value));
    assert.equal(ids.length, 49);
    assert.deepEqual(ids.sort(), await map.locator("button[data-place]").evaluateAll((els) => els.map((el) => el.dataset.place).sort()));
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height });
      await map.locator('.town-tools button').nth(2).click();
      const garden = map.locator('[data-place=garden]');
      await garden.hover();
      const css = await garden.evaluate((e) => {
        const s = getComputedStyle(e);
        return [s.outlineStyle, s.backgroundColor, s.boxShadow];
      });
      assert.deepEqual(css, ['none', 'rgba(0, 0, 0, 0)', 'none']);
      const sites = map.locator('button[data-place]');
      assert.equal(await sites.count(), 49);
      const obscured = await sites.evaluateAll((els) =>
        els
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            return (
              document
                .elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
                ?.closest('[data-place]') !== el
            );
          })
          .map((el) => el.dataset.place),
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
        for (const [a, d] of data.draws)
          assert(
            Math.abs(a / data.scale - 1) < 0.001 && Math.abs(d / data.scale - 1) < 0.001,
            JSON.stringify([width, a, d, data.scale]),
          );
        const current = await map.locator('.town-terrain').evaluate((el) => parseFloat(el.style.width));
        assert(deltaY < 0 ? current > previous : current < previous);
        previous = current;
        console.log(width, deltaY, data.scale, data.draws.length);
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
