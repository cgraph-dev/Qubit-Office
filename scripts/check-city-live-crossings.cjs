// Run against the local Vite mock client. Instrument only this test tab.
// Use the normal arrival, go, signal and draw paths. No shipping debug API.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const out = process.env.CITY_FRAMES || '/tmp/city-live-crossings';
const sites = [[128,491],[656,308],[684,16],[684,138],[734,272],[1184,605],[2032,368],[3464,368]];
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
      const code=await response.text();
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
          window.crossingStep=()=>{
            const distance=Math.hypot(me.x-x,me.y-y);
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
        const start=await page.evaluate(([x,y])=>window.crossingRun(2*x,2*y,x===734),[x,y]);
        await page.waitForFunction(()=>{
          const s=window.crossingStep();
          return s.distance<9 || !s.left;
        },null,{timeout:15000}).catch(()=>{});
        const centre=await page.evaluate(()=>window.crossingStep());
        await map.screenshot({path:out+'/live-'+hour+'-'+x+'-'+y+'.png'});
        await page.waitForFunction(()=>!window.crossingStep().left,null,{timeout:12000}).catch(()=>{});
        const end=await page.evaluate(()=>window.crossingStep());
        const row={hour,x,y,closest:centre.closest,arrived:!end.left,travel:Math.hypot(end.x-start.x,end.y-start.y),path:start.path};
        console.log(JSON.stringify(row));
        results.push(row);
      }
    }
    assert.deepEqual(errors,[]);
    for(const row of results)assert.ok(row.closest<=12 && row.travel>50 && row.arrived,JSON.stringify(row));
  } finally { await browser.close(); }
})();
