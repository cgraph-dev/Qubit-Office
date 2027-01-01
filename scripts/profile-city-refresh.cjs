const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:910},serviceWorkers:'block'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
   window.timings={};
   new PerformanceObserver(items=>{for(const t of items.getEntries())if(t.duration>80)console.log('task',Math.round(t.startTime),Math.round(t.duration))}).observe({type:'longtask',buffered:true});
   const start=()=>{
     const map=document.querySelector('dialog.town[open] .town-map');
     if(map)window.timings.map??=Math.round(performance.now());
     if(!document.querySelector('#city-boot:not(.is-hidden),.ui-town-loading:not(.is-hidden)')&&map){
       requestAnimationFrame(()=>window.timings.ready=Math.round(performance.now()));
     }else requestAnimationFrame(start);
   }; requestAnimationFrame(start);
 });
 page.on('console',e=>{if(e.text().startsWith('task '))console.log(e.text())});
 const cdp=await page.context().newCDPSession(page);
 for(let i=0;i<4;i++){
   if(i===3){await cdp.send('Profiler.enable');await cdp.send('Profiler.start')}
   if(!i)await page.goto('http://127.0.0.1:4747/'+(process.env.QUERY??'?mock=1&city=demo&sessions=60&seed=2&hora=13&lang=en'));
   else await page.reload();
   await page.waitForFunction(()=>window.timings.ready,null,{timeout:30000});
   console.log(i,await page.evaluate(()=>({...window.timings,dom:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),scripts:Math.round(Math.max(...performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.js')).map(r=>r.responseEnd)))})));
   if(i===0){
     if(process.env.CITY_FRAMES)await page.locator('.town-map').first().screenshot({path:process.env.CITY_FRAMES+'/cold.png'});
     await page.evaluate(async()=>{const cache=await caches.open('qubit-city-land-v1');for(let i=0;i<600;i++){const keys=await cache.keys();if(keys.length===2){
       const tiles=await caches.open('qubit-city-detail-v1');
       if((await tiles.keys()).length>=8)return;
     }await new Promise(r=>setTimeout(r,100))}throw Error('Missing terrain cache')});
   }
   if(i===1 && process.env.CITY_FRAMES)await page.locator('.town-map').first().screenshot({path:process.env.CITY_FRAMES+'/warm.png'});
   if(i===2 && process.env.CITY_FRAMES){
     const map=page.locator('.town-map').first();
     const bounds=await map.boundingBox();
     await page.mouse.move(bounds.x+bounds.width*.5,bounds.y+bounds.height*.45);
     for(let step=0;step<6;step++)await page.mouse.wheel(0,120);
     await page.waitForFunction(()=>performance.getEntriesByName('city-detail-loaded').length>0,null,{timeout:5000});
     await page.waitForTimeout(400);
     await map.screenshot({path:process.env.CITY_FRAMES+'/wide.png'});
     console.log('Streamed detail tiles',await page.evaluate(()=>performance.getEntriesByName('city-detail-loaded').length));
   }
   if(i===3){const {profile}=await cdp.send('Profiler.stop');require('fs').writeFileSync(process.env.PROFILE,JSON.stringify(profile))}
 }
 await page.waitForFunction(()=>performance.getEntriesByName('city-terrain-ready').length>0,null,{timeout:60000});
 await page.waitForTimeout(500);
 if(process.env.CITY_FRAMES)await page.locator('.town-map').first().screenshot({path:process.env.CITY_FRAMES+'/settled.png'});
 console.log('Detail tiles stored',await page.evaluate(async()=>(await (await caches.open('qubit-city-detail-v1')).keys()).length));
 if(errors.length)throw Error(errors.join('\n'));
 console.log('Live terrain restored without page errors.');
 }finally{await browser.close()}
})();
