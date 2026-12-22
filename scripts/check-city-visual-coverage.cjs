// Run against a static build with mock sessions and no external connections.
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const out = process.env.CITY_FRAMES || '/tmp/city-coverage';
const base = process.env.CITY_URL || 'http://127.0.0.1:17923';
const devices = [
  ['phone',390,844,2], ['landscape',844,390,2], ['tablet',768,1024,2],
  ['laptop',1280,720,1], ['wide',2560,1080,1], ['desktop',1920,1080,1],
  ['small',320,568,1], ['uhd',3840,2160,1],
];
const skies = ['clear','rain','snow','leaves','fireflies','clouds','fog'];
fs.mkdirSync(out,{recursive:true});
async function effects(browser) {
  const page = await browser.newPage();
  const code = buildSync({bundle:true,write:false,globalName:'art',stdin:{
    resolveDir:process.cwd()+'/client/src',
    contents:`export {manifest} from './art/town/fxManifest';
       export {pixelClip} from './art/town/pixel';
       export {weather} from './world/render/weather';`,
  }}).outputFiles[0].text;
  await page.addScriptTag({content:code});
  const result = await page.evaluate(({skies,devices})=>{
    const canvas=document.createElement('canvas');
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const read=()=>new Uint32Array(ctx.getImageData(0,0,canvas.width,canvas.height).data.buffer);
    const clips={};
    for(const [name,{size,pivot,frames,fps}] of art.manifest){
      [canvas.width,canvas.height]=size;
      let prev,changes=0,visible=0;
      for(let i=0;i<frames;i++){
        ctx.clearRect(0,0,...size);
        art.pixelClip(ctx,name,...pivot,(i+.01)/fps);
        const pixels=read();
        if(pixels.some(p=>p)) visible++;
        if(prev && pixels.some((p,j)=>prev[j]!==p)) changes++;
        prev=pixels;
      }
      if(!changes || !visible || (art.manifest.get(name).loop && visible!==frames)) throw Error(name+' inert');
      clips[name]={frames,visible,changes};
    }
    let pairs=0;
    for(const [device,w,h,dpr] of devices){
      canvas.width=w*dpr; canvas.height=h*dpr;
      canvas.style.width=w+'px'; canvas.style.height=h+'px';
      document.body.append(canvas);
      for(const mode of skies) for(const quiet of [true,false]) for(const sparse of [false,true]){
        function draw(time){
          ctx.clearRect(0,0,canvas.width,canvas.height);
          art.weather(ctx,mode,time,quiet,sparse);
          return read();
        }
        const a=draw(.25), b=draw(1.75);
        const moving=!quiet && mode!=='clear' && !(sparse && ['fog','clouds'].includes(mode));
        if(a.some(p=>p)!==(mode!=='clear') || a.some((p,i)=>p!==b[i])!==moving)
          throw Error(JSON.stringify({device,mode,quiet,sparse,moving,painted:a.some(p=>p)}));
        pairs++;
      }
    }
    return {clips,pairs};
  },{skies,devices});
  await page.close();
  return result;
}
async function ui(browser,[name,width,height,dpr],index){
  const errors=[];
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:dpr>1,
    reducedMotion:index%2?'reduce':'no-preference',serviceWorkers:'block'});
  page.setDefaultTimeout(30000);
  page.on('pageerror',err=>errors.push(err.message));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/,r=>new URL(r.request().url()).origin===base ? r.continue():r.abort());
  const sky=skies[index%skies.length];
  await page.addInitScript(s=>localStorage.setItem('qubit-city-local-weather',s),sky);
  const screens=[];
  async function shot(id,selector){
    const target=page.locator(selector).first();
    await target.waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const box=await target.boundingBox();
    assert(box && box.width>0 && box.height>0 && box.x>=-1 && box.y>=-1 &&
      box.x+box.width<=width+1 && box.y+box.height<=height+1, name+' '+id+' '+JSON.stringify(box));
    await page.screenshot({path:out+'/'+name+'-'+id+'.jpg',quality:85,scale:'css'});
    screens.push(id);
  }
  try{
    await page.goto(base+'/?mock=1&sessions=6&city=1&seed=2&lang=en&hora='+(index%2?23:12));
    await page.locator('.town-map').waitFor();
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(()=>localStorage.getItem('qubit-city-local-weather')),sky);
    await shot('map','.town-map');
    const labels=page.locator('.ui-map-labels');
    await labels.click();
    assert.equal(await labels.getAttribute('aria-pressed'),'true');
    await shot('labels','.town-map');
    const input=page.locator('.town-finder input');
    for(let i=0;i<2;i++){
      await page.locator('.town-settings').click();
      await page.waitForFunction(()=>document.activeElement?.matches('.town-finder input'));
      if(i===0) await page.keyboard.press('Escape');
    }
    assert.equal(await page.locator('.town-tools input[type=search]').count(),1);
    await input.fill('hospital');
    const result=page.locator('.town-finder [data-visit=hospital]').first();
    await result.waitFor();
    assert.equal(await result.textContent(),'Open');
    assert.equal(await page.locator('.town-motion input').isChecked(),!!(index%2));
    await shot('search','.town-tools');
    assert(await result.evaluate(e=>{
      const r=e.getBoundingClientRect();
      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }),name+' search occluded');
    await result.click();
    await shot('hospital','canvas.town-native');
    assert(!await page.locator('.town-tools').isVisible());
    await page.locator('[data-city-back]').click();
    await page.locator('.town-map').waitFor();
    await page.locator('button[data-place=vice]').press('Enter');
    await shot('advisory','.town-advisory[open]');
    await page.locator('.town-advisory[open] button[autofocus]').click();
    await page.locator('.town-map').waitFor();
    if(width>=1280){
      await page.locator('button[data-place=hall]').press('Enter');
      await page.locator('.venue-tools summary').click();
      await shot('tools','.venue-tools');
      await page.locator('[data-mission]').click();
      await shot('mission','dialog.town-mission');
    }
    assert.deepEqual(errors,[]);
    return {name,width,height,dpr,sky,screens};
  }catch(e){
    await page.screenshot({path:out+'/'+name+'-error.jpg'});
    throw e;
  }finally{await page.close();}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const failures=[];
    const report={};
    for(const [key,run] of [['effects',()=>effects(browser)],...devices.map((d,i)=>[d[0],()=>ui(browser,d,i)])]){
      if(process.argv.length>2 && !process.argv.slice(2).includes(key)) continue;
      try{report[key]=await run(); console.log(key,report[key]);}
      catch(e){failures.push(key);console.error(key,e.message);}
    }
    assert.deepEqual(failures,[]);
    fs.writeFileSync(out+'/coverage.json',JSON.stringify(report,null,2)+'\n');
  }finally{await browser.close();}
})();
