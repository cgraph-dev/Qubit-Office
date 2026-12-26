// Run against the local Vite mock client. Instrument only this test tab.
// Use the normal arrival, go, signal and draw paths. No shipping debug API.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const out = process.env.CITY_FRAMES || '/tmp/city-live-crossings';
const eastWest=process.argv.includes('--east-west');
const sites = eastWest
  ? [[734,272],[2000,344],[2148,576],[1260,468],[1608,540],[1808,576],[2510,328],[4118,532]]
  : [[128,491],[656,308],[684,16],[684,138],[734,272],[1184,605],[2032,368],[3464,368]];
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page=await browser.newPage({viewport:{width:1450,height:940},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>route.request().method()==='GET'?route.continue():route.abort());
    await page.route(/\/ui\/town\/map\.ts(\?|$)/,async route=>{
      const response=await route.fetch();
      let code=await response.text();
      if(eastWest){
        const anchor='const walkers = [...crowd.values()];';
        assert.ok(code.includes(anchor));
        code=code.replace(anchor,`
          if(window.pose && outdoorLocals.length){
            const p=outdoorLocals[0];
            Object.assign(p,{x:4000,y:688,route:[3992,688,3984,688],outside:'',dir:'left'});
            Object.assign(me,{x:4000,y:688,route:[4008,688,4016,688],dir:'right'});
            window.separation=crossingDepth(me)-crossingDepth(p);
          }
          `+anchor);
      }
      const marker='function go(';
      assert.ok(code.includes(marker));
      await route.fulfill({response,body:code.replace(marker,`
        window.crossingRun=(x,y,across)=>{
          touring=false;
          const dx=across?48:0,dy=across?0:48;
          const from=network.nearestWalkable(Math.round((x-dx)/8),Math.round((y-dy)/8),5);
          arrive(from.x*8,from.y*8);
          go(x+dx,y+dy);
          const path=[me.x,me.y,...me.route];
          let closest=Infinity;
          window.midpoint=null;
          window.crossingStep=()=>{
            const distance=Math.hypot(me.x-x,me.y-y);
            // Save the rendered frame synchronously. A locator screenshot can
            // arrive several steps later, after the walker leaves the zebra.
            if(distance<closest && distance<9)window.midpoint=canvas.toDataURL();
            closest=Math.min(closest,distance);
            return {path,closest,distance,x:me.x,y:me.y,left:me.route.length};
          };
          return window.crossingStep();
        };
        `+marker)});
    });
    const results=[];
    for(const hour of [13,23]){
      await page.goto('http://127.0.0.1:4938/?mock=1&city=1&sessions=8&seed=2&hora='+hour);
      await page.waitForFunction(()=>window.crossingRun && document.querySelector('.town-map')?.offsetWidth);
      const map=page.locator('.town-map');
      for(const [x,y] of sites){
        const start=await page.evaluate(([x,y,across])=>window.crossingRun(2*x,2*y,across),[x,y,eastWest || x===734]);
        await page.waitForFunction(()=>{
          const s=window.crossingStep();
          return s.distance<9 || !s.left;
        },null,{timeout:15000}).catch(()=>{});
        const centre=await page.evaluate(()=>window.crossingStep());
        const frame=await page.evaluate(()=>window.midpoint);
        const file=out+'/live-'+hour+'-'+x+'-'+y+'.png';
        if(frame)fs.writeFileSync(file,Buffer.from(frame.split(',')[1],'base64'));
        else await map.screenshot({path:file});
        await page.waitForFunction(()=>!window.crossingStep().left,null,{timeout:12000}).catch(()=>{});
        const end=await page.evaluate(()=>window.crossingStep());
        const row={hour,x,y,closest:centre.closest,arrived:!end.left,travel:Math.hypot(end.x-start.x,end.y-start.y),path:start.path};
        console.log(JSON.stringify(row));
        results.push(row);
      }
      if(eastWest){
        await page.evaluate(()=>{window.crossingRun(4000,688,true);window.pose=true;});
        await page.waitForFunction(()=>window.separation===20,null,{timeout:8500});
        await map.screenshot({path:out+'/pair'+hour+'.png'});
      }
    }
    assert.deepEqual(errors,[]);
    for(const row of results)assert.ok(row.closest<=12 && row.travel>50 && row.arrived,JSON.stringify(row));
  } finally { await browser.close(); }
})();
