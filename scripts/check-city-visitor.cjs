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
    const editor = p.locator('dialog.town-character:not(.gear-bag)');
    p.setDefaultTimeout(20000);
    await pin.click();
    await editor.waitFor();
    const tabs=editor.locator('.studio-tabs button');
    assert.equal(await tabs.count(),8);
    for(let i=0;i<8;i++){
      await tabs.nth(i).click();
      assert.ok(await editor.locator('select, [role=radiogroup]').count());
      if(await editor.locator('select').count())assert.ok(await editor.locator('option').count()>=41);
    }
    await tabs.nth(1).click();
    await editor.locator('select').selectOption('bob_3');
    await editor.locator('.gear-open').click();
    const bag=p.locator('.gear-bag');
    assert.equal(await bag.locator('[data-gear]').count(),25);
    await bag.locator('[data-gear="24"]').click();
    await bag.locator('[data-pet="7"]').click();
    await bag.locator('[data-save="1"]').click();
    await bag.locator('[data-pet="10"]').click();
    await bag.locator('[data-gear="10"]').click();
    await bag.locator('input[aria-label=HEX]').fill('#ee0099');
    await bag.locator('[data-save="0"]').click();
    await bag.locator('.ui-btn--primary').click();
    await editor.locator('.ui-char__name').fill('Rin');
    const swatch = editor.locator('.ui-char__swatch[aria-checked=false]').first();
    const color = await swatch.getAttribute('aria-label');
    await swatch.click();
    await tabs.nth(4).click();
    await editor.locator('.studio-color input[type=text]').first().fill('#55a9ed');
    await editor.locator('select').selectOption('jacket_3');
    await editor.locator('.ui-btn--primary').click();
    await p.reload();
    await pin.click();
    assert.equal(await editor.locator('.ui-char__name').inputValue(), 'Rin');
    assert.equal(
      await editor.locator('.ui-char__swatch[aria-checked=true]').first().getAttribute('aria-label'),
      color,
    );
    assert.equal(await editor.locator('select').inputValue(),'bob_3');
    await tabs.nth(4).click();
    assert.equal(await editor.locator('select').inputValue(),'jacket_3');
    assert.equal(await editor.locator('.studio-color input[type=text]').first().inputValue(),'#55a9ed');
    await editor.locator('.gear-open').click();
    assert.equal(await p.locator('.gear-bag [data-pet][aria-pressed=true]').getAttribute('data-pet'),'10');
    assert.equal(await p.locator('.gear-bag [data-gear][aria-pressed=true]').getAttribute('data-gear'),'10');
    assert.equal(await p.locator('.gear-bag input[aria-label=HEX]').inputValue(),'#ee0099');
    await p.keyboard.press('Escape');
    await editor.locator('.ui-char__name').fill('Discard');
    await p.keyboard.press('Escape');
    await editor.waitFor({ state: 'detached' });
    assert.ok(await pin.isVisible());
    assert.match(await pin.getAttribute('aria-label'), /^Rin/);
    // Observe the actual rendered visitor label, independent of stored preferences.
    await p.evaluate(() => {
      const proto = CanvasRenderingContext2D.prototype;
      const image=proto.drawImage;
      proto.drawImage=function(src,...args){
        if(src?.src?.includes(window.expectedSpell??'earth-spike-') && args.length===8 && (this.canvas.classList.contains('town-native')||this.canvas.id==='world'))window.effect=true;
        return image.call(this,src,...args);
      };
      const draw = proto.fillText;
      proto.fillText = function(text,x,y,...args) {
        if ((this.canvas.classList?.contains('town-native')||this.canvas.id==='world') && text.includes('Rin'))
          window.lastRin = {x,y};
        return draw.call(this,text,x,y,...args);
      };
    });
    await pin.focus();
    await p.keyboard.press('2');
    await p.keyboard.press('b');
    await bag.waitFor();
    assert.equal(await bag.locator('[data-gear][aria-pressed=true]').getAttribute('data-gear'),'24');
    assert.equal(await bag.locator('[data-pet][aria-pressed=true]').getAttribute('data-pet'),'7');
    if(process.env.CITY_FRAMES)await bag.screenshot({path:process.env.CITY_FRAMES+'/sets.png'});
    await p.keyboard.press('Escape');
    await bag.waitFor({state:'detached'});
    await p.keyboard.press('1');
    await p.keyboard.press('ControlRight');
    assert.equal(await p.locator('.town-map[data-gesture]').count(),0);
    await pin.evaluate(el=>{
      const r=el.getBoundingClientRect();
      el.dispatchEvent(new MouseEvent('contextmenu',{button:2,bubbles:true,cancelable:true,clientX:r.right+24,clientY:r.bottom}));
    });
    await p.locator('.town-map[data-gesture=gear]').waitFor();
    const room = p.locator('canvas.town-native');
    for (const venue of ['hotel', 'hall','hotel','tower']) {
      console.log('enter',venue);
      await p.evaluate(() => window.lastRin = null);
      await p.locator('button[data-place='+venue+']').evaluate(el=>el.click());
      const surface=venue==='tower'?p.locator('#world'):room;
      await surface.waitFor();
      await p.locator('.town-map[data-gesture]').waitFor({state:'detached'});
      await p.waitForFunction(()=>document.activeElement?.matches('canvas.town-native,#world'));
      assert(await surface.evaluate(el => document.activeElement === el));
      await p.waitForFunction(() => window.lastRin !== null);
      // Let the arrival lift release the visitor before testing lateral movement.
      await p.waitForTimeout(2000);
      if(venue==='tower'||venue==='hall'){
        const pouch=p.locator('.venue-pouch:visible');
        assert.equal(await pouch.count(),1);
        await pouch.click();
        await bag.waitFor();
        await bag.locator('[data-gear="24"]').scrollIntoViewIfNeeded();
        assert(await bag.evaluate(el=>{
          const item=el.querySelector('[data-gear="24"]').getBoundingClientRect();
          return item.bottom<=el.querySelector('.ui-char__actions').getBoundingClientRect().top;
        }));
        await bag.locator('[data-load="1"]').click();
        await p.evaluate(()=>{window.expectedSpell='healing-bloom-';window.effect=false});
        await bag.locator('.ui-btn--primary').click();
        await p.waitForTimeout(300);
        assert.equal(await p.evaluate(()=>window.effect),false);
        assert(await surface.evaluate(el=>document.activeElement===el));
        await p.keyboard.press('1');
        await p.evaluate(()=>window.expectedSpell='earth-spike-');
        await p.waitForTimeout(1200);
      }
      await p.evaluate(()=>window.effect=false);
      await p.keyboard.press('ControlRight');
      await p.waitForTimeout(350);
      assert.equal(await p.evaluate(()=>window.effect),false);
      await surface.click({button:'right',position:venue==='tower'?{x:670,y:380}:{x:120,y:110}});
      await p.waitForFunction(()=>window.effect);
      if(process.env.CITY_FRAMES)await p.screenshot({path:process.env.CITY_FRAMES+'/'+venue+'.png'});
      await p.waitForTimeout(1200);
      if(venue==='tower'){
        const start=await p.evaluate(()=>window.qubitOffice.world.debug.sim.visitor.x);
        await p.keyboard.down('d');
        try{await p.waitForFunction(x=>Math.abs(window.qubitOffice.world.debug.sim.visitor.x-x)>4,start)}
        finally{await p.keyboard.up('d')}
        break;
      }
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
