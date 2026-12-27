// Local demo only. Set the camera and starting riders through Vite. All
// departures, boarding, driving, gate queues and onward walks run in map.ts.
const launchCityBrowser = require('./city-browser.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const out = process.env.CITY_FRAMES || '/tmp/qubit-platforms';
const setup = `
if (!window.platformDemo) {
  const cases = [['hall','tech'],['tech','hall'],['studio','cinema'],['cinema','studio']];
  const trips = cases.map(([origin,destination])=>{
    const line=lines.findIndex(l=>l.stops.some(s=>s[2]===origin)&&l.stops.some(s=>s[2]===destination));
    const index=site=>lines[line].stops.findIndex(s=>s[2]===site);
    return {line,from:index(origin),to:index(destination),service:'bus',destination};
  });
  const targets=trips.map(j=>platform(j));
  window.platformDemo={
    keys:targets.map(([x,y])=>x/2+'/'+y/2),
    aim(i){
      touring=false;
      browsing=true;
      follow.value='';
      const [x,y]=targets[i];
      frameDestination({x,y:y-14,w:245,h:180},48);
    },
    start(){
      const ids=[...crowd.keys()].filter(id=>idle.has(id)&&!rides.passengers.has(id)).slice(0,trips.length);
      if(ids.length!==trips.length)throw Error('Insufficient demo riders');
      this.history=ids.map((id,i)=>{
        const p=crowd.get(id),j=trips[i];
        Object.assign(p,walker(...targets[i],p.seed));
        rides.passengers.set(id,j);
        return {id,destination:j.destination,phases:[],target:lots[j.destination].slice(0,2)};
      });
    }
  };
}
`;
const observe = `
for(const record of window.platformDemo.history??[]){
  const p=crowd.get(record.id),j=rides.passengers.get(record.id);
  if(!p||record.phases.at(-1)==='door')continue;
  const phase=j?journeyPhase(j,clock):
    (p.inside===record.destination||p.outside===record.destination)?'door':
    p.destination===record.destination?'onward':'lost';
  if(record.phases.at(-1)!==phase)record.phases.push(phase);
  if(phase==='onward' && !record.end)record.end=p.route.slice(-2);
}
`;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const {createServer}=await import('vite');
  const server=await createServer({server:{host:'127.0.0.1',port:4874},plugins:[{
    name:'platform-cases',enforce:'pre',transform(src,id){
      if(!id.endsWith('/ui/town/map.ts'))return;
      const start='if (draw && touring && clock >= nextStop)',end='if (!classic) queueCafe(';
      assert(src.includes(start)&&src.includes(end));
      return src.replace(start,setup+start).replace(end,observe+end);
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
    await page.locator('.ui-splash').waitFor({state:'detached'});
    if(!await page.locator('dialog.town[open]').count())await page.getByRole('button',{name:'Map',exact:true}).click();
    await page.waitForFunction(()=>window.platformDemo);
    const keys=await page.evaluate(()=>window.platformDemo.keys);
    const controls=page.locator('.town-terrain [data-platform]');
    assert.equal(await controls.count(),42);
    assert.equal(await controls.locator('xpath=self::*[@data-bench]').count(),42);
    const capture=name=>page.locator('.town-map').screenshot({path:out+'/'+name+'.png'});
    const aim=async i=>{
      await page.evaluate(n=>window.platformDemo.aim(n),i);
      await page.waitForTimeout(450);
    };
    if(touch){
      for(const [width,height] of [[390,844],[844,390],[768,1024]]){
        await page.setViewportSize({width,height});
        for(const [i,key] of keys.entries()){
          await aim(i);
          const stop=page.locator('[data-platform="'+key+'"]');
          const box=await stop.boundingBox();
          const name=width+'-'+i;
          await page.screenshot({path:out+'/map-'+name+'.png'});
          await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
          const panel=page.locator('.city-departures[open]');
          await panel.waitFor({timeout:4000});
          assert.equal(await panel.getAttribute('aria-label'),await stop.getAttribute('aria-label'));
          await panel.locator('summary').tap();
          const bounds=await panel.boundingBox();
          assert(bounds.x>=0 && bounds.y>=0 && bounds.x+bounds.width<=width && bounds.y+bounds.height<=height);
          assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth));
          assert.equal(await panel.locator('.city-flare').count(),0,'overlay on route names');
          await page.screenshot({path:out+'/dialog-'+name+'.png'});
          await panel.locator('button').last().tap();
          await panel.waitFor({state:'detached'});
          console.log(name,key,'touch passed');
        }
      }
      assert.deepEqual(errors,[]);
      return;
    }
    for(const [i,key] of keys.entries()){
      await aim(i);
      const stop=page.locator('[data-platform="'+key+'"]');
      const label=await stop.getAttribute('aria-label');
      await capture('platform-'+i);
      const box=await stop.boundingBox();
      await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
      const dialog=page.locator('.city-departures[open]');
      await dialog.waitFor({timeout:3000});
      assert.equal(await dialog.getAttribute('aria-label'),label);
      await dialog.locator('summary').click();
      assert(await dialog.locator('details button').count()>0);
      await page.keyboard.press('Escape');
      await dialog.waitFor({state:'detached'});
      await stop.focus();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowLeft');
      assert(await stop.evaluate(el=>document.activeElement===el));
      await page.keyboard.press('Enter');
      await dialog.waitFor({timeout:3000});
      assert.equal(await dialog.getAttribute('aria-label'),label);
      await page.keyboard.press('Escape');
      await dialog.waitFor({state:'detached'});
      console.log(key,label);
    }
    await aim(2);
    await page.evaluate(()=>window.platformDemo.start());
    const history=()=>page.evaluate(()=>window.platformDemo.history);
    try {
      await page.waitForFunction(()=>window.platformDemo.history.every(r=>r.phases.length));
      await capture('queue');
      await page.waitForFunction(()=>window.platformDemo.history[2].phases.includes('boarding'));
      await capture('boarding');
      await page.waitForFunction(()=>window.platformDemo.history.every(r=>r.phases.includes('door')),null,{timeout:100000});
    } finally {
      const records=await history();
      console.log(records);
      fs.writeFileSync(out+'/journeys.json',JSON.stringify(records,null,2));
    }
    for(const r of await history()){
      assert.deepEqual(r.phases,['waiting','boarding','riding','alighting','onward','door']);
      assert.deepEqual(r.end,r.target);
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close();await server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
