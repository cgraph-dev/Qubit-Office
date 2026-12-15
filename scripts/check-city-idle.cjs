// No control input. The first idle arrivals should change scenes while the map stays open.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1240, height: 800 }, serviceWorkers: 'block' });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.route('**/*', (r) => (['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.abort()));
    await p.goto('http://127.0.0.1:4747/?mock=1&city=demo&speed=0.001&sessions=24&seed=2&hora=13');
    const scenes = await p.evaluate(async () => {
      const observed = {};
      const end = performance.now() + 55000;
      while (performance.now() < end) {
        for (const b of document.querySelectorAll('[data-place][data-scene]')) {
          const ids = JSON.parse(b.dataset.participants || '[]');
          if (!ids.length || new Set(ids).size !== ids.length) throw Error('Invalid participants at ' + b.dataset.place);
          const key = b.dataset.place + '/' + ids.sort().join(',');
          const list = (observed[key] ??= []);
          if (!list.includes(b.dataset.scene)) list.push(b.dataset.scene);
        }
        if (Object.values(observed).some((list) => list.length >= 2)) break;
        await new Promise((resolve) => setTimeout(resolve, 120));
      }
      return observed;
    });
    console.log(Object.entries(scenes).map(([k, v]) => [k.split('/')[0], v]));
    assert(Object.values(scenes).some((list) => list.length >= 2));
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
