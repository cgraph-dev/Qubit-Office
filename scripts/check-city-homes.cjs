// Confirm each residential sprite is clickable in the actual overview, then
// exercise an address and Back in each district without opening live sessions.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1680, height: 940 }, serviceWorkers: 'block' });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto('http://127.0.0.1:4747/?mock=1&city=1&speed=0.001&sessions=24&seed=2&hora=13');
    const d = p.locator('dialog.town:not(.subway)');
    const houses = d.locator('[data-home]');
    await houses.first().waitFor();
    const hidden = await houses.evaluateAll((els) =>
      els.flatMap((el, i) => {
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return hit?.closest('[data-home]') === el ? [] : [i];
      }),
    );
    assert.deepEqual(hidden, []);
    for (const [name, count] of [['homes', 7], ['suburb', 8]]) {
      const targets = d.locator('[data-home=' + name + ']');
      assert.equal(await targets.count(), count);
      const title = await targets.last().getAttribute('aria-label');
      await targets.last().click();
      const back = d.locator('[data-city-back]').first();
      await back.waitFor();
      assert(title && (await d.innerText()).includes(title));
      await back.click();
      await targets.last().waitFor();
      console.log(name, count, 'clear addresses, entered and returned');
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
