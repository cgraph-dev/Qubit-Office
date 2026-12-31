// Exercise the directory and player in an isolated demo. Start at the north
// end of the farm lane so the browser can reload during a long straight.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.CITY_FRAMES||'/tmp/city-bike';
const stage=process.env.CITY_STAGE;
const url='http://127.0.0.1:4747/?mock=1&city=1&lang=en&seed=2&hora=13';
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  const p=await browser.newPage({viewport:{width:1540,height:910},serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const shot=name=>p.screenshot({path:out+'/'+name+'.png'});
  try{
    await p.route('**/*',r=>{
      const u=new URL(r.request().url());
      if(u.origin!==new URL(url).origin||r.request().method()!=='GET')return r.abort();
      if(stage&&(u.pathname==='/'||u.pathname.startsWith('/bundle/')))
        return r.fulfill({path:stage+(u.pathname==='/'?'/index.html':u.pathname)});
      return r.continue();
    });
    await p.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}),{times:1});
    await p.goto(url);
    await p.evaluate(()=>sessionStorage.setItem('qubit-city:view:2:'+location.pathname+location.search,
      JSON.stringify({layout:1,x:1688,y:1696,cx:1688,cy:1696,dir:'down',zoom:26,clock:80,labels:false,classic:false})));
    const mode=m=>p.locator('.town-map[data-travel='+m+']').waitFor({timeout:18000});
    const ready=async()=>{
      await p.reload();
      await p.locator('.town-player').waitFor({timeout:45000});
      await p.locator('.ui-town-loading').waitFor({state:'detached'});
    };
    await ready();
    const travel=p.locator('.crew-route-search select');
    await travel.selectOption('bike',{timeout:6000});
    await p.locator('[data-building=farm] + .crew-walk').click();
    await mode('cycling');
    await shot('mounted');
    await ready();
    const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('qubit-city:view:2:'+location.pathname+location.search)));
    assert.equal(saved.bike,true);
    assert.ok(saved.route.length>0);
    await mode('cycling');
    await shot('resumed');
    await mode('pushing');
    await shot('transfer');
    await mode('cycling');
    await shot('remounted');
    await mode('idle');
    await shot('arrived');
    const arrival=await p.evaluate(()=>{
      window.dispatchEvent(new Event('pagehide'));
      return JSON.parse(sessionStorage.getItem('qubit-city:view:2:'+location.pathname+location.search));
    });
    assert.deepEqual([arrival.x,arrival.y],saved.route.slice(-2));
    assert.equal(arrival.bike,false);
    assert.deepEqual(arrival.route,[]);
    assert.deepEqual(errors,[]);
    console.log('Farm ride, reload, walking transfer, remount and arrival passed');
  }catch(e){await shot('failed');console.error(errors);throw e;}
  finally{await browser.close();}
})();
