// The local city visitor uses Office appearance controls and never writes a project.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1240, height: 800 }, serviceWorkers: 'block' });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.route('**/*', (r) => (['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.abort()));
    await p.goto('http://127.0.0.1:4747/?mock=1&city=1&speed=0.001&sessions=24&seed=2&hora=13');
    const pin = p.locator('.town-player');
    const editor = p.locator('dialog.town-character');
    p.setDefaultTimeout(20000);
    await pin.click();
    await editor.waitFor();
    assert.ok((await editor.locator('[role=radiogroup]').count()) >= 7);
    await editor.locator('input').fill('Rin');
    const swatch = editor.locator('.ui-char__swatch[aria-checked=false]').first();
    const color = await swatch.getAttribute('aria-label');
    await swatch.click();
    await editor.locator('.ui-btn--primary').click();
    await p.reload();
    await pin.click();
    assert.equal(await editor.locator('input').inputValue(), 'Rin');
    assert.equal(
      await editor.locator('.ui-char__swatch[aria-checked=true]').first().getAttribute('aria-label'),
      color,
    );
    await editor.locator('input').fill('Discard');
    await p.keyboard.press('Escape');
    await editor.waitFor({ state: 'detached' });
    assert.ok(await pin.isVisible());
    assert.match(await pin.getAttribute('aria-label'), /^Rin/);
    // Observe the actual rendered visitor label, independent of stored preferences.
    await p.evaluate(() => {
      const proto = CanvasRenderingContext2D.prototype;
      const draw = proto.fillText;
      proto.fillText = function(text,x,y,...args) {
        if (this.canvas.classList?.contains('town-native') && text.includes('Rin'))
          window.lastRin = {x,y};
        return draw.call(this,text,x,y,...args);
      };
    });
    const room = p.locator('canvas.town-native');
    for (const venue of ['hotel', 'hall']) {
      await p.evaluate(() => window.lastRin = null);
      await p.locator('button[data-place='+venue+']').press('Enter');
      await room.waitFor();
      assert(await room.evaluate(el => document.activeElement === el));
      await p.waitForFunction(() => window.lastRin !== null);
      // Let the arrival lift release the visitor before testing lateral movement.
      await p.waitForTimeout(2000);
      const old = await p.evaluate(() => window.lastRin);
      await p.keyboard.down('d');
      try {
        await p.waitForFunction(x => Math.abs(window.lastRin.x - x) > 4, old.x);
      } finally {
        await p.keyboard.up('d');
      }
      await p.keyboard.press('Escape');
      await pin.waitFor();
      assert.match(await pin.getAttribute('aria-label'), /^Rin/);
    }
    assert.deepEqual(errors, []);
    console.log('Visitor appearance, name, persistence, room entry, walking and Escape passed');
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
