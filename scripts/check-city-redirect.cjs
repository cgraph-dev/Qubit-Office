// Redirect a seeded demo visitor while they are away from the street gate.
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
    const source = p.locator('[data-place=trailers][data-outside]');
    await source.waitFor({ state: 'attached' });
    const name = await source.getAttribute('data-outside');
    const id = await p
      .locator('.town-follow')
      .evaluate((el, n) => [...el.options].find((o) => o.text === n)?.value, name);
    assert(id);
    const send = async (target) =>
      p.evaluate(
        ([id, target]) => {
          if (!window.qubitOffice.store.mock) throw Error('Mock required');
          const follow = document.querySelector('.town-follow');
          follow.value = id;
          const menu = document.querySelector('option[value="visit/base"]').closest('select');
          menu.value = 'visit/' + target;
          menu.dispatchEvent(new Event('change'));
        },
        [id, target],
      );
    await p.waitForTimeout(3300);
    await send('airport');
    await p.waitForTimeout(350);
    await send('base');
    await p.waitForTimeout(350);
    assert.equal(await source.getAttribute('data-outside'), name);
    await source.waitFor({ state: 'detached', timeout: 6000 });
    assert.equal(await p.locator('[data-place=trailers]').getAttribute('data-visitor'), null);
    await p.waitForFunction((n) => document.querySelector('[data-place=base]').dataset.outside === n, name, {
      timeout: 65000,
    });
    console.log('Redirected from the trailer yard via the gate to the last selected destination.');
    await p.waitForFunction(
      (id) => JSON.parse(document.querySelector('[data-place=base]').dataset.occupants || '[]').includes(id),
      id,
      { timeout: 40000 },
    );
    await send('trailers');
    await p.waitForFunction((n) => document.querySelector('[data-place=base]').dataset.outside === n, name, {
      timeout: 30000,
    });
    await p.waitForFunction(
      (n) => document.querySelector('[data-place=trailers]').dataset.outside === n,
      name,
      { timeout: 65000 },
    );
    assert.deepEqual(errors, []);
    console.log('Left the interior along its private drive and reached the original yard.');
  } finally {
    await b.close();
  }
})();
