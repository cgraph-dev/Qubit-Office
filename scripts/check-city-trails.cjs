const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ reducedMotion: 'no-preference', serviceWorkers: 'block' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:4747/?mock=1&city=demo&sessions=6&lang=en');
    const tools = page.locator('.town-tools');
    await tools.waitFor({state:'attached'});
    for (const mode of ['no-preference','reduce','no-preference']) {
      await page.emulateMedia({ reducedMotion: mode });
      const marks = await tools.evaluate(el => {
        el.showPopover();
        const buttons = el.querySelectorAll(':scope > button');
        const count = () => el.querySelectorAll('[data-city-trail]').length;
        buttons[0].click();
        const first = count();
        buttons[1].click();
        buttons[0].click();
        const fast = count();
        el.hidePopover();
        return [first, fast, count()];
      });
      assert.deepEqual(marks, [0, mode === 'reduce' ? 0 : 3, 0]);
    }
    const picker = page.locator('select:has(option[value="cabaret"])');
    for (const site of ['cabaret','redstreet','vice']) {
      await picker.selectOption(site);
      const notice = page.locator('.town-advisory');
      const detail = notice.locator('details');
      assert.equal(await detail.isVisible(), site !== 'vice');
      if (site !== 'vice') {
        assert.equal(await detail.evaluate(el => el.open), false);
        await detail.locator('summary').click();
        await detail.locator('button').last().click();
        assert.match(await detail.getByRole('status').innerText(), /decision/);
      }
      await page.keyboard.press('Escape');
    }
    assert.deepEqual(errors, []);
    console.log('Rapid selection, cancellation, reopening, OS motion and advisory feedback passed');
  } finally { await browser.close(); }
})();
