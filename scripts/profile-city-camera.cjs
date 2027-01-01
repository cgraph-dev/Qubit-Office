const { chromium } = require('playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:910},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:4747/?mock=1&city=demo&lang=en&speed='+(process.env.CITY_SPEED||1)+'&sessions=60&seed=2&hora=13');
    const map=page.locator('dialog.town:not(.subway) .town-map');
    await map.waitFor({timeout:90000});
    await page.waitForTimeout(1700);
    await map.evaluate(el=>{
      const c=el.querySelector('.town-terrain > canvas').getContext('2d');
      const clear=c.clearRect;
      c.clearRect=function(...args){
        window.paints?.push(performance.now());
        return clear.apply(this,args);
      };
    });
    const b=await map.boundingBox();
    const x=b.x+b.width*.55,y=b.y+b.height*.55;
    const cdp=await page.context().newCDPSession(page);
    if(process.env.CPU_RATE)await cdp.send('Emulation.setCPUThrottlingRate',{rate:Number(process.env.CPU_RATE)});
    if(process.env.PROFILE){
      await cdp.send('Profiler.enable');
      await cdp.send('Profiler.start');
    }
    async function sample(name,action){
      await page.evaluate(()=>{
        window.times=[];window.paints=[];
        let last;
        function tick(t){
          if(last)window.times.push(t-last);
          last=t;
          window.frameId=requestAnimationFrame(tick);
        }
        window.frameId=requestAnimationFrame(tick);
      });
      await action();
      const {values,paints}=await page.evaluate(()=>{
        cancelAnimationFrame(window.frameId);
        return {values:window.times.sort((a,b)=>a-b),paints:window.paints};
      });
      assert.ok(values.length && paints.length > 1, name+' produced no live frames');
      console.log(name,values.length,'paints',paints.length,'mean/p95/max ms',...[values.reduce((a,b)=>a+b,0)/values.length,values[Math.floor(values.length*.95)],values.at(-1)].map(n=>n.toFixed(1)));
      const gaps=paints.slice(1).map((t,i)=>t-paints[i]).sort((a,b)=>a-b);
      console.log("canvas",name,"p95/max ms",gaps[Math.floor(gaps.length*.95)].toFixed(1),gaps.at(-1).toFixed(1));
    }
    const trace=[];
    if(process.env.CAMERA_TRACE){
      cdp.on('Tracing.dataCollected',({value})=>trace.push(...value));
      await cdp.send('Tracing.start',{
        categories:'devtools.timeline,disabled-by-default-devtools.timeline,blink.user_timing,disabled-by-default-devtools.timeline.stack',
        transferMode:'ReportEvents',
      });
    }
    for(let i=0;i<(process.env.CAMERA_TRACE?1:3);i++){
      await page.mouse.move(x,y);
      await sample('idle',()=>page.waitForTimeout(1500));
      await sample('zoom',async()=>{
        for(let j=0;j<12;j++){await page.mouse.wheel(0,j<6?-100:100);await page.waitForTimeout(45)}
        await page.waitForTimeout(300);
      });
      await sample('pan',async()=>{
        await page.mouse.down();
        await page.mouse.move(x-415,y-165,{steps:14});
        await page.mouse.move(x,y,{steps:14});
        await page.mouse.up();
        await page.waitForTimeout(250);
      });
    }
    console.log('resolution',await map.evaluate(el=>{
      const c=el.querySelector('.town-terrain > canvas');
      return [el.clientWidth,el.clientHeight,c.width,c.height];
    }));
    if(process.env.PROFILE){
      const {profile}=await cdp.send('Profiler.stop');
      fs.writeFileSync(process.env.PROFILE,JSON.stringify(profile));
    }
    if(process.env.CAMERA_TRACE){
      const complete=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve));
      await cdp.send('Tracing.end');
      await complete;
      fs.writeFileSync(process.env.CAMERA_TRACE,JSON.stringify(trace));
      const styles=trace.filter(e=>e.name==='UpdateLayoutTree');
      console.log('style passes over 2k elements',styles.filter(e=>e.args.elementCount>2000).length,
        'total style ms',Math.round(styles.reduce((n,e)=>n+(e.dur||0),0)/1000));
    }
    if(process.env.CITY_FRAMES){
      await page.screenshot({path:process.env.CITY_FRAMES+'/settled.png'});
    }
    assert.equal(await map.evaluate(el=>el.classList.contains('camera-moving')),false);
    // Verify the actual scrollport after the timed samples. Do not mix
    // test-forced layout or screenshots into the camera profile.
    if(process.env.CHECK_GRID){
      await map.evaluate(el=>{
        const canvas=el.querySelector('.town-terrain > canvas');
        const c=canvas.getContext('2d'),clear=c.clearRect;
        const world=canvas.parentElement;
        window.gridErrors=[];
        c.clearRect=function(...args){
          const rect=canvas.getBoundingClientRect(),box=el.getBoundingClientRect();
          const grid=world.getBoundingClientRect(),view=this.getTransform();
          const w=el.clientWidth,h=el.clientHeight;
          window.gridErrors.push({
            live:el.classList.contains('camera-moving'),
            error:Math.max(Math.abs(rect.left-box.left),Math.abs(rect.top-box.top),
              Math.abs(rect.width-w),Math.abs(rect.height-h),
              w*.75-canvas.width-.5,h*.75-canvas.height-.5,canvas.width-w,canvas.height-h,
              Math.abs(grid.left-box.left-view.e*w/canvas.width),Math.abs(grid.top-box.top-view.f*h/canvas.height)),
          });
          return clear.apply(this,args);
        };
      });
      for(const delta of [-100,-100,100,100]){
        await page.mouse.wheel(0,delta);
        await page.waitForTimeout(65);
      }
      await page.waitForTimeout(300);
      // Return to the exact pointer origin with a final step below the drag
      // threshold. The activation dead zone must not swallow that last step.
      const grid=map.locator('.town-terrain');
      const start=await grid.boundingBox();
      await page.mouse.move(x,y);
      await page.mouse.down();
      await page.mouse.move(x-40,y-20);
      await page.mouse.move(x-4,y-2);
      await page.mouse.move(x,y);
      await page.mouse.up();
      await page.waitForTimeout(300);
      const end=await grid.boundingBox();
      assert.ok(Math.hypot(start.x-end.x,start.y-end.y)<1,'drag failed to return to origin');
      const samples=await page.evaluate(()=>window.gridErrors);
      assert.ok(samples.some(s=>s.live) && samples.at(-1)?.live===false);
      const max=Math.max(...samples.map(s=>s.error));
      console.log('grid registration',samples.length,'frames, worst error in CSS pixels',max);
      assert.ok(max<1);
    }
    if(process.env.CHECK_FEED){
      const feed=page.locator('.ui-feed__scroll');
      const position=()=>feed.evaluate(el=>({
        y:el.scrollTop, end:el.querySelector('li:last-child')?.dataset.key,
        gap:el.getBoundingClientRect().bottom-el.querySelector('li:last-child').getBoundingClientRect().bottom,
      }));
      assert.ok(Math.abs((await position()).gap)<16,'latest feed item clipped');
      await feed.evaluate(el=>{el.scrollTop=-125});
      await page.waitForTimeout(300);
      const paused=await position();
      assert.ok(paused.y < -24);
      await page.locator('.ui-feed__new').waitFor({state:'visible',timeout:8000});
      assert.equal((await position()).end,paused.end);
      await page.locator('.ui-feed__new').click();
      await page.waitForFunction(()=>document.querySelector('.ui-feed__scroll').scrollTop===0);
      assert.notEqual((await position()).end,paused.end);
      console.log('feed anchored, paused and resumed');
    }
    if(process.env.CHECK_PANELS){
      const panel=page.locator('.city-team');
      // Inspect compositing after timings, without adding DevTools
      // bookkeeping to the drag loop.
      const snapshot=new Promise(resolve=>cdp.once('LayerTree.layerTreeDidChange',resolve));
      await cdp.send('LayerTree.enable');
      const {layers}=await snapshot;
      console.log('settled compositor layers',layers.length);
      await cdp.send('LayerTree.disable');
      const directory=panel.locator('.crew-buildings');
      const previews=directory.locator('img.crew-vista');
      const count=await directory.locator('[data-building]').count();
      assert.ok(count>0);
      assert.equal(await previews.count(),count);
      await previews.evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
      const search=panel.locator('.crew-route-search input');
      const mode=panel.locator('.crew-route-search select');
      const farm=directory.locator('[data-building=farm]');
      const route=directory.locator('[data-building=farm] + .crew-walk');
      const original=await farm.elementHandle();
      const walk=await route.getAttribute('aria-label');
      await search.fill('fArM');
      assert.ok(await farm.isVisible());
      assert.ok(await directory.locator('.crew-destination:visible').count()<count);
      await mode.selectOption('bike');
      assert.notEqual(await route.getAttribute('aria-label'),walk);
      await mode.selectOption('walk');
      await search.fill('');
      assert.equal(await directory.locator('.crew-destination:visible').count(),count);
      assert.ok(await original.evaluate(el=>el.isConnected));
      assert.equal(await route.getAttribute('aria-label'),walk);
      if(process.env.CITY_FRAMES){
        await farm.scrollIntoViewIfNeeded();
        await page.screenshot({path:process.env.CITY_FRAMES+'/directory.png'});
        const notices=page.locator('.ui-toasts:not(:empty)');
        if(await notices.isVisible()){
          const teamBounds=await panel.boundingBox();
          const alertBounds=await notices.boundingBox();
          assert.ok(teamBounds.y+teamBounds.height<=alertBounds.y+1,'alerts cover destinations');
        }
      }
      console.log(count,'previews decoded, filter and route mode retained controls');
      const sheet=panel.locator('.crew-sheet');
      const tabs=panel.locator('.crew-tabs');
      await tabs.locator('[data-panel=people]').click();
      await sheet.waitFor({state:'visible'});
      await page.setViewportSize({width:740,height:900});
      await tabs.waitFor({state:'hidden',timeout:4000});
      assert.ok(await sheet.isVisible());
      await page.keyboard.press('Escape');
      await tabs.waitFor({state:'visible',timeout:4000});
      assert.ok(await sheet.isHidden());
      await page.setViewportSize({width:1440,height:910});
      const left=page.locator('.ui-sidebar .crew-left');
      await panel.locator('[data-building=prison]').click();
      await left.waitFor({state:'visible',timeout:10000});
      assert.equal(await page.locator('.ui-sidebar > :visible:not(.crew-left)').count(),0);
      await page.locator('.ui-btn-town').first().click();
      await left.waitFor({state:'hidden',timeout:5000});
      assert.ok(await page.locator('.ui-sidebar > :visible').count());
      console.log('crew sheet and room sidebar restored');
    }
    if(errors.length)throw Error(errors.join('\n'));
  } finally {await browser.close()}
})();
