// Run against the local demo. Set CITY_SHEET to save four interiors, the working quay and outdoor districts.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { writeFileSync } = require('node:fs');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 910 }, serviceWorkers: 'block' });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const hour = process.env.CITY_NIGHT === '1' ? 23 : 13;
    await p.goto(`http://127.0.0.1:4747/?mock=1&city=1&lang=en&hora=${hour}&speed=0.001`);
    const town = p.locator('dialog.town:not(.subway)');
    const menu = town.locator('.town-destinations');
    const views = new Set();
    const prefix = process.env.CITY_SHEET;
    for (const id of ['school', 'suburb', 'island', 'port']) {
      await menu.selectOption(id);
      const explore = town.locator('[data-explore]');
      if (await explore.isVisible()) await explore.click();
      const stage = town.locator('.town-play canvas[data-activity]');
      await stage.waitFor();
      const sample = () =>
        stage.evaluate((canvas) => {
          const c = canvas.getContext('2d');
          return Array.from(c.getImageData(24, 10, 40, 28).data).join(',');
        });
      const first = await sample();
      views.add(first);
      await p.waitForTimeout(700);
      assert.notEqual((await sample()) === first, true, id + ' window should move');
      if (prefix) {
        const png = await stage.evaluate((el) => el.toDataURL().split(',')[1]);
        writeFileSync(prefix + '-' + id + '.png', Buffer.from(png, 'base64'));
      }
      await town.locator('[data-city-back]').click();
    }
    assert.equal(views.size, 4);
    const map = town.locator('.town-map');
    const feed = p.locator('.ui-feed [aria-expanded]').first();
    if (await feed.getAttribute('aria-expanded') === 'true') await p.locator('.ui-feed__title').click();
    const sites = prefix
      ? await map.locator('[data-place]').evaluateAll(nodes => nodes.map(n => n.dataset.place))
      : ['tower'];
    // Keep the enclosure fit check on the zoo camera, regardless of tab order.
    for (const id of [...sites.filter(site => site !== 'zoo'), 'zoo']) {
      await p.keyboard.press('Tab');
      // Jump before the queued wheel frame can crop the new district.
      await map.evaluate((el, target) => {
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        const { x, y, width, height } = el.getBoundingClientRect();
        for (let i = 0; i < 16; i++)
          el.dispatchEvent(
            new WheelEvent('wheel', { clientX: x + width / 2, clientY: y + height / 2, deltaY: -10 }),
          );
        el.querySelector('[data-place=' + target + ']').focus({ preventScroll: true });
      }, id);
      await p.waitForTimeout(600);
      if (id === 'tower') {
        const tower = map.locator('[data-place=tower]');
        const lot = await tower.boundingBox();
        const label = await tower.locator('span').boundingBox();
        const bounds = await map.boundingBox();
        assert.ok(label.y >= bounds.y && label.y + label.height < lot.y - lot.height * 0.2,
          'HQ caption should clear the antenna and stay inside the map');
      }
      if (prefix) await map.screenshot({ path: prefix + '-' + ({ port: 'quay', island: 'villa', school: 'school-street', suburb: 'suburb-street' }[id] ?? id) + '.png' });
    }
    const bounds = await map.boundingBox();
    for (const target of ['[data-place=zoo]', '[data-zoo-west]']) {
      const area = await map.locator(target).boundingBox();
      assert.ok(area.width > 100, target + ' should zoom beyond overview');
      assert.ok(
        area.x >= bounds.x && area.y >= bounds.y &&
          area.x + area.width <= bounds.x + bounds.width && area.y + area.height <= bounds.y + bounds.height,
        target + ' should fit on screen when focusing the main gate',
      );
    }
    assert.deepEqual(errors, []);
    console.log('Four distinct animated district views and both zoo enclosures in frame');
  } finally {
    await b.close();
  }
})();
