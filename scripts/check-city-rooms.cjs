const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto('http://127.0.0.1:4747/?mock=1&city=1&speed=0.001&hora=13');
    const d = p.locator('dialog.town:not(.subway)');
    const menu = d.locator('.town-destinations');
    await menu.waitFor();
    const ids = await menu.locator('optgroup option').evaluateAll((els) => els.map((e) => e.value));
    let cues = 0;
    for (const id of ids) {
      if (id === 'tower') continue;
      await menu.selectOption(id);
      if (['cabaret', 'vice', 'redstreet'].includes(id))
        await p.locator('.town-advisory[open] button').last().click();
      if (id === 'station') await p.locator('.subway[open] > button').first().click();
      const roster = d.locator('[data-roster]');
      await roster.waitFor();
      if (id === 'hotel') {
        await roster.click();
        await d.locator('.town-roster').waitFor();
        await p.keyboard.press('Escape');
        await d.locator('.town-roster').waitFor({ state: 'hidden' });
      }
      const explore = d.locator('[data-explore]');
      if (await explore.isVisible()) await explore.click();
      cues += await d.locator('[data-cue]').evaluateAll((els) => {
        for (const el of els) el.click();
        return els.length;
      });
      await d.locator("[data-offices]").click();
      await d.locator("canvas.town-native").waitFor();
      assert(Number(await d.locator("canvas.town-native").getAttribute("data-rooms")) >= 1, id);
      await d.locator('[data-city-back]').click();
      assert.deepEqual(errors, [], id + ': ' + errors.join(', '));
    }
    console.log(ids.length - 1, 'venues', cues, 'activity buttons');
    assert.equal(cues, 91);
    await menu.selectOption('tower');
    await p.locator('.ui-agent').first().click();
    const practice = p.locator('.office-practice');
    await practice.locator('summary').click();
    for (const i of [0, 0, 0, 1, 0, 1, 0]) await practice.locator('button').nth(i).click();
    assert.deepEqual(errors, []);
  } finally { await b.close(); }
})();
