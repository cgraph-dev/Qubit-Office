// Run the real town UI with four demo agents starting at the station pole.
// Inject the initial conditions only into this local Vite server.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.CITY_FRAMES||'/tmp/qubit-feeder';
const seed=`
if(window.feedStart && !window.feedIds && crowd.size>=4){
  const ids=window.feedIds=[...crowd.keys()].slice(0,4);
  for(const id of ids){
    const p=crowd.get(id);
    Object.assign(p,walker(320,704,p.seed));
    rides.passengers.set(id,{line:0,from:0,to:1,service:'bus',destination:'depot'});
  }
  const first=rides.passengers.get(ids[0]);
  reserveDeparture(first,clock+2,rides.passengers.values());
  clock=first.departure-3;
  touring=false;
  browsing=true;follow.value="";
  frameDestination({x:290,y:655,w:220,h:190},48);
}
`;
const probe=`
if(window.feedIds){
  window.feedState=window.feedIds.map(id=>{
    const j=rides.passengers.get(id), p=crowd.get(id);
    if(!j||!p)return null;
    return {phase:journeyPhase(j,clock),seat:j.seat,departure:j.departure,
      x:journeyPhase(j,clock)!=='waiting'?p.x:p.reservation?p.reservation.bench[0]+p.reservation.side*8:p.x+p.curbOffset};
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
    for(const phase of ['waiting','boarding','riding']){
      await page.waitForFunction(p=>window.feedState?.[p==='boarding'?'some':'every'](s=>s?.phase===p),phase);
      const state=await page.evaluate(()=>window.feedState);
      console.log(phase,state);
      await page.locator(".town-map").screenshot({path:out+'/'+phase+'.png'});
      assert.equal(new Set(state.map(s=>s.departure)).size,1);
      assert.equal(new Set(state.map(s=>s.seat)).size,4);
      if(phase==='waiting')assert.equal(new Set(state.map(s=>s.x)).size,4);
    }
    assert.equal(await page.evaluate(()=>!!window.shifted),false,'queue changed position before boarding');
    assert.deepEqual(errors,[]);
  }finally{await browser.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
