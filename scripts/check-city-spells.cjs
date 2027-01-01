// Local demo, no project mutations. Verify decoded frames, not just item counts.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const frames=require('../client/src/assets/spells/frames.json');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page=await browser.newPage({viewport:{width:1440,height:940},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.addInitScript(()=>{
      window.casts={};
      const proto=CanvasRenderingContext2D.prototype,original=proto.drawImage;
      proto.drawImage=function(image,...args){
        if(image instanceof HTMLImageElement && image.src.endsWith('.png') && args.length===8){
          const key=(this.canvas.classList.contains('gear-preview')?'bag':'world');
          const cells=window.casts[key]??={};
          (cells[image.src]??=new Set()).add(args[0]+','+args[1]);
        }
        return original.call(this,image,...args);
      };
    });
    await page.goto('http://127.0.0.1:4747/?mock=1&city=demo&lang=en&speed=1&sessions=24&seed=2&hora=13');
    const pin=page.locator('.town-player').first();
    await pin.evaluate(el=>el.click(),null,{timeout:90000});
    const editor=page.locator('dialog.town-character:not(.gear-bag)');
    const tabs=editor.locator('.studio-tabs button');
    if(process.env.CITY_FRAMES){
      for(const [index,name] of ['skin','hair','beard','eyes','top','bottom','shoes','accessory'].entries()){
        await tabs.nth(index).click();
        const select=editor.locator('select[data-key]');
        await select.selectOption({index:8});
        await editor.screenshot({path:process.env.CITY_FRAMES+'/'+name+'.png'});
      }
    }
    await tabs.nth(1).click();
    {
    const preview=editor.locator('.ui-char__preview');
    const snapshot=()=>preview.evaluate(c=>c.toDataURL());
    const before=await snapshot();
    const selected=await editor.locator('select[data-key]').inputValue();
    const option=editor.locator('.studio-grid button:enabled[aria-pressed=false]').first();
    await option.hover();
    assert.notEqual(await snapshot(),before);
    assert.equal(await editor.locator('select[data-key]').inputValue(),selected);
    await preview.hover();
    assert.equal(await snapshot(),before);
    for(const pose of ['walk','run','sit','sulk']){
      await editor.locator('[data-pose='+pose+']').click();
      assert.notEqual(await snapshot(),before);
      if(process.env.CITY_FRAMES)await editor.screenshot({path:process.env.CITY_FRAMES+'/pose-'+pose+'.png'});
      await editor.locator('[data-pose=stand]').click();
      assert.equal(await snapshot(),before);
    }
    }
    const pages=editor.locator('.studio-pages button');
    await pages.last().click();
    const tile=editor.locator('.studio-grid button:enabled').first();
    const choice=await tile.getAttribute('title');
    await tile.click();
    assert.equal(await editor.locator('option:checked').innerText(),choice);
    for(const [width,height] of [[390,844],[844,390],[1440,940]]){
      await page.setViewportSize({width,height});
      assert(await editor.evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.getBoundingClientRect().height<=innerHeight));
      assert(await editor.locator(".ui-char__head").evaluate(d=>d.scrollWidth<=d.clientWidth+1),"name and controls must fit");
      if(process.env.CITY_FRAMES)await editor.screenshot({path:process.env.CITY_FRAMES+'/studio-'+width+'.png'});
    }
    await editor.locator('select[data-key=hairStyle]').selectOption('short');
    await tabs.nth(7).click();
    const hats=new Set();
    for(let i=9;i<=18;i++){
      await editor.locator('select[data-key=accessory]').selectOption('cap_'+i);
      hats.add(await editor.locator('canvas').first().evaluate(c=>c.toDataURL()));
      if(process.env.CITY_FRAMES && i===9)await editor.screenshot({path:process.env.CITY_FRAMES+'/duck.png'});
    }
    assert.equal(hats.size,10,'ten distinct rendered accessories');
    await editor.locator('.gear-open').click();
    const bag=page.locator('.gear-bag');
    assert.equal(await bag.locator('[data-pet]').count(),17);
    const icons=await bag.locator('.gear-grid canvas').evaluateAll(nodes=>nodes.map(c=>c.toDataURL()));
    assert.equal(new Set(icons).size,42,'each gear and pet card needs distinct art');
    for(const [width,height] of [[390,844],[844,390],[1440,940]]){
      await page.setViewportSize({width,height});
      await page.waitForTimeout(150);
      assert(await bag.evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.getBoundingClientRect().height<=innerHeight));
      if(process.env.CITY_FRAMES)await bag.screenshot({path:process.env.CITY_FRAMES+'/kit-'+width+'.png'});
      if(width<900){
        await bag.locator('.gear-jump button').last().click();
        await bag.locator('[data-pet="1"]').click();
        await bag.locator('.gear-jump button').first().click();
      }
    }
    const search=bag.locator('input[type=search]');
    const filter=bag.locator('select');
    const visible=bag.locator('[data-gear]:visible');
    await filter.selectOption({index:6});
    assert.equal(await visible.count(),4);
    await search.fill('BLOOM');
    assert.equal(await visible.count(),1);
    assert.equal(await visible.getAttribute('data-gear'),'24');
    await search.fill('unmatched');
    assert.equal(await visible.count(),0);
    await search.fill('');
    await filter.selectOption({index:0});
    assert.equal(await visible.count(),25);
    for(let i=11;i<=16;i++){
      await bag.locator('[data-pet="'+i+'"]').click();
      assert.equal(await bag.locator('[data-pet][aria-pressed=true]').getAttribute('data-pet'),String(i));
    }
    await bag.locator('[data-pet="11"]').click();
    const check=(name,key)=>page.waitForFunction(([n,k])=>Object.entries(window.casts[k]??{}).some(
      ([url,frames])=>url.includes('/'+n+'-') && frames.size>=3),[name,key],{timeout:5000});
    for(const [i,{name}] of frames.entries()){
      await bag.locator('[data-gear="'+(i+1)+'"]').evaluate(el=>el.click());
      await check(name,'bag');
    }
    await page.waitForTimeout(1200);
    if(process.env.CITY_FRAMES)await bag.screenshot({path:process.env.CITY_FRAMES+'/bag.png'});
    await bag.locator('.ui-btn--primary').click();
    assert(!Object.keys(await page.evaluate(()=>window.casts.world??{})).some(k=>k.includes('/healing-bloom-')));
    await page.keyboard.press('Escape');
    await editor.waitFor({state:'detached'});
    await page.waitForTimeout(1200);
    await page.evaluate(()=>window.casts.world={});
    // A completed pan must suppress its own click only, never the next cast.
    const bounds=await page.locator('.town-map').first().boundingBox();
    const x=bounds.x+bounds.width*.46,y=bounds.y+bounds.height*.46;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+55,y+20,{steps:5});
    await page.mouse.up();
    await page.mouse.click(x+55,y+20,{button:'right'});
    await check(frames.at(-1).name,'world');
    await page.emulateMedia({reducedMotion:'reduce'});
    await pin.evaluate(el=>el.click());
    await editor.locator('.gear-open').click();
    const preview=bag.locator('.gear-preview');
    await page.evaluate(()=>window.casts.bag={});
    await bag.locator('[data-gear="10"]').evaluate(el=>el.click());
    await page.waitForFunction(()=>Object.keys(window.casts.bag).some(url=>url.includes('/earth-spike-')));
    const snapshot=await preview.evaluate(el=>el.toDataURL());
    await page.waitForTimeout(500);
    assert.equal(await preview.evaluate(el=>el.toDataURL()),snapshot);
    if(process.env.CITY_FRAMES)await preview.screenshot({path:process.env.CITY_FRAMES+'/still.png'});
    assert.deepEqual(errors,[]);
    console.log('24 animated spell previews, non-casting bag close, map right-click and reduced-motion preview passed.');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
