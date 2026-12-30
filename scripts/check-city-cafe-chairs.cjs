// Local demo only. Set the camera and visitor position through Vite. All
// clicks, reservations, routing and arrivals run in map.ts.
const launchCityBrowser = require('./city-browser.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const out = process.env.CITY_FRAMES || '/tmp/qubit-chairs';
const bluff=process.argv.includes('--bluff');
const meadow=process.argv.includes('--meadow');
const lake=process.argv.includes('--lake');
const surf=process.argv.includes('--surf');
const courts=process.argv.includes('--courts');
const beach=process.argv.includes('--loungers');
const cove=process.argv.includes('--cove-approach');
const fishing=process.argv.includes('--fishing-pier');
const promenade=process.argv.includes('--promenade');
const terrace=process.argv.includes('--terrace');
const resort=terrace||fishing||cove||process.argv.includes('--resort');
const arrivals=process.argv.includes('--arrivals');
const shore=process.argv.includes('--shore');
const entry=process.argv.includes('--market-entry');
const sports=entry||shore||arrivals||process.argv.includes('--sports');
const cape=process.argv.includes('--cape');
const landing=process.argv.includes('--dune-deck');
const dunes=process.argv.includes('--dunes');
const setup = `
if (!window.cafeTest) {
  const publicBenches=points=>points.map(([u,v])=>benches.find(([x,y])=>x===u*2 && y===v*2));
  const targets=${promenade?'promenadeBenches':entry?'publicBenches(entrySeats)':shore?'publicBenches(shoreSeats)':arrivals?'publicBenches(arrivalSeats)':sports?'publicBenches(sportsSeats)':cape?'publicBenches([...capeLookout.seats,...seaTerrace.seats])':landing?'publicBenches(duneBenches)':surf?'publicBenches([...surfBays.map(b=>b.seat),...lookoutSeats])':terrace?'resortAisles.filter(a=>a.dining).flatMap(a=>a.seats)':resort?'resortSeats':bluff?'publicBenches(bluffSeats)':meadow?'publicBenches(meadowSeats)':lake?'publicBenches(lakeDecks.flatMap(d=>d.seats))':dunes?'duneSeats':courts?'courtSeats':beach?'loungerSeats':'cafeSeats'};
  let target=${promenade||sports||cape||landing||surf||resort||lake||bluff||meadow?'targets[0]':dunes?'targets[5]':beach?"targets.find(([x,y])=>x===9984 && y===2568)":courts?"targets[2]":"targets[8]"};
  window.cafeTest={
    count:targets.length,
    aim(index){
      if(index!==null)target=targets[index];
      touring=false;
      browsing=true;
      follow.value='';
      const [x,y]=target;
      Object.assign(me,walker(${promenade?"x,1632":terrace?"8288,1824":fishing?"8768,2016":cove?"8928,1744":entry?"x+48,2032":shore?"x+32,704":arrivals?"x+48,-1496":sports?"x+(index%2?-48:48),index<4?664:fanWalk*2":cape?"x,(index<2?capeLookout.aisle:seaTerrace.level)*2":landing?"11280,2032":surf?"index<2?surfBays[index].link[0]*2:pierAxis*2,index<2?surfBays[index].link[1]*2:(pierEnd-48)*2":resort?"x+72,y+(index===52?40:24)":bluff?"bluffLinks[index][2]*2,bluffLinks[index][3]*2":meadow?"(index?580:388)*2,(index?-972:-944)*2":lake?"lakeDecks[Math.floor(index/2)].gate*2,1104":dunes?"11568,1440":beach?"9896,2368":courts?"marketExits[Math.floor(index/2)][index%2].x*2,marketAisle*2":"x-24,y-64"},me.seed));
      frameDestination({x,y:y-14,w:245,h:180},48);
      return benches.indexOf(target);
    },
    state(){return [seat?.bench===target,seat?.side,me.route.length,me.x,me.y,...target];}
  };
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
      return ("import {promenadeBenches,resortSeats,resortAisles} from './resortAccess';\nimport {bluffSeats} from './hillPlan';\nimport {bluffLinks} from './summitPlan';\nimport {meadowSeats} from './summitPlan';\nimport {shoreSeats,arrivalSeats,sportsSeats,fanWalk,capeLookout,seaTerrace,lakeDecks} from './stadiumPlan';\nimport {entrySeats,duneDeck,duneBenches,pierAxis,pierEnd,surfBays,lookoutSeats,marketExits,marketAisle,courtSeats,loungerSeats,duneSeats,cafeSeats} from './southBeachPlan';\n")+src.replace(start,setup+start);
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
    await page.waitForFunction(()=>window.cafeTest);
    const count=await page.evaluate(()=>window.cafeTest.count);
    assert.equal(count,promenade?20:entry?4:shore?2:arrivals?4:sports?6:cape?4:landing?2:surf?4:terrace?8:resort?80:bluff||meadow?2:lake?4:dunes?10:beach?60:courts?8:24);
    for(const index of promenade?Array.from({length:10},(_,i)=>i*2+(touch?1:0)):terrace?(touch?[1,3,5,7]:[0,2,4,6]):fishing?(touch?[65,67]:[64,66]):cove?[76,77,78,79]:entry?[0,1,2,3]:shore?[0,1]:arrivals?[0,1,2,3]:sports?[0,1,2,3,4,5]:cape?[0,1,2,3]:landing?[0,1]:surf?[0,1,2,3]:resort?[0,52,64]:courts?[0,3,4,7]:lake||bluff||meadow?Array.from({length:count},(_,i)=>i):[null]){
      const id=await page.evaluate(i=>window.cafeTest.aim(i),index);
      assert(id>=0);
      const chair=page.locator('.town-map [data-bench="'+id+'"]');
      await page.waitForTimeout(800);
      const capture=name=>page.locator('.town-map').screenshot({path:out+'/'+(promenade?'walk-'+index+'-':terrace?'table-'+index+'-':entry?'entry-'+index+'-':shore?'shore-'+index+'-':sports?'sports-'+index+'-':cape?'cape-'+index+'-':landing?'landing-'+index+'-':surf?'surf-'+index+'-':resort?'resort-'+index+'-':bluff?'bluff-'+index+'-':meadow?'meadow-'+index+'-':lake?'lake-'+index+'-':dunes?'dune-':beach?'sun-':courts?'court-'+index+'-':'')+name+(touch?'-touch':'')+'.png'});
      await capture('ready');
      const click={timeout:5000};
      if(promenade||courts||surf||landing||cape||sports){
        const bounds=await chair.boundingBox();
        click.position={x:bounds.width*(touch?.75:.25),y:bounds.height/2};
      }
      if(touch)await chair.tap(click);else await chair.click(click);
      await page.waitForFunction(()=>window.cafeTest.state()[0] && !window.cafeTest.state()[2],null,{timeout:20000});
      const result=await page.evaluate(()=>window.cafeTest.state());
      console.log(result);
      assert.equal(result[0],true);
      assert.equal(Math.abs(result[1]),(lake||bluff||meadow||promenade||courts||surf||landing||cape||sports)?1:0);
      assert.equal(result[2],0);
      if(promenade||courts||surf||landing||cape||sports){
        assert.equal(result[1],touch?1:-1);
        assert.deepEqual(result.slice(3,5),[result[5]+8*result[1],result[6]]);
      }else assert.deepEqual(result.slice(3,5),result.slice(5));
      await capture('seated');
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close();await server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
