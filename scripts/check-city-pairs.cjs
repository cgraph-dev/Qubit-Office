// Exercise the real map scheduler and its venue markers, only with local demo agents.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', (r) =>
      ['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.abort(),
    );
    // Seed independent street positions before dispatch. Ordinary HQ departures
    // are serialized at the lift and do not produce a simultaneous crowd.
    await page.addInitScript(() => localStorage.setItem('city.reduce', '1'));
    await page.goto('http://127.0.0.1:4747/?mock=1&city=1&speed=0.001&sessions=60&seed=2&hora=13');
    await page.waitForFunction(() => document.querySelector('.town-follow')?.options.length > 13);
    await page.locator('.town-settings').click();
    await page.locator('.town-motion input').uncheck();
    await page.keyboard.press('Escape');
    const orders = await page.evaluate(() => {
      if (!window.qubitOffice.store.mock) throw Error('Expected demo mode');
      const follow = document.querySelector('.town-follow');
      const transit = document.querySelector('option[value="visit/garden"]').closest('select');
      const orders = {};
      window.arrivals = [];
      const assigned = new Map();
      const names = new Set();
      for (const site of ['garden', 'farm', 'park']) {
        const marker = document.querySelector('[data-place=' + site + ']');
        const group = [];
        for (const o of Array.from(follow.options)) {
          if (!o.value || names.has(o.text)) continue;
          names.add(o.text);
          group.push(o.text);
          assigned.set(o.text, o.value);
          follow.value = o.value;
          transit.value = 'visit/' + site;
          transit.dispatchEvent(new Event('change'));
          if (group.length === 4) break;
        }
        orders[site] = group;
        new MutationObserver(() => {
          const { outside, companion } = marker.dataset;
          if (outside)
            window.arrivals.push({ site, outside, companion, t: Math.round(performance.now() / 1000) });
          // Interrupt one real demo pair while the other groups are still walking.
          if (site !== 'park' || window.recalled || !group.includes(outside) || !group.includes(companion))
            return;
          const store = window.qubitOffice.store;
          if (!store.mock) throw Error('Expected demo mode');
          window.recalled = true;
          const snap = store.snapshot;
          const id = assigned.get(outside);
          store.applySnapshot({
            ...snap,
            rev: snap.rev + 1,
            agents: snap.agents.map((a) => (a.id === id ? { ...a, status: 'working' } : a)),
          });
          setTimeout(() => {
            const roster = Array.from(follow.options, (o) => o.value);
            window.continued =
              !roster.includes(id) &&
              roster.includes(assigned.get(companion)) &&
              marker.dataset.outside === companion &&
              !marker.dataset.companion;
          }, 1800);
        }).observe(marker, { attributes: true, attributeFilter: ['data-outside', 'data-companion'] });
      }
      follow.value = '';
      return orders;
    });
    for (const names of Object.values(orders)) assert.equal(names.length, 4);
    if (process.env.CITY_SHOTS) {
      await page.locator('.town-settings').click();
      await page.locator('.town-tools button').nth(3).click();
      await page.keyboard.press('Escape');
      await page.keyboard.press('Tab');
      await page.locator('[data-place=garden]').focus();
      await page.waitForFunction(
        () => window.arrivals.some((e) => e.site === 'garden' && e.companion),
        null,
        { timeout: 245000 },
      );
      for (const [phase, delay] of [
        ['paths', 2400],
        ['bench', 5300],
      ]) {
        await page.waitForTimeout(delay);
        await page.locator('.town-map').screenshot({ path: process.env.CITY_SHOTS + '/' + phase + '.png' });
      }
    }
    try {
      await page.waitForFunction(
        (orders) =>
          Object.entries(orders).every(([site, names]) =>
            names.every((name) =>
              window.arrivals.some((e) => e.site === site && [e.outside, e.companion].includes(name)),
            ),
          ),
        orders,
        { timeout: 480000 },
      );
    } finally {
      const events = await page.evaluate(() => window.arrivals);
      for (const [site, names] of Object.entries(orders)) {
        const turns = events.filter((e) => e.site === site);
        console.log(
          site,
          turns.map((e) => [e.t, names.indexOf(e.outside), names.indexOf(e.companion)]),
        );
      }
    }
    const events = await page.evaluate(() => window.arrivals);
    for (const site of Object.keys(orders)) {
      const team = events.filter((e) => e.site === site && orders[site].includes(e.outside) && orders[site].includes(e.companion));
      assert(team.length > 0, site + ' needs a pair');
      for (const event of team) assert.notEqual(event.outside, event.companion);
    }
    await page.waitForFunction(() => window.continued !== undefined, null, { timeout: 10000 });
    assert.equal(await page.evaluate(() => window.continued), true);
    console.log('The park companion continued alone after the other visitor returned to work.');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
