// Live commercial gate walkthrough. The door click uses the same surveyed
// setback as map.ts, through the real pointer hit-test and room handoff.
const assert = require('node:assert/strict');
const out = process.env.CITY_FRAMES || '/tmp/qubit-commercial';
require('node:fs').mkdirSync(out, { recursive: true });
const load = require('tsx/cjs/api').require;
const { lots } = load('../client/src/ui/town/harbor.ts', __filename);
const { setback } = load('../client/src/art/town/forecourt.ts', __filename);
const { commercialSites } = load('../client/src/art/town/cityScale.ts', __filename);
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({
      reducedMotion: process.env.CITY_REDUCE ? 'reduce' : 'no-preference',
      viewport: { width: 1800, height: 980 },
      serviceWorkers: 'block',
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(15000);
    await p.addInitScript(sky => localStorage.setItem('qubit-city-local-weather', sky),process.env.CITY_SKY || 'clear');
    await p.goto('http://127.0.0.1:4747/?mock=1&city=1&speed=0.001&sessions=10&seed=2&lang=en&hora=' + (process.env.CITY_HOUR || '13'));
    await p
      .locator('.ui-splash')
      .waitFor({ state: 'detached', timeout: 20000 })
      .catch(() => {});
    if (!(await p.locator('dialog.town[open]').count()))
      await p.getByRole('button', { name: 'Map', exact: true }).click();
    await p.locator('.town-terrain > canvas').first().waitFor();
    await p.waitForTimeout(2800);
    console.log(await p.evaluate(() => Array.from(document.scripts, (s) => s.src)), errors);

    for (const id of commercialSites) {
      const target = p.locator('button[data-place=' + id + ']').first();
      for (let i = 0; i < 26; i++) {
        const rect = await target.boundingBox();
        const x = rect.x + rect.width / 2,
          y = rect.y + rect.height / 2;
        if (
          (Math.abs(x - 850) > 120 || Math.abs(y - 430) > 105) &&
          !(rect.width < 565 && x > 335 && x < 1360 && y > 90 && y < 840)
        ) {
          await p.mouse.move(840, 430);
          await p.mouse.down();
          await p.mouse.move(
            840 + Math.max(-450, Math.min(450, 850 - x)),
            430 + Math.max(-300, Math.min(300, 430 - y)),
            { steps: 2 },
          );
          await p.mouse.up();
        } else if (rect.width < 565) {
          await p.mouse.move(x, y);
          await p.mouse.wheel(0, -240);
        } else break;
        await p.waitForTimeout(240);
      }
      await p.mouse.move(70, 50);
      await p.waitForTimeout(500);
      const box = await target.boundingBox();
      assert.ok(box.width >= 560 && Math.abs(box.x + box.width / 2 - 850) < 122, id + ' camera');
      await p.screenshot({
        path: out + '/' + id + '-live.png',
        clip: { x: 330, y: 80, width: 1050, height: 650 },
      });
      const x = box.x + box.width / 2;
      const y = box.y + box.height * (1 - (2 * (setback(id) + 5)) / lots[id][3]);
      await p.mouse.click(x, y);
      const room = p.locator('canvas.town-native:visible');
      await room.waitFor();
      await p.locator('.town-map[data-visiting="' + id + '"]').waitFor({ state: 'attached' });
      await p.waitForTimeout(500);
      await room.screenshot({ path: out + '/' + id + '-room.png' });
      await p.locator('[data-city-back]:visible').click();
      await target.waitFor();
      console.log(id, 'entered and returned');
    }
    if (errors.length) throw Error(errors.join(','));
  } finally {
    await b.close();
  }
})();
