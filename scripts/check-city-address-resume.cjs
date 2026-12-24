// Feed a saved trip into the built demo, then let its own clock, gates,
// queueing and dispatch run. This isolated browser never touches user saves.
const {chromium}=require('playwright-core');
const {require:load}=require('tsx/cjs/api');
const {localAddresses}=load('../client/src/ui/town/addressVisits.ts',__filename);
const {residents}=load('../shared/residents.ts',__filename);
const assert=require('node:assert/strict');
const out=process.env.CITY_FRAMES||'/tmp/street-surfaces';
const url=(process.env.CITY_URL||'http://127.0.0.1:4747')+'/?mock=1&city=1&lang=en';
(async()=>{
  require('node:fs').mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const p=await browser.newPage({viewport:{width:1460,height:840}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const walkers=localAddresses.map(({x,y,id},i)=>({
      name:residents[i][0],x,y:y+8,route:[x,y],entered:0,pause:0,outside:'',target:id,visits:0,
    }));
    const focus=localAddresses.at(-4);
    await p.route(url,route=>route.fulfill({contentType:'text/html',body:'<!doctype html>'}),{times:1});
    await p.goto(url);
    await p.evaluate(({walkers,focus})=>{
      sessionStorage.setItem('qubit-city:view:2:'+location.pathname+location.search,JSON.stringify({
        walkers,zoom:17,cx:focus.x,cy:focus.y-32,classic:false,labels:false,
        x:3032,y:1008,route:[],dir:'down',clock:100,
      }));
    },{walkers,focus});
    await p.reload();
    await p.locator('#city-boot').waitFor({state:'detached',timeout:60000});
    await p.locator('.town-terrain > canvas').first().waitFor();
    await p.locator('.ui-town-loading').waitFor({state:'detached'});
    const read=()=>p.evaluate(()=>{
      window.dispatchEvent(new Event('pagehide'));
      return JSON.parse(sessionStorage.getItem('qubit-city:view:2:'+location.pathname+location.search));
    });
    const start=await read();
    console.log('Camera',start.cx,start.cy,start.zoom,focus);
    assert.equal(start.cx,focus.x);
    assert.equal(start.cy,focus.y-32);
    const arrivals=new Set(),departures=new Set();
    let state,photo=false;
    for(let i=0;i<200;i++){
      state=await read();
      for(const w of walkers){
        const person=state.walkers.find(a=>a.name===w.name);
        if(person?.target===w.target && !person.route.length && person.visits===1 &&
           person.x===w.x && person.y===w.y-8 && state.clock>person.entered+.4 && person.pause>state.clock+.4)
          arrivals.add(w.name);
        if(arrivals.has(w.name)&&person.target!==w.target&&person.route.length)departures.add(w.name);
      }
      if(!photo && arrivals.size===walkers.length){
        await p.screenshot({path:out+'/inside.png'});
        photo=true;
      }
      if(departures.size===walkers.length||state.clock>125)break;
      await p.waitForTimeout(125);
    }
    await p.screenshot({path:out+'/leaving.png'});
    console.log({clock:state.clock,arrived:arrivals.size,departed:departures.size,
      missing:walkers.filter(w=>!departures.has(w.name)).map(w=>w.target)});
    assert.deepEqual(errors,[]);
    assert.equal(arrivals.size,25);
    assert.equal(departures.size,25);
  }finally{await browser.close();}
})();
