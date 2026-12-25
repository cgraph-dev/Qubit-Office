// Restore the local visitor on the two walks beside the trading hall.
// Observe only the actual hall draw calls, without modifying their output.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { tradingRow } = require('tsx/cjs/api').require('../client/src/ui/town/commercialPlan.ts', __filename);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1600, height: 900 }, serviceWorkers: 'block' });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    const x = tradingRow.left + tradingRow.right;
    await p.addInitScript(({ x, left, right, height }) => {
      const y = Number(location.hash.slice(1));
      sessionStorage.setItem('qubit-city:view:2:' + location.pathname + location.search,
        JSON.stringify({ classic:false, zoom:10, cx:x, cy:684, labels:false, x, y:y*2, dir:'down', clock:5 }));
      const draw = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (src, ...args) {
        if (src.width === (right-left)*4 && src.height === height*4 && args[1] === -height*2) {
          window.hallAlpha = this.globalAlpha;
          window.hallFrames = (window.hallFrames || 0) + 1;
        }
        return draw.call(this, src, ...args);
      };
    }, { x, ...tradingRow });
    await p.goto('http://127.0.0.1:4747/?mock=1&city=demo&lang=en&sessions=10&seed=2&hora=13#328');
    async function check(name, alpha) {
      await p.evaluate(() => window.hallFrames = 0);
      await p.waitForFunction(() => window.hallFrames > 12);
      const measured = await p.evaluate(() => window.hallAlpha);
      console.log(name, measured);
      if (process.env.CITY_FRAMES) await p.screenshot({path:process.env.CITY_FRAMES+'/'+name+'.png'});
      assert.ok(Math.abs(measured-alpha)<.001);
    }
    await p.reload();
    await p.locator('.town-map').waitFor();
    await p.waitForTimeout(2000);
    await check('rear', .24);
    await p.locator('button[data-place=hospital]').first().hover();
    await check('hover', .24);
    await p.mouse.move(1,1);
    await p.evaluate(() => location.hash = '376');
    await p.reload();
    await p.locator('.town-map').waitFor();
    await p.waitForTimeout(2000);
    await check('front', 1);
    assert.deepEqual(errors, []);
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
