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
    await editor.locator('.gear-open').click();
    const bag=page.locator('.gear-bag');
    const check=(name,key)=>page.waitForFunction(([n,k])=>Object.entries(window.casts[k]??{}).some(
      ([url,frames])=>url.includes('/'+n+'-') && frames.size>=3),[name,key],{timeout:5000});
    for(const [i,{name}] of frames.entries()){
      await bag.locator('[data-gear="'+(i+1)+'"]').evaluate(el=>el.click());
      await check(name,'bag');
    }
    await page.waitForTimeout(1200);
    if(process.env.CITY_FRAMES)await bag.screenshot({path:process.env.CITY_FRAMES+'/bag.png'});
    await bag.locator('.ui-btn--primary').click();
    await check(frames.at(-1).name,'world');
    await page.keyboard.press('Escape');
    await editor.waitFor({state:'detached'});
    await page.waitForTimeout(1200);
    await page.evaluate(()=>window.casts.world={});
    await pin.evaluate(el=>{
      const r=el.getBoundingClientRect();
      el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:r.right+24,clientY:r.bottom}));
    });
    await check(frames.at(-1).name,'world');
    assert.deepEqual(errors,[]);
    console.log('20 animated spell previews, bag Use and map right-click passed.');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
