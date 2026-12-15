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
    await p.goto('http://127.0.0.1:4747/?mock=1&city=1&speed=0.001&sessions=24&seed=2&hora=13');
    const pins = p.locator('.town-resident');
    await pins.first().waitFor({ state: 'attached' });
    assert.equal(await pins.count(), 84);
    const pin = p.locator('.town-resident:visible').first();
    // A pin can move between reading its bounds and sending mouse events.
    // Use the browser hit test and activate the exposed button in one frame.
    await p.locator('.ui-splash').waitFor({ state: 'detached' });
    await p.waitForFunction(() => {
      for (const el of document.querySelectorAll('.town-resident:not([hidden])')) {
        const r = el.getBoundingClientRect();
        if (r.width && r.height && el.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2))) {
          el.click();
          return true;
        }
      }
    });
    const panel = p.locator('.town-recruit[open]');
    await panel.waitFor();
    assert.equal(await panel.locator('select').isVisible(), false);
    await p.keyboard.press('Escape');
    await panel.waitFor({ state: 'detached' });
    assert.equal(await p.locator('dialog.town[open]').count(), 1);
    assert.deepEqual(errors, []);
    assert.equal(writes.some(path => path.includes('qubit-hire')), false);
    const hires = [];
    await p.route('**/api/agents/**', route => {
      const r = route.request();
      if (!r.url().endsWith('/qubit-hire')) return route.abort();
      hires.push([decodeURIComponent(new URL(r.url()).pathname), r.postDataJSON()]);
      return route.fulfill({ status: 201, json: { ok: true, id: 42 } });
    });
    // Synthetic roster only. No requests can reach an actual hiring endpoint.
    const roster = (online, name) => p.evaluate(({ online, name }) => {
      const store = window.qubitOffice.store;
      clearInterval(store.mockTimer);
      store.mock = false;
      store.connection = 'open';
      const s = store.snapshot;
      const agents = s.agents.filter(a => !a.id.startsWith('qubit:test:'));
      const seat = { ...agents[0], id: 'qubit:test:41', sessionId: '41', provider: 'qubit',
        account: 'Qubit · test', name: 'Test manager', kind: 'main', status: 'idle', qubitSession: undefined };
      if (online) agents.push(seat);
      if (name) agents.push({ ...seat, id: 'qubit:test:42', sessionId: '42', cityResident: name, name });
      store.applySnapshot({ ...s, rev: s.rev + 1, agents });
    }, { online, name });
    await roster(true);
    const name = (await pin.getAttribute('title')).split(' · ')[1];
    await pin.evaluate(el => el.click());
    const select = panel.locator('select');
    await select.selectOption({ label: 'Test manager · Qubit · test' });
    await roster(false);
    assert.equal(await select.locator('option', { hasText: 'Test manager' }).count(), 0);
    await roster(true);
    assert.equal(await select.inputValue(), '');
    assert.equal(hires.length, 0);
    await select.selectOption({ label: 'Test manager · Qubit · test' });
    await panel.locator('.ui-btn--primary').click();
    await panel.locator('[role=status]').filter({ hasText: /hired|contratado/i }).waitFor();
    assert.deepEqual(hires, [['/api/agents/qubit:test:41/qubit-hire', { resident: name, confirmed: true }]]);
    await roster(true, name);
    await p.locator('.ui-hero__name:visible', { hasText: name }).first().waitFor();
    assert.equal(await p.locator('dialog.town[open]').count(), 0);
    assert.deepEqual(errors, []);
    console.log('Residents, demo isolation, supervisor loss, confirmed hire and agent drawer passed.');
  } finally { await b.close(); }
})();
