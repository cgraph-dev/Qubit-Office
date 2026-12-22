const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { junctions } = require('tsx/cjs/api').require('../client/src/ui/town/geography.ts', __filename);
const { width, height } = require('tsx/cjs/api').require('../client/src/ui/town/harbor.ts', __filename);
const cityWidth=width/2, cityHeight=height/2;
(async () => {
  const b = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const p = await b.newPage({viewport:{width:1440,height:910},serviceWorkers:'block'});
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(()=>localStorage.setItem('qubit-city-local-weather','rain'));
    await p.goto((process.env.CITY_URL || 'http://127.0.0.1:4747')+'/?mock=1&city=1&sessions=6&hora=23&seed=2&lang=en');
    const map = p.locator('.town-map');
    await map.waitFor();
    const rect = await map.boundingBox();
    const cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
    await map.evaluate((el,[x,y])=>{
      for(let i=0;i<14;i++) el.dispatchEvent(new WheelEvent('wheel',{clientX:x,clientY:y,deltaY:-10}));
    },[cx,cy]);
    await p.waitForTimeout(500);
    const offset = ([x,y]) => map.locator('.town-terrain').evaluate((el,[u,v,a,b])=>{
      const r=el.getBoundingClientRect();
      return [a-r.x-u*r.width,b-r.y-v*r.height];
    },[x/cityWidth,y/cityHeight,cx,cy]);
    for (const [i,point] of junctions.entries()) {
      const [dx,dy] = await offset(point);
      await p.mouse.move(cx,cy);
      await p.mouse.down();
      await p.mouse.move(cx+12,cy); // capture the pointer before a long pan
      await p.mouse.move(cx+dx,cy+dy);
      await p.mouse.up();
      await p.waitForTimeout(240);
      const delta=await offset(point);
      assert.ok(Math.hypot(...delta)<3, 'missed '+point+' by '+delta);
      if (process.env.CITY_SHEET) await p.screenshot({
        path:process.env.CITY_SHEET+'-'+String(i).padStart(2,'0')+'.png',
        clip:{x:cx-140,y:cy-97,width:280,height:194}
      });
    }
    assert.equal(await p.evaluate(()=>localStorage.getItem('qubit-city-local-weather')),'rain');
    assert.deepEqual(errors,[]);
    console.log(junctions.length,'junctions centered in rain at 23:00');
  } finally { await b.close(); }
})();
