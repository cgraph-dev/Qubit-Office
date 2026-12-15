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
      if (process.env.CITY_WIDTH && Number(process.env.CITY_WIDTH) !== width) continue;
      const p = await b.newPage({ viewport: { width, height } });
      p.setDefaultTimeout(20000);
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
      if (p.url().includes('mock=1') || process.argv[2]?.includes('mock=1'))
        await p.addLocatorHandler(
          p.locator('body:has(dialog.town.overview[open]):not(:has(dialog:modal)) .ui-toast__close').first(),
          async () =>
            p
              .locator('body:has(dialog.town.overview[open]):not(:has(dialog:modal)) .ui-toast__close')
              // A notification can expire between handler dispatch and this lookup.
              .evaluateAll(([button]) => button?.click()),
          { noWaitAfter: true },
        );
      await p.addLocatorHandler(p.locator('.ui-world-popup[open]'), async () => p.keyboard.press('Escape'));
      let d = p.locator('dialog.town:not(.subway)'),
        map = d.locator('.town-map'),
        sites = map.locator('button[data-place]');
      await map.waitFor();
      if (await p.locator('.ui-root.has-feed').count()) await p.locator('.ui-feed__title').click();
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
      assert.equal(await sites.count(), 49);
      const settings = async () => {
        if (!(await map.locator('.town-tools').isVisible())) await d.locator('.town-settings').click();
      };
      await settings();
      await map.locator('.town-tools button').nth(2).click();
      await p.keyboard.press('Escape');
      const directory = d.locator('.town-destinations');
      assert.equal(await directory.locator('option').count(), 50);
      await directory.selectOption('cave');
      await d.locator('canvas.town-native').waitFor();
      const bounds = await d.boundingBox();
      const bar = await p.locator('.ui-topbar').boundingBox();
      assert(bounds.y >= bar.y + bar.height - 1 && bounds.x >= 0);
      assert(bounds.width > width / 2 && bounds.height > height / 2);
      assert(bounds.x + bounds.width <= width + 1 && bounds.y + bounds.height <= height + 1);
      await p.keyboard.press('Escape');
      await map.waitFor();
      let registered = 0;
      for (let i = 0; i < 49; i++) {
        let place = sites.nth(i),
          name = await place.textContent(),
          box = await place.boundingBox();
        assert(box.y >= 0 && box.y + box.height <= height && box.x >= 0 && box.x + box.width <= width, name + JSON.stringify(box));
        if ((await place.getAttribute('data-place')) === 'tower') continue;
        await place.click();
        const id = await place.getAttribute('data-place');
        console.log(width, id);
        if (id === 'cabaret' || id === 'redstreet' || id === 'vice') {
          const notice = p.locator('.town-advisory[open]');
          await notice.waitFor();
          await p.keyboard.press('Escape');
          await notice.waitFor({ state: 'hidden' });
          assert(await map.isVisible());
          await place.click();
          await notice.locator('button').last().click();
        }
        const venueBox = await d.boundingBox();
        assert(venueBox.width > 0 && venueBox.height > 0 && venueBox.y > 0 && venueBox.y + venueBox.height <= height + 1, id);
        await d.locator('canvas.town-native').waitFor();
        assert(!(await map.isVisible()));
        const explore = d.locator('[data-explore]');
        if (await explore.isVisible()) await explore.click();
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
          const stage = d.locator('canvas[role=group][data-activity]:visible');
          await stage.waitFor();
          assert.equal(await stage.getAttribute('aria-label'), name);
          await stage.click();
          // The centre of a live scene can be an interactive visitor.
          const recruit = p.locator('dialog.town-recruit[open]');
          if (await recruit.isVisible()) {
            await p.keyboard.press('Escape');
            await recruit.waitFor({ state: 'detached' });
            assert(await stage.isVisible(), id);
          }
        }
        const scene = d.locator('.town-play canvas[data-activity]');
        await scene.waitFor();
        const count = Number(await scene.getAttribute('data-program'));
        assert(count > 0, id);
        registered += count;
        assert.equal(await d.locator('[data-cue], [data-challenge], .town-cues button').count(),0);
        const quiet = d.locator('aside input[type=checkbox]');
        await quiet.check();
        await quiet.uncheck();
        if (await d.locator('[data-desks]').isVisible()) {
          await d.locator('[data-offices]').click();
          const native = d.locator('canvas.town-native');
          await native.waitFor();
          assert.equal(await native.getAttribute('aria-label'), name);
          assert(Number(await native.getAttribute('data-rooms')) > 0);
          await d.locator('[data-desks]').click();
          await d.locator('.town-desk-ui').waitFor();
          await d.locator('.town-desk-ui > button').first().click();
          await d.locator('.town-work').waitFor();
          const title = await d.locator('.town-work strong').textContent();
          const [building, service] = title.split(' · ');
          assert.equal(building, name);
          if (service !== undefined) assert(service.trim().length > 0, id);
          const desk = d.locator('.town-desk-ui');
          assert(!(await desk.isVisible()));
          assert.equal(await d.locator('.town-room canvas').getAttribute('height'), '336', id);
          assert.equal(await d.locator('.town-room-tools .town-actions button').count(),0);
          if (id === 'hotel') {
            const room = d.locator('.town-room canvas');
            // Default street scale deliberately overflows a phone. Fit before aiming at the far chair.
            await d.locator('.town-room .room-zoom button').last().click();
            const r = await room.boundingBox();
            const k = Math.min(r.width / 384, r.height / 336);
            const clickAt = (x, y) =>
              p.mouse.click(r.x + r.width / 2 + (x - 192) * k, r.y + r.height / 2 + (y - 168) * k);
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
            assert.deepEqual(await d.locator('.town-work select').first().locator('option:not([value^="live:"])').evaluateAll(options=>options.map(o=>o.value)),
              ['basement','hotel:0','hotel:1','hotel:2','hotel:service:island','roof']);
        }
        if (i % 2) await d.locator('[data-city-back]').click();
        else await p.keyboard.press('Escape');
        await map.waitFor();
        assert(await place.evaluate((el) => document.activeElement === el), id);
      }
      assert.equal(registered, 140);
      console.log(width, registered);
      assert.deepEqual(png, []);
      if (width === 1440) {
        const transit = map.locator('select:has(option[value="switch"])'),
          weather = map.locator('select:has(option[value="snow"])');
        await settings();
        await weather.selectOption('rain');
        await transit.selectOption('7');
        await p.locator('dialog.subway[open]').waitFor({ state: 'hidden', timeout: 5500 });
        await map.locator('[data-place=cave]').click();
        await d.locator("[data-explore]").click();
        await d.locator('canvas[role=group][data-activity]:visible').waitFor();
        await p.keyboard.press('Escape');
        await settings();
        await weather.selectOption('snow');
        await settings();
        await transit.selectOption('switch');
        await map.locator('[data-place=hotel]').click();
        await d.locator('canvas.town-native').waitFor();
        await p.keyboard.press('Escape');
        await settings();
        await transit.selectOption('switch');
        assert.deepEqual(png, []);
      }
      await settings();
      await map.locator('.town-tools button').nth(1).click();
      await p.keyboard.press('Escape');
      await p.keyboard.press('Tab');
      for (const place of ['football', 'court', 'marina', 'cave', 'farm', 'tower']) {
        await map.locator('[data-place=' + place + ']').focus();
        assert.deepEqual(await map.evaluate((el) => [el.scrollLeft, el.scrollTop]), [0, 0]);
      }
      await settings();
      await map.locator('select:has(option[value="snow"])').selectOption('snow');
      await p.keyboard.press('Escape');
      const terrain = map.locator('.town-terrain');
      const camera = await terrain.boundingBox();
      await map.locator('[data-place=tower]').click();
      await d.waitFor({ state: 'detached' });
      if (await p.locator('.ui-world-popup[open]').count()) await p.keyboard.press('Escape');
      await p.locator('.ui-btn-town').click();
      await map.waitFor();
      await p.waitForFunction(() => document.querySelector('.town-terrain')?.style.transform);
      assert.deepEqual(await terrain.boundingBox(), camera);
      assert.equal(await map.locator('select:has(option[value="snow"])').inputValue(), 'snow');
      console.log(width, errors, writes);
      assert(!errors.length && !writes);
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
