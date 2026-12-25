// Exercise the built demo with real map focus handlers. Keep the whole set
// even on failure so a single hidden label cannot mask later regressions.
const {chromium}=require('playwright-core');
const {mkdirSync,writeFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const out=process.env.CITY_FRAMES||'/tmp/qubit-destinations';
(async()=>{
  mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const [width,height]=(process.env.CITY_VIEWPORT||'1800x980').split('x').map(Number);
    const page=await browser.newPage({reducedMotion:process.env.CITY_MOTION||'no-preference',viewport:{width,height},hasTouch:width<900,serviceWorkers:'block'});
    const failures=[], results=[];
    page.on('pageerror',e=>failures.push(e.message));
    const host=process.env.CITY_URL||'http://127.0.0.1:4789';
    await page.goto(host+'/?mock=1&city=demo&lang=en&speed=0.001&sessions=24&seed=2&hora=13');
    await page.locator('.ui-splash').waitFor({state:'detached'});
    if(!await page.locator('dialog.town[open]').count())
      await page.getByRole('button',{name:'Map',exact:true}).click();
    await page.locator('.town-terrain > canvas').first().waitFor();
    const sites=page.locator('.town-map button[data-place]:has(.town-place-caption)');
    const ids=await sites.evaluateAll(nodes=>nodes.map(b=>b.dataset.place));
    assert.equal(new Set(ids).size,49);
    const secondary = new Map([['zoo-west','[data-zoo-west]'],['fair-gate','[data-ride="fair"][tabindex="0"]']]);
    ids.push(...secondary.keys());
    const map=await page.locator('.town-map').boundingBox();
    await page.mouse.move(map.x+map.width/2,map.y+map.height/2);
    await page.keyboard.press('Tab');
    for(const id of ids){
      const button=page.locator('.town-map button'+(secondary.get(id) ?? '[data-place="'+id+'"]')).first();
      if(id===ids[0]){
        await page.mouse.wheel(0,-1500);
        await page.waitForTimeout(300);
        await page.mouse.move(0,0);
      }
      await button.focus();
      await page.waitForTimeout(360);
      const rect=await button.boundingBox();
      const caption=await button.locator('.town-place-caption').boundingBox();
      const feed=await page.locator('#ui-feed').boundingBox();
      const active=await button.evaluate(b=>b.matches(':focus-visible'));
      const visible=r=>r && r.y>=map.y-1 && r.y+r.height<=map.y+map.height+1 &&
        r.x>=map.x-1 && r.x+r.width<=map.x+map.width+1 &&
        (!feed || r.x>=feed.x+feed.width || r.y+r.height<=feed.y+1);
      const gateClear=caption.y+caption.height<=rect.y+rect.height*0.25;
      const pass=gateClear && active && !await button.evaluate(b=>b.classList.contains('caption-hidden')) && visible(caption) && visible(rect);
      if(!pass)failures.push(id);
      results.push({id,rect,caption,active,gateClear,pass});
      await page.screenshot({path:out+'/'+id+'.jpg',quality:90,clip:map});
    }
    writeFileSync(out+'/focus.json',JSON.stringify({results,map,failures},null,2));
    console.log(ids.length,'destinations',failures);
    assert.deepEqual(failures,[]);
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
