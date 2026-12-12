// Run against a local Office server. Set CHROMIUM_PATH to use a system browser.
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const assert = require('node:assert/strict');
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
      [844, 390],
    ]) {
      const p = await b.newPage({ viewport: { width, height } });
      p.setDefaultTimeout(2800);
      const errors = [];
      p.on('pageerror', (e) => {
        errors.push(e.message);
        console.log(e.message);
      });
      const png = [];
      await p.route('**/assets/city/*.png', (r) => {
        png.push(r.request().url());
        return r.abort();
      });
      let writes = 0;
      p.on('request', (r) => {
        if (r.method() === 'POST') writes++;
      });
      await p.goto(process.argv[2] || 'http://127.0.0.1:4747/?mock=1&city=1', {
        waitUntil: 'domcontentloaded',
      });
      await p.addLocatorHandler(p.locator('.ui-world-popup[open]'), async () => p.keyboard.press('Escape'));
      const full = async (scene) =>
        assert.deepEqual(await scene.boundingBox(), { x: 0, y: 0, width, height });
      let d = p.locator('dialog.town:not(.subway)'),
        map = d.locator('.town-map'),
        sites = map.locator('button[data-place]');
      await map.waitFor();
      await p.locator('.ui-topbar').waitFor();
      const sidebar = p.locator('.ui-btn-sidebar');
      const opened = await sidebar.getAttribute('aria-pressed');
      await sidebar.click();
      await p.waitForFunction(
        (old) => document.querySelector('.ui-btn-sidebar')?.getAttribute('aria-pressed') !== old,
        opened,
      );
      assert.notEqual(await sidebar.getAttribute('aria-pressed'), opened);
      await sidebar.click();
      await p.waitForTimeout(420);
      console.log(width, await map.boundingBox());
      assert.equal(await sites.count(), 41);
      for (let i = 0; i < 41; i++) {
        let place = sites.nth(i),
          name = await place.textContent(),
          box = await place.boundingBox();
        assert(box.y >= 0 && box.y + box.height <= height && box.x >= 0 && box.x + box.width <= width);
        if ((await place.getAttribute('data-place')) === 'tower') continue;
        await place.click();
        const id = await place.getAttribute('data-place');
        if (id === 'station') {
          await p.locator('dialog.subway[open]').waitFor();
          await full(p.locator('dialog.subway[open]'));
          await p.keyboard.press('Escape');
          await p.locator('dialog.subway[open]').waitFor({ state: 'hidden' });
          continue;
        }
        await full(d);
        assert(!(await map.isVisible()));
        if (
          [
            'beach',
            'pool',
            'marina',
            'park',
            'garden',
            'farm',
            'court',
            'football',
            'square',
            'zoo',
            'forest',
            'cave',
            'cemetery',
            'dungeon',
          ].includes(id)
        ) {
          const stage = d.locator('canvas:visible');
          await stage.waitFor();
          assert.equal(await stage.getAttribute('aria-label'), name);
          await stage.click();
        } else {
          await d.locator('.town-work').waitFor();
          assert.equal(await d.locator('.town-work strong').textContent(), name);
          const desk = d.locator('.town-desk-ui');
          assert(!(await desk.isVisible()));
          if (id === 'hotel') {
            const room = d.locator('.town-room canvas');
            const r = await room.boundingBox();
            const k = Math.min(r.width / 384, r.height / 336);
            const clickAt = (x, y) =>
              p.mouse.click(r.x + r.width / 2 + (x - 192) * k, r.y + r.height / 2 + (y - 168) * k);
            await clickAt(40, 280);
            await d
              .locator('.town-room-tools .town-actions button')
              .last()
              .filter({ visible: true })
              .waitFor();
            assert.equal(
              await d.locator('.town-room-tools .town-actions button').last().getAttribute('aria-pressed'),
              'true',
            );
            await clickAt(187, 84);
            await desk.waitFor();
            assert(!(await room.isVisible()));
            await p.keyboard.press('Escape');
            await room.waitFor();
            await d.locator('.town-room-tools > button').click();
            await desk.locator(':scope > button').first().click();
            await room.waitFor();
          }
          if (id === 'hotel')
            assert.equal(await d.locator('.town-work select').first().locator('option').count(), 3);
        }
        if (i % 2) await d.locator('[data-city-back]').click();
        else await p.keyboard.press('Escape');
        await map.waitFor();
        assert(await place.evaluate((el) => document.activeElement === el));
      }
      assert.deepEqual(png, []);
      if (width === 1440) {
        const transit = map.locator('select').first(),
          weather = map.locator('select').last();
        await weather.selectOption('rain');
        await transit.selectOption('7');
        await p.locator('dialog.subway[open]').waitFor({ state: 'hidden', timeout: 5500 });
        await map.locator('[data-place=cave]').click();
        await d.locator('canvas:visible').waitFor();
        await p.keyboard.press('Escape');
        await weather.selectOption('snow');
        await transit.selectOption('switch');
        await map.locator('[data-place=hotel]').click();
        await d.locator('.town-work').waitFor();
        await p.keyboard.press('Escape');
        await transit.selectOption('switch');
        assert.deepEqual(png, []);
      }
      await map.locator('.town-tools button').nth(1).click();
      await map.locator('select').last().selectOption('snow');
      const terrain = map.locator('.town-terrain');
      const camera = await terrain.boundingBox();
      await map.locator('[data-place=tower]').click();
      await d.waitFor({ state: 'detached' });
      if (await p.locator('.ui-world-popup[open]').count()) await p.keyboard.press('Escape');
      await p.locator('.ui-btn-town').click();
      await map.waitFor();
      await p.waitForFunction(() => document.querySelector('.town-terrain')?.style.transform);
      assert.deepEqual(await terrain.boundingBox(), camera);
      assert.equal(await map.locator('select').last().inputValue(), 'snow');
      console.log(width, errors, writes);
      assert(!errors.length && !writes);
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
