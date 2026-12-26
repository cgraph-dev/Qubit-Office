// Run the real town UI with demo agents starting at the station or ferry.
// Inject the initial conditions only into this local Vite server.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.CITY_FRAMES||'/tmp/qubit-feeder';
const returning=process.argv.includes('--return');
const ferry=returning||process.argv.includes('--ferry');
const mainland='{x:3632,y:1380,w:280,h:220}', island='{x:4224,y:1475,w:280,h:220}';
const count=ferry?2:4;
const seed=`
if(window.feedStart && !window.feedIds && crowd.size>=${count}){
  const ids=window.feedIds=[...crowd.keys()].slice(0,${count});
  for(const id of ids){
    const p=crowd.get(id);
    Object.assign(p,walker(${returning?"4224,1520":ferry?"3632,1344":"320,704"},p.seed));
    rides.passengers.set(id,${returning?"{...islandTrip(...lots.island.slice(0,2),'tower',lots,directions).plan}":ferry?"{...islandTrip(...lots.tower.slice(0,2),'island',lots,directions).plan}":"{line:0,from:0,to:1,service:'bus',destination:'depot'}"});
  }
  const first=rides.passengers.get(ids[0]);
  reserveDeparture(first,clock+2,rides.passengers.values());
  clock=first.departure-${ferry?3:10};
  touring=false;
  browsing=true;follow.value="";
  frameDestination(${returning?island:ferry?mainland:"{x:290,y:655,w:220,h:190}"},48);
}
if(${ferry} && window.feedIds && !window.atDestination && clock>rides.passengers.get(window.feedIds[0]).arrival-2){
  window.atDestination=true;
  frameDestination(${returning?mainland:island},48);
}
`;
const probe=`
if(window.feedIds){
  window.feedState=window.feedIds.map(id=>{
    const j=rides.passengers.get(id), p=crowd.get(id);
    if(!p)return null;
    if(!j)return {phase:'landed',x:p.x,y:p.y,destination:p.destination};
    return {phase:journeyPhase(j,clock),seat:j.seat,departure:j.departure,
      remaining:j.departure-clock,x:journeyPhase(j,clock)!=='waiting'?p.x:j.service==='yacht'?p.y+pierOffset(j,p.curbOffset):p.reservation?p.reservation.bench[0]+p.reservation.side*8:p.x+p.curbOffset};
  });
  const state=window.feedState;
  if(!window.initialLine)window.initialLine=state;
  if(state.some((s,i)=>s?.phase==='waiting' && s.x!==window.initialLine[i].x))
    window.shifted=true;
}
`;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const {createServer}=await import('vite');
  const server=await createServer({server:{host:'127.0.0.1',port:4872},plugins:[{
    name:'station-scenario',enforce:'pre',transform(src,id){
      if(!id.endsWith('/ui/town/map.ts'))return;
      const start='if (draw && touring && clock >= nextStop)',end='if (!classic) queueCafe(';
      assert(src.includes(start)&&src.includes(end));
      return src.replace(start,seed+start).replace(end,probe+end);
    }
  }]});
  await server.listen();
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:910},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    await page.goto(server.resolvedUrls.local[0]+'?mock=1&city=demo&speed=0.001&sessions=24&lang=en&seed=2&hora=13');
    await page.locator('.ui-splash').waitFor({state:'detached'});
    if(!await page.locator('dialog.town[open]').count())await page.getByRole('button',{name:'Map',exact:true}).click();
    await page.locator('.town-terrain > canvas').first().waitFor();
    await page.waitForTimeout(2000);
    await page.evaluate(()=>{window.feedStart=true});
    for(const phase of ['waiting','boarding','riding',...(ferry?['alighting']:[])]){
      await page.waitForFunction(p=>window.feedState?.[['boarding','alighting'].includes(p)?'some':'every'](s=>s?.phase===p && s.remaining<2.1),phase);
      const state=await page.evaluate(()=>window.feedState);
      assert(state.every(Boolean));
      console.log(phase,state);
      await page.locator(".town-map").screenshot({path:out+'/'+phase+'.png'});
      assert.equal(new Set(state.map(s=>s.departure)).size,1);
      assert.equal(new Set(state.map(s=>s.seat)).size,count);
      if(phase==='waiting')assert.equal(new Set(state.map(s=>s.x)).size,count);
    }
    if(ferry){
      await page.waitForFunction(()=>window.feedState.every(s=>s?.phase==='landed'));
      const landed=await page.evaluate(()=>window.feedState);
      for(const rider of landed){
        assert.equal(rider.destination,returning?'tower':'island');
        assert(Math.abs(rider.x-(returning?3632:4224))<12);
        assert(Math.abs(rider.y-(returning?1344:1520))<32);
      }
      console.log('landed',landed);
      await page.locator('.town-map').screenshot({path:out+'/landed.png'});
    }
    assert.equal(await page.evaluate(()=>!!window.shifted),false,'queue changed position before boarding');
    assert.deepEqual(errors,[]);
  }finally{await browser.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
