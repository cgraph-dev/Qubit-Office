const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const width of [1440, 390]) {
      const p = await b.newPage({ viewport: { width, height: 860 }, hasTouch: width < 500 });
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      p.setDefaultTimeout(5000);
      await p.goto('http://127.0.0.1:4747/?mock=1&city=1&speed=0.001&hora=13');
      const d = p.locator('dialog.town:not(.subway)');
      const menu = d.locator('.town-destinations');
      await menu.waitFor({ timeout: 20000 });
      for (const place of ['hotel', 'hall', 'bank']) {
        const map = d.locator('.town-map');
        await map.dispatchEvent('wheel', {deltaY: -120, clientX: width / 2, clientY: 400});
        await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const camera = () => map.locator('[data-place="hotel"]').boundingBox();
        const before = await camera();
        await menu.selectOption(place);
        await d.locator('[data-venue-guide], [data-island-object=guide]').first().click();
        if (place === 'hotel') {
          await d.locator('[data-desks]').click();
          await d.locator('.town-desk-ui > button').first().click();
        } else await d.locator('[data-floors]').click();
        const lift = d.locator('.town-lift');
        const select = lift.locator('select');
        const controls = lift.locator('button');
        const room = d.locator('.town-work canvas');
        await lift.waitFor();
        const original = await select.inputValue();
        assert(await lift.evaluate(n => n.scrollWidth <= n.clientWidth));
        await select.selectOption(place + ':0');
        await controls.last().click();
        assert.equal(await select.inputValue(), place + ':1');
        await select.selectOption('roof');
        assert(await controls.last().isDisabled());
        assert(await d.locator('.town-room-tools').isHidden());
        async function walkDeck() {
          assert.equal(await room.getAttribute('data-walkway'),'deck');
          const start = await room.getAttribute('data-feet');
          await room.focus();
          await p.keyboard.press('a');
          assert.notEqual(await room.getAttribute('data-feet'),start);
        }
        await walkDeck();
        const roofFeet = await room.getAttribute('data-feet');
        const name = await room.getAttribute('data-visitor-name');
        assert(name);
        const roof = await room.evaluate(c => c.toDataURL());
        await select.selectOption('basement');
        assert(await controls.nth(1).isDisabled());
        await walkDeck();
        assert.notEqual(await room.evaluate(c => c.toDataURL()), roof);
        await p.keyboard.press('Escape');
        assert.equal(await select.inputValue(), 'roof');
        assert.equal(await room.getAttribute('data-feet'), roofFeet);
        assert.equal(await room.getAttribute('data-visitor-name'), name);
        await controls.first().click();
        assert.equal(await select.inputValue(), place + ':1');
        assert(await select.evaluate(n => n === document.activeElement));
        await p.keyboard.press('Escape');
        assert.equal(await select.inputValue(), place + ':0');
        if (original !== place + ':0') await p.keyboard.press('Escape');
        await p.keyboard.press('Escape');
        await menu.waitFor();
        assert.equal(await p.evaluate(() => document.activeElement.dataset.place), place);
        assert(before && before.width > 0);
        assert.deepEqual(await camera(), before);
        assert.deepEqual(errors, []);
        console.log(width, place, 'stairs, lift, roof, basement, back and street focus');
      }
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
