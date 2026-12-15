// Run against the seeded local mock only. Frame intervals are measurements, not thresholds.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 910 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('http://127.0.0.1:4747/?mock=1&city=demo&speed=0.001&sessions=60&seed=2&lang=en&hora=13');
    await page.waitForFunction(() => document.querySelector('.town-follow')?.options.length > 5);
    const follow = page.locator('.town-follow');
    const visit = page.locator('select:has(option[value="visit/tech"])');
    const ids = await follow.evaluate((el) =>
      Array.from(el.options)
        .slice(1, 5)
        .map((o) => [o.value, o.textContent]),
    );
    console.log('idle candidates', (await follow.locator('option').count()) - 1);
    await page.locator('.town-settings').click();
    for (const [id] of ids) {
      await follow.selectOption(id);
      await visit.selectOption('visit/tech');
    }
    await follow.selectOption('');
    await page.keyboard.press('Escape');
    await page.evaluate(() => {
      const el = document.querySelector('[data-place=tech]');
      el.focus({ preventScroll: true });
      window.events = [];
      new MutationObserver(() => {
        const v = el.dataset.outside;
        if (v) window.events.push([v, Math.round(performance.now() / 1000)]);
      }).observe(el, { attributes: true, attributeFilter: ['data-outside'] });
    });
    const map = page.locator('.town-map').first();
    const bounds = await map.boundingBox();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    const dir = process.env.CITY_FRAMES;
    const capture = async (scene) => {
      if (dir) await page.screenshot({path: dir + '/crowd-' + scene + '.png'});
    };
    if (dir) {
      await map.locator('.town-tools button').filter({hasText:/^Street level$/i}).first().evaluate(el=>el.click());
      await page.waitForTimeout(600);
      await capture('route');
    }
    const wheelEvents = process.env.CITY_LONG_TRACE === '1' ? 160 : 80;
    await page.evaluate((limit) => {
      let last = performance.now();
      window.intervals = [];
      function frame(ts) {
        window.intervals.push(ts - last);
        last = ts;
        if (window.intervals.length < limit) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }, wheelEvents * 30);
    for (let i = 0; i < wheelEvents; i++) {
      await page.mouse.wheel(0, i % 8 < 4 ? 90 : -90);
      await page.waitForTimeout(170);
    }
    console.log(
      'intervals',
      await page.evaluate(() => {
        let a = window.intervals.sort((a, b) => a - b);
        return [a.length, a[Math.floor(0.5 * a.length)], a[Math.floor(0.95 * a.length)], a.at(-1)];
      }),
    );
    const entrance = map.locator('[data-place=tech]');
    if (dir) {
      await page.keyboard.press('Tab');
      await entrance.focus();
      await page.waitForTimeout(400);
      await capture('entrance');
    }
    // Two colleagues share the same interior for part of their visits.
    // Recall just the first one while the other stays in the room.
    const result = await page.waitForFunction(
      (ids) => {
        const site = document.querySelector('[data-place=tech]');
        const occupants = JSON.parse(site.dataset.occupants || '[]');
        if (occupants.length !== 2 || !occupants.every((id) => ids.includes(id))) return;
        return { occupants, badge: site.dataset.visitor };
      },
      ids.map(([id]) => id),
      { timeout: 125000 },
    );
    const {
      occupants: [first, second],
      badge,
    } = await result.jsonValue();
    const labels = new Map(ids);
    assert.equal(badge, labels.get(first) + ' +1');
    // The desktop recall portrait must fit the city header. The camera
    // must keep the same world point at the center of the available map.
    const camera = () => map.evaluate(el => {
      const area = el.getBoundingClientRect();
      const world = el.querySelector('.town-terrain').getBoundingClientRect();
      return {
        top: area.top,
        viewportHeight: area.height,
        x: area.left + area.width / 2 - world.left,
        y: area.top + area.height / 2 - world.top,
        width: world.width,
        height: world.height,
      };
    });
    const before = dir && await camera();
    await page.locator('.town-destinations').selectOption('tech');
    const office = page.locator('canvas.town-native');
    await office.waitFor();
    assert.equal(await office.getAttribute('data-present'), '2');
    await capture('occupied');
    await page.evaluate((id) => {
      const store = window.qubitOffice.store;
      if (!store.mock) throw Error('Expected demo mode');
      const snap = store.snapshot;
      store.applySnapshot({
        ...snap,
        rev: snap.rev + 1,
        agents: snap.agents.map((a) => (a.id === id ? { ...a, status: 'working' } : a)),
      });
    }, first);
    await page.waitForFunction(
      ([first, second, name]) => {
        const site = document.querySelector('[data-place=tech]');
        const roster = Array.from(document.querySelector('.town-follow').options, (o) => o.value);
        return (
          !roster.includes(first) &&
          roster.includes(second) &&
          site.dataset.occupants === JSON.stringify([second]) &&
          site.dataset.visitor === name
        );
      },
      [first, second, labels.get(second)],
      { timeout: 3500 },
    );
    assert.equal(await office.getAttribute('data-present'), '1');
    await page.locator('[data-city-back]').click();
    if (dir) {
      await page.waitForTimeout(350);
      await capture('exit');
      const after = await camera();
      console.log('Camera before and after', before, after);
      for (const key of Object.keys(before)) assert(Math.abs(before[key]-after[key]) < 2, key);
    }
    console.log('Shared visit kept the other occupant after recall.');
    const names = ids.map(([, name]) => name);
    assert.equal(new Set(names).size, 4);
    await page.waitForFunction(
      (names) => names.every((name) => window.events.some(([v]) => v === name)),
      names,
      { timeout: 145000 },
    );
    const events = await page.evaluate(() => window.events);
    console.log(
      'visitor count, arrival seconds',
      new Set(events.map(([v]) => v)).size,
      events.map(([, sec]) => sec),
      errors,
    );
    assert.ok(new Set(events.map(([v]) => v)).size >= 4);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
