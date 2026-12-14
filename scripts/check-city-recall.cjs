// The default run is isolated in the local demo. The opt-in live run is a
// passive observer. It never submits a task or publishes a snapshot.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const live = process.env.CITY_LIVE === '1';
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 910 }, serviceWorkers: 'block' });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.route('**/*', (r) => (['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.abort()));
    await p.goto(
      'http://127.0.0.1:4747/' +
        (live ? '?city=1' : '?mock=1&city=demo&speed=0.001&sessions=24&seed=2&hora=13'),
    );
    await p.locator('.town-follow').waitFor({ state: 'attached' });
    if (live) {
      const summary = await p.evaluate(async () => {
        const active = new Map();
        const seen = new Set();
        let recalls = 0,
          stale = 0;
        const store = window.qubitOffice.store;
        if (store.mock || store.replaying) throw new Error('Expected live source');
        const end = performance.now() + 145000;
        while (performance.now() < end) {
          const roster = new Map(store.snapshot.agents.map((a) => [a.id, a]));
          const street = new Set([...document.querySelector('.town-follow').options].map((o) => o.value));
          const here = new Set(
            [...document.querySelectorAll('[data-place][data-visitor]')].map((e) => e.dataset.visitor),
          );
          for (const [id, name] of active) {
            if (roster.get(id)?.status === 'working') {
              await new Promise((resolve) => setTimeout(resolve, 500));
              const options = [...document.querySelector('.town-follow').options];
              const inside = [...document.querySelectorAll('[data-place][data-visitor]')];
              if (options.some((o) => o.value === id) || inside.some((e) => e.dataset.visitor === name))
                stale++;
              else recalls++;
              active.delete(id);
            } else if (!here.has(name) || !street.has(id)) active.delete(id);
          }
          for (const a of roster.values()) {
            if (a.status !== 'idle' || !street.has(a.id) || !here.has(a.name)) continue;
            if (store.snapshot.agents.filter((other) => other.name === a.name).length !== 1) continue;
            active.set(a.id, a.name);
            seen.add(a.id);
          }
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        return { uniqueVisitors: seen.size, recalls, stale };
      });
      console.log('Live observation', summary);
      assert.equal(summary.stale, 0);
      if (!summary.recalls) console.log('Inconclusive. No visiting agent began work during this window.');
    } else {
      const site = p.locator('[data-place=trailers][data-visitor]');
      await site.waitFor({ state: 'attached', timeout: 65000 });
      const name = await site.getAttribute('data-visitor');
      const id = await p
        .locator('.town-follow')
        .evaluate((sel, name) => Array.from(sel.options).find((o) => o.text === name)?.value, name);
      assert(id);
      await p.locator('.town-destinations').selectOption('trailers');
      await p.locator('[data-offices]').click();
      const scene = p.locator('.town-native');
      await p.locator('.town-native[data-present="1"]').waitFor();
      assert.equal(await scene.getAttribute('data-rooms'), '2');
      await p.evaluate((id) => {
        const store = window.qubitOffice.store;
        if (!store.mock || location.search.indexOf('mock=1') < 0) throw new Error('Expected mock');
        const snap = store.snapshot;
        store.applySnapshot({
          ...snap,
          rev: snap.rev + 1,
          agents: snap.agents.map((a) => (a.id === id ? { ...a, status: 'working' } : a)),
        });
      }, id);
      await p.waitForFunction(
        (id) => !Array.from(document.querySelector('.town-follow').options).some((o) => o.value === id),
        id,
        { timeout: 3500 },
      );
      await p.locator('.town-native[data-present="0"][data-rooms="1"]').waitFor({ timeout: 3500 });
      assert.equal(await site.count(), 0);
      assert(
        await p.evaluate(
          (id) => window.qubitOffice.store.snapshot.agents.some((a) => a.id === id && a.status === 'working'),
          id,
        ),
      );
      console.log('Demo work interruption released the visitor, city roster, and temporary project room.');
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
