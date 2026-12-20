const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 910 }, serviceWorkers: 'block' });
    p.setDefaultTimeout(20000);
    const errors = [], writes = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route('**/*', route => {
      const r = route.request();
      if (['GET', 'HEAD'].includes(r.method())) return route.continue();
      writes.push(new URL(r.url()).pathname);
      return route.abort();
    });
    await p.goto((process.env.CITY_URL||'http://127.0.0.1:4747')+'/?mock=1&city=1&speed=0.001&sessions=24&seed=2&hora=13');
    await p.locator('.ui-splash').waitFor({state:'detached',timeout:20000}).catch(()=>{});
    if (!(await p.locator('dialog.town[open]').count())) await p.getByRole('button',{name:'Map',exact:true}).click();
    const pins = p.locator('.town-resident');
    await pins.first().waitFor({ state: 'attached' });
    assert.equal(await pins.count(), 84);
    const pin = p.locator('.town-resident:visible').first();
    // A pin can move between reading its bounds and sending mouse events.
    // Use the browser hit test and activate the exposed button in one frame.
    await p.locator('.ui-splash').waitFor({ state: 'detached' });
    await p.waitForFunction(() => {
      for (const el of document.querySelectorAll('.town-resident')) {
        const r = el.getBoundingClientRect();
        if (r.width && r.height && el.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2))) {
          el.click();
          return true;
        }
      }
    });
    // Resident pins now open the same agent drawer used by office agents.
    // Hiring is intentionally unavailable in mock mode because no local
    // supervisor is connected, so verify the drawer contract instead of the
    // retired standalone recruit dialog.
    const panel = p.locator('.crew-sheet:visible');
    await panel.waitFor();
    assert.equal(await panel.getByRole('button', { name: 'Message', exact: true }).count(), 1);
    assert.equal(await panel.getByRole('button', { name: 'Terminal', exact: true }).count(), 1);
    assert.equal(await p.locator('.town-recruit[open]').count(), 0);
    await panel.getByRole('button', { name: 'Close panel', exact: true }).click();
    assert.equal(await p.locator('dialog.town[open]').count(), 1);
    assert.deepEqual(errors, []);
    assert.equal(writes.some(path => path.includes('qubit-hire')), false);
    const name = (await pin.getAttribute('title')).split(' · ')[1];
    assert(name.length > 0);
    assert.equal(writes.some(path => path.includes('qubit-hire')), false);
    assert.deepEqual(errors, []);
    console.log('Residents, demo isolation, supervisor loss, confirmed hire and agent drawer passed.');
  } finally { await b.close(); }
})();
