// Smoke check for blank/frozen map regions. Moving traffic can also change a
// region, so review individual actors and doors separately at street zoom.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { lots, width, height } = require('tsx/cjs/api').require('../client/src/ui/town/harbor.ts', __filename);

async function sample(canvas, { lots, width, height }) {
  const world = canvas.parentElement.getBoundingClientRect();
  const view = canvas.getBoundingClientRect();
  const context = canvas.getContext('2d');
  const sx = world.width / width, sy = world.height / height;
  const frames = [];
  for (let i = 0; i < 6; i++) {
    if (i) await new Promise(resolve => setTimeout(resolve, 350));
    frames.push(context.getImageData(0, 0, canvas.width, canvas.height).data);
  }
  return Object.entries(lots).map(([id, [x, y, w, h]]) => {
    const left = Math.round(world.left - view.left + (x - w / 2) * sx);
    const top = Math.round(world.top - view.top + (y - h) * sy);
    let changed = 0, visible = 0;
    for (let j = top; j < top + h * sy; j++) {
      for (let i = left; i < left + w * sx; i++) {
        if (j < 0 || j >= canvas.height || i < 0 || i >= canvas.width) continue;
        const p = 4 * (j * canvas.width + i);
        const first = frames[0];
        if (!first[p + 3]) continue;
        visible++;
        if (frames.some(f => Math.abs(f[p] - first[p]) + Math.abs(f[p + 1] - first[p + 1]) +
            Math.abs(f[p + 2] - first[p + 2]) > 30)) changed++;
      }
    }
    return { id, visible, changed };
  });
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const hour of [12, 23]) {
      const page = await browser.newPage({ viewport: { width: 2000, height: 850 }, timezoneId: 'Europe/Bucharest' });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.clock.setFixedTime(new Date('2026-12-21T' + hour + ':00:00+02:00'));
      await page.goto((process.env.CITY_URL || 'http://127.0.0.1:4747')+'/?mock=1&city=1&lang=en');
      await page.locator('#city-boot').waitFor({ state: 'detached' });
      if (!await page.locator('dialog.town[open]').count())
        await page.getByRole('button', { name: 'Map', exact: true }).click();
      const canvas = page.locator('.town-terrain > canvas').first();
      await canvas.waitFor();
      await page.locator('.ui-town-loading').waitFor({ state: 'detached' });
      await page.waitForTimeout(1000);
      const results = await canvas.evaluate(sample, { lots, width, height });
      assert.deepEqual(errors, []);
      assert.ok(results.length > 0);
      assert.deepEqual(results.filter(r => !r.visible || !r.changed), [], 'Blank or static lots at hour ' + hour);
      console.log(hour, results.length, 'exterior regions showed motion');
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
