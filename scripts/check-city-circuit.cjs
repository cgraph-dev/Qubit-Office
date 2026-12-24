// Run the built demo's background simulation with accelerated animation frames.
// Do not assign routes, inject walkers, or override the production dispatcher.
const {chromium}=require('playwright-core');
const {require:load}=require('tsx/cjs/api');
const {lots}=load('../client/src/ui/town/harbor.ts',__filename);
const {addressLots}=load('../client/src/ui/town/addressVisits.ts',__filename);
const gates={...lots,...addressLots};
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.CITY_FRAMES||'/tmp/street-surfaces';
const url=(process.env.CITY_URL||'http://127.0.0.1:4747')+'/?mock=1&city=1&lang=en';
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const p=await browser.newPage({viewport:{width:1440,height:840}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url);
    await p.locator('.town-terrain > canvas').first().waitFor({timeout:60000});
    await p.locator('.ui-town-loading').waitFor({state:'detached'});
    const result=await p.evaluate(async sites=>{
      const map=document.querySelector('.town-map');
      const raf=window.requestAnimationFrame.bind(window);
      let queue=[];
      window.requestAnimationFrame=fn=>queue.push(fn);
      await new Promise(raf);
      map.hidden=true;
      const key='qubit-city:view:2:'+location.pathname+location.search;
      let now=performance.now(),clock;
      const inbound={},visits={},outbound={},completed={};
      for(let i=0;i<4800;i++){
        now+=250;
        const batch=queue;
        queue=[];
        batch.forEach(fn=>fn(now));
        if(i%4)continue;
        window.dispatchEvent(new Event('pagehide'));
        const state=JSON.parse(sessionStorage.getItem(key));
        clock=state.clock;
        for(const w of state.walkers){
          const {name,target,route,x,y}=w;
          const visit=visits[name];
          if(visit && target!==visit.site && route.length && Math.hypot(x-visit.x,y-visit.y)>=8){
            outbound[name]={...visit,departed:clock,next:target};
            delete visits[name];
          }
          if(route.length){
            inbound[name]={target,end:route.slice(-2),count:w.visits};
          }else{
            const trip=inbound[name];
            if(trip?.target===target && trip.count+1===w.visits && trip.end[0]===x && trip.end[1]===y &&
                w.entered<clock && w.pause>clock){
              const leg=outbound[name];
              if(leg?.next===target){
                completed[leg.site]??={...leg,reached:w.entered,nextX:x,nextY:y};
                delete outbound[name];
              }
              visits[name]={site:target,name,x,y,arrived:w.entered,until:w.pause,approach:w.outside};
              delete inbound[name];
            }
          }
        }
        if(sites.every(site=>completed[site]))break;
      }
      return {clock,missing:sites.filter(s=>!completed[s]),completed};
    },Object.keys(gates));
    fs.writeFileSync(out+'/circuit.json',JSON.stringify(result,null,2)+'\n');
    console.log(result.clock,Object.keys(result.completed).length,result.missing,errors.slice(0,3));
    assert.deepEqual(errors,[]);
    assert.deepEqual(result.missing,[]);
    assert.equal(Object.keys(result.completed).length,Object.keys(gates).length);
    for(const v of Object.values(result.completed)){
      assert.deepEqual([v.x,v.y],gates[v.site].slice(0,2));
      assert.deepEqual([v.nextX,v.nextY],gates[v.next].slice(0,2));
      assert.ok(v.reached>=v.departed && v.departed>=v.until && v.until>v.arrived);
    }
  } finally {await browser.close();}
})();
