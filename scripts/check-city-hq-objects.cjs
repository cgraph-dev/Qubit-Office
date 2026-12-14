// Run the real HQ dialog against a deterministic clock with no provider or live data.
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const assert = require('node:assert/strict');

(async () => {
  const bundle = buildSync({
    entryPoints: ['client/src/ui/town/block/index.ts'],
    write: false, bundle: true, globalName: 'hq', format: 'iife', define: { 'import.meta.env.DEV': 'false' },
  }).outputFiles[0].text;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ hasTouch: true, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setContent('<style>.block-stage{width:992px;height:640px}</style>');
    await page.addScriptTag({ content: bundle });
    await page.evaluate(() => {
      let next, now = 0;
      window.requestAnimationFrame = fn => { next = fn; return 1; };
      const proto = CanvasRenderingContext2D.prototype;
      const stroke = proto.strokeRect, fill = proto.fillRect;
      let state;
      proto.strokeRect = function(x,y,...args) {
        if (['#73f2cc','#ffe689'].includes(this.strokeStyle)) {
          state.box = [(x-.5)/16,(y-.5)/16,this.strokeStyle];
        }
        return stroke.call(this,x,y,...args);
      };
      proto.fillRect = function(x,y,w,h) {
        if (this.fillStyle === '#ffdc78' && w === 7 && h === 1) state.feet = [x+3,y+37];
        if (this.fillStyle === '#ffdb72' && h === 2) state.progress = w;
        return fill.call(this,x,y,w,h);
      };
      state = {};
      window.advance = n => {
        while (n--) { state = {}; next(now += 50); }
        return state;
      };
      hq.officeBlock({root:document.body,store:{replaying:true}},() => {});
      document.querySelector('[data-camera=overview]').click();
      document.querySelector('[data-portal]').click();
    });
    const canvas = page.locator('canvas');
    await page.waitForFunction(() => document.querySelector('canvas').width === 992, null, {polling:25,timeout:3000});
    const tick = n => page.evaluate(count => advance(count),n);
    await tick(80);
    assert.equal(await page.locator('dialog').getAttribute('data-scene'),'office');
    const tap = (x,y) => canvas.tap({position:{x:x*32+16,y:y*32+16}});
    const space = () => canvas.press('Space');
    for (const [x,y,ax,ay] of [[23,6,23,5],[26,10,26,11],[5,16,5,17],[2,3,2,4],[21,15,21,16]]) {
      await tap(x,y);
      const active = [x,y,'#73f2cc'], ready = [x,y,'#ffe689'];
      let frame;
      for (let i=0;i<55;i++) {
        frame = await tick(4);
        if (await canvas.getAttribute('data-tile') === ax+','+ay) break;
      }
      assert.equal(await canvas.getAttribute('data-tile'),ax+','+ay);
      assert.deepEqual(frame.box,active);
      if (x !== 21 && x !== 2) assert.deepEqual(frame.feet,[16*x+8,16*y+14]);
      await space();
      assert.deepEqual((await tick(1)).box,ready);
      await space();
      assert.deepEqual((await tick(1)).box,active);
      await tap(x,y);
      assert.deepEqual((await tick(1)).box,ready);
    }
    for (const ticks of [8,40,80]) {
      await space();
      const stage = await tick(ticks);
      assert.equal(stage.progress,Math.round(48*ticks*.05/4.7));
      await space();
      assert.equal((await tick(1)).progress,undefined);
    }
    await space();
    assert.deepEqual((await tick(96)).box,[21,15,'#ffe689']);
    assert.deepEqual(errors,[]);
    console.log('HQ seats, shelf, coffee phases and cancellation passed in Chromium');
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
