const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const { buildSync } = require('esbuild');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try {
  const page=await browser.newPage({serviceWorkers:'block',viewport:{width:1280,height:800}});
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  if(process.env.FX_PREVIEW){
    await page.goto(require('node:url').pathToFileURL(process.env.FX_PREVIEW).href);
    assert.equal(await page.locator('option').count(),12);
    for(const name of await page.locator('option').evaluateAll(all=>all.map(o=>o.value))){
      await page.selectOption('select',name);
      const visible=await page.evaluate(()=>{
        const slider=document.querySelector('input');
        slider.value=Math.floor(Number(slider.max)*.24);
        slider.dispatchEvent(new Event('input'));
        return document.querySelector('canvas').getContext('2d').getImageData(0,0,480,280).data.some((x,i)=>i%4===3 && x>0);
      });
      assert(visible,name);
    }
    console.log('12 effect previews rendered');
  }
  const code=buildSync({entryPoints:['client/src/ui/town/vehicles.ts'],bundle:true,write:false,globalName:'fleet'}).outputFiles[0].text;
  await page.goto('about:blank');
  await page.setContent('<canvas style="background:#39394a" width="960" height="130"></canvas>');
  await page.addScriptTag({content:code});
  await page.evaluate(()=>{
    const c=document.querySelector('canvas').getContext('2d');
    for(let i=0;i<8;i++){
      c.save();c.translate(60+i*120,80);c.scale(2,2);
      fleet.roadVehicle(c,3,i*Math.PI/4,13,false);c.restore();
    }
  });
  if(process.env.VAN_SHOT) await page.locator('canvas').screenshot({path:process.env.VAN_SHOT});
  await page.goto('http://127.0.0.1:4747/?mock=1&city=demo&sessions=6&lang=en&hora=20');
  const menu=page.locator('.town-settings');
  const music=page.getByRole('button',{name:'Street music'});
  const density=page.getByRole('button',{name:'Fewer particles'});
  const reduce=page.locator('.town-motion input');
  await menu.click();
  assert.equal(await music.getAttribute('aria-pressed'),'false');
  await music.click();await density.click();await reduce.check();
  await page.reload();await menu.click();
  assert(await reduce.isChecked());
  assert.equal(await music.getAttribute('aria-pressed'),'true');
  assert.equal(await density.getAttribute('aria-pressed'),'true');
  await reduce.uncheck();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.keyboard.press('Escape');await menu.click();
  await page.waitForFunction(()=>document.querySelector('.town-motion input')?.disabled);
  assert(await reduce.isChecked());
  assert.deepEqual(errors,[]);
  console.log('City preferences persisted and system reduced motion took priority');
 }finally{await browser.close()}
})();
