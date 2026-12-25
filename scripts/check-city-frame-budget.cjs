// Run twice against the same local build target, before and after a change.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 910 }, serviceWorkers: 'block' });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const session = await p.context().newCDPSession(p);
    await session.send('Performance.enable');
    const metrics = async () =>
      Object.fromEntries(
        (await session.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
      );
    const hour = process.env.CITY_NIGHT === '1' ? 23 : 13;
    if (hour === 23) await p.clock.setFixedTime(new Date('2026-12-21T' + hour + ':00:00+02:00'));
    await p.goto('http://127.0.0.1:4747/?mock=1&city=demo&lang=en&speed=0.001&sessions=60&seed=2&hora=' + hour);
    const d = p.locator('dialog.town:not(.subway)');
    const map = d.locator('.town-map');
    await map.waitFor();
    await p.waitForTimeout(1200);
    async function heap() {
      await session.send('HeapProfiler.collectGarbage');
      return Math.round((await metrics()).JSHeapUsedSize / 104857.6) / 10;
    }
    const before = await heap();
    const rounds = Number(process.env.CITY_FRAME_ROUNDS ?? 3);
    assert.ok(Number.isSafeInteger(rounds) && rounds >= 1);
    const samples = [];
    for (let i = 0; i < rounds; i++) {
      const box = await map.boundingBox();
      await p.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.55);
      await p.evaluate(() => {
        window.framesMs = [];
        let prev;
        const f = (t) => {
          if (prev) window.framesMs.push(t - prev);
          prev = t;
          window.anim = requestAnimationFrame(f);
        };
        window.anim = requestAnimationFrame(f);
      });
      for (let j = 0; j < 20; j++) {
        await p.mouse.wheel(0, j < 10 ? -100 : 100);
        if (j === 9) {
          await p.mouse.down();
          await p.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.4, { steps: 10 });
          await p.mouse.up();
        }
        await p.waitForTimeout(70);
      }
      const mapStats = await p.evaluate(() => {
        cancelAnimationFrame(window.anim);
        const a = window.framesMs.sort((a, b) => a - b);
        if (!a.length) throw new Error("No frames captured");
        return [a.length, ...[0.5, 0.95, 1].map((q) => Math.round(a[Math.floor((a.length - 1) * q)] * 10) / 10)];
      });
      console.log('map frames/median/p95/max', mapStats);
      samples.push(mapStats[2]);
    }
    for (let i = 0; i < 3; i++)
      for (const id of ['zoo', 'hotel', 'park', 'cafe']) {
        await d.locator('button[data-place='+id+']').press('Enter');
        await map.waitFor({ state: 'hidden' });
        await d.locator('[data-city-back]').click();
        await map.waitFor();
      }
    await d.locator('button[data-place=zoo]').press('Enter');
    // Activity canvases are kept mounted while the selected venue changes.
    // Attachment is the stable contract for the frame-budget probe.
    const roomCanvas = d.locator('canvas.town-native').first();
    await roomCanvas.waitFor({ state: 'visible' });
    await p.evaluate(() => {
      window.framesMs = [];
      let prev;
      const f = (t) => { if (prev) window.framesMs.push(t - prev); prev = t; window.anim = requestAnimationFrame(f); };
      window.anim = requestAnimationFrame(f);
    });
    // Warm the selected venue long enough to exclude first-use sprite and
    // material compilation from the steady-state frame sample.
    await p.waitForTimeout(2500);
    const interiorStats = await p.evaluate(() => {
      cancelAnimationFrame(window.anim);
      const a = window.framesMs.sort((a,b) => a-b);
      return [a.length, ...[0.5,0.95,1].map(q => Math.round(a[Math.floor((a.length-1)*q)]*10)/10)];
    });
    console.log('interior frames/median/p95/max', interiorStats);
    assert.ok(interiorStats[2] <= 50.5, `interior frame budget exceeded: ${interiorStats[2]}ms`);
    await d.locator('.town-play canvas[data-activity]').first().waitFor({ state: 'attached' });
    const after = await heap();
    // Headless Chromium keeps every tab foreground. Emulate the visibility
    // notification without freezing the JS scheduler, to expose lingering timers.
    await p.evaluate(() => {
      const stage = document.querySelector('.town-play canvas[data-activity]');
      const context = stage.getContext('2d');
      window.stagePaints = 0;
      for (const method of ['drawImage', 'clearRect', 'fillRect']) {
        const original = context[method];
        context[method] = function (...args) {
          window.stagePaints++;
          return original.apply(this, args);
        };
      }
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await p.waitForTimeout(500);
    await p.evaluate(() => (window.stagePaints = 0));
    const start = await metrics();
    await p.waitForTimeout(3000);
    const end = await metrics();
    assert.equal(await p.evaluate(() => window.stagePaints), 0, 'hidden stage kept painting');
    await p.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await p.waitForFunction(() => window.stagePaints > 0, null, { timeout: 5000 });
    await d.locator('[data-city-back]').click();
    await map.waitFor();
    console.log({
      before,
      after,
      hiddenTaskMs: Math.round((end.TaskDuration - start.TaskDuration) * 1000),
      errors,
    });
    assert.deepEqual(errors, []);
    const worst = Math.max(...samples);
    assert.ok(worst <= 50.5, `map frame budget exceeded: ${worst}ms`);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
