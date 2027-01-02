// Local demo only. Set the camera and visitor position through Vite. All
// clicks, reservations, routing and arrivals run in map.ts.
const launchCityBrowser = require('./city-browser.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const out = process.env.CITY_FRAMES || '/tmp/qubit-chairs';
const setup = `
if(!window.seatTest){
 const targets=[...furniture.keys()];
 window.seatTest={
  audit:()=>targets.map((bench,i)=>{
   const [x,y]=bench;
   const near=network.nearestWalkable(Math.round(x/8),Math.round(y/8),30);
   const paths=(facing.has(bench)?[0]:[-1,1]).map(side=>walkToSeat(me,{bench,side})?.length??'FAIL');
   return [i,x,y,facing.get(bench)||'bench',near?.x*8-x,near?.y*8-y,...paths];
  }),
  // Move the real DOM grid under the viewport centre synchronously to
  // detect competing venue and furniture buttons without simulating 125 walks.
  hitGrid(){
    const original=world.style.transform;
    const rect=map.getBoundingClientRect();
    const cx=rect.left+rect.width/2,cy=rect.top+rect.height*.42;
    const missed=[];
    try{
      world.style.transform='scale('+(3/gridScale)+')';
      const origin=world.getBoundingClientRect();
      for(const [i,bench] of targets.entries()){
        const el=seats[benches.indexOf(bench)];
        const dx=cx-origin.left-(el.offsetLeft+el.offsetWidth/2)*3/gridScale;
        const dy=cy-origin.top-(el.offsetTop+el.offsetHeight/2)*3/gridScale;
        world.style.transform='translate('+dx+'px,'+dy+'px) scale('+(3/gridScale)+')';
        const box=el.getBoundingClientRect();
        for(const portion of facing.has(bench)?[.5]:[.25,.75]){
          const top=document.elementFromPoint(box.left+box.width*portion,box.top+box.height/2);
          if(top!==el)missed.push([i,portion,top?.outerHTML.slice(0,100)]);
        }
      }
    }finally{world.style.transform=original}
    return missed;
  },
  aim(i){
    const target=targets[i];
    touring=false;browsing=true;follow.value='';
    const [x,y]=target;
    const start=network.nearestWalkable(Math.round(x/8),Math.round(y/8)+7,24);
    Object.assign(me,walker(start.x*8,start.y*8,me.seed));seat=undefined;
    frameDestination({x,y:y-14,w:245,h:180},48);
    return benches.indexOf(target);
  },
  state:i=>[seat?.bench===targets[i],me.route.length,seat?.side,me.x,me.y]
 }
}
`;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const {createServer}=await import('vite');
  const server=await createServer({server:{host:'127.0.0.1',port:4874},plugins:[{
    name:'cafe-visit',enforce:'pre',transform(src,id){
      if(!id.endsWith('/ui/town/map.ts'))return;
      const start='if (draw && touring && clock >= nextStop)';
      assert(src.includes(start));
      return src.replace(start,setup+start);
    }
  }]});
  await server.listen();
  const browser=await launchCityBrowser();
  try {
    const touch=process.argv.includes('--touch');
    const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:910},
      hasTouch:touch,isMobile:touch && process.env.CITY_BROWSER!=='firefox',deviceScaleFactor:touch?2:1,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    await page.goto(server.resolvedUrls.local[0]+'?mock=1&city=demo&speed=0.001&sessions=24&lang=en&seed=2&hora=13');
    await page.locator('.ui-splash').waitFor({state:'detached',timeout:90000});
    if(!await page.locator('dialog.town[open]').count())await page.getByRole('button',{name:'Map',exact:true}).click();
    await page.waitForFunction(()=>window.seatTest);
    const rows=await page.evaluate(()=>window.seatTest.audit());
    fs.writeFileSync(out+'/routes.json',JSON.stringify(rows));
    assert.deepEqual(rows.filter(row=>row.includes('FAIL')),[]);
    console.log(rows.length,'targets',rows.reduce((n,r)=>n+r.length-6,0),'approaches');
    const missed=await page.evaluate(()=>window.seatTest.hitGrid());
    fs.writeFileSync(out+'/missed.json',JSON.stringify(missed));
    console.log('Missed grid hits',missed.length);
    const indices=process.argv.slice(2).filter(v=>/^\d+$/.test(v)).map(Number);
    for(const i of indices.length?indices:[28,27]){
      const id=await page.evaluate(i=>window.seatTest.aim(i),i);
      const el=page.locator('.town-map [data-bench="'+id+'"]');
      await page.waitForTimeout(750);
      if(touch)await el.tap({timeout:4000});else await el.click({timeout:4000});
      await page.waitForFunction(i=>window.seatTest.state(i)[0]&&!window.seatTest.state(i)[1],i,{timeout:8000});
      assert.equal(await el.getAttribute('data-seat-state'),'seated');
      console.log(i,await page.evaluate(i=>window.seatTest.state(i),i));
      await page.waitForTimeout(250);
      assert.equal(await el.getAttribute('aria-current'),'location');
      assert.deepEqual(await el.evaluate(node=>{
        const css=getComputedStyle(node);
        return [css.backgroundColor,css.backgroundImage];
      }),['rgba(0, 0, 0, 0)','none'],'seat must not obscure the seated character');
      await page.screenshot({path:out+'/'+i+(touch?'-touch':'')+'.png'});
      await el.press('Enter');
      await page.waitForFunction(i=>!window.seatTest.state(i)[0],i,{timeout:2000});
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(missed,[]);
  } finally {await browser.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
