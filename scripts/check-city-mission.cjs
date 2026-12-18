// Use only the seeded local simulator. No writes to any provider.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      serviceWorkers: 'block',
      locale: 'en-US',
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(20000);
    await p.route('**/*', (r) => (['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.abort()));
    await p.goto('http://127.0.0.1:4747/?mock=1&city=1&speed=0.001&sessions=24&seed=2&hora=13&lang=en');
    const panel = p.locator('dialog.town-mission');
    const select = panel.locator('select');
    const rows = panel.locator('.mission-list button');
    const open = async () => {
      await p.locator('.town-destinations').selectOption('hall');
      await p.locator('[data-venue-guide], [data-island-object=guide]').first().click();
      await p.locator('[data-mission]').click();
      await panel.waitFor();
    };
    await open();
    const directory = panel.locator('.mission-directory');
    await directory.locator('summary').click();
    assert.equal(await directory.locator('button').count(), 5);
    await directory.locator('button').nth(1).click();
    const civic = p.locator('.town-desk-ui select').first();
    await civic.waitFor();
    assert.equal(await civic.inputValue(), 'hall:4');
    await p.locator('[data-city-back]').click();
    await open();
    assert.equal(await select.locator('option').count(), 10);
    await rows.first().waitFor();
    const count = await rows.count();
    await panel.locator('[aria-pressed]:visible').click();
    assert.equal(
      await rows.locator('xpath=self::*[@data-signal="idle" or @data-signal="working"]').count(),
      0,
    );
    await panel.locator('[aria-pressed]:visible').click();
    assert.equal(await rows.count(), count);
    if (process.env.CITY_SHEET) await panel.screenshot({ path: process.env.CITY_SHEET + '-board.png' });
    await select.selectOption('cinema');
    assert.equal(await rows.count(), 0);
    await panel.locator('.mission-filter button').last().click();
    const desk = p.locator('.town-desk-ui');
    await desk.locator('select').nth(1).selectOption({ index: 1 });
    await desk.locator('button[aria-pressed]').filter({ hasText: /plan/i }).click();
    await desk.locator('textarea').last().fill('Review storyboards before launch');
    await p.locator('[data-city-back]').click();
    await p.locator('[data-place=cinema][data-signal]').waitFor();
    await open();
    await select.selectOption('cinema');
    assert.equal(await rows.count(), 1);
    assert.match(await panel.locator('.mission-plans').innerText(), /Review storyboards/);
    await p.setViewportSize({ width: 390, height: 844 });
    assert.ok(await panel.evaluate((d) => d.scrollWidth <= d.clientWidth));
    if (process.env.CITY_SHEET) await panel.screenshot({ path: process.env.CITY_SHEET + '-compact.png' });
    await p.keyboard.press('Escape');
    await panel.waitFor({ state: 'detached' });
    await p.locator('[data-venue-guide], [data-island-object=guide]').first().click();
    await p.locator('[data-mission]').click();
    await select.selectOption('cinema');
    await rows.first().click();
    await p.locator('dialog.town').first().waitFor({ state: 'hidden' });
    assert.deepEqual(errors, []);
    console.log(
      'City Hall passed with',
      count,
      'main sessions, nine departments, assignment, work plan, status light and agent drill-down.',
    );
  } finally {
    await browser.close();
  }
})();
