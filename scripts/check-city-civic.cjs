// Intersect the actual walk grid with both arms of the sampled civic loop.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
  const b = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await b.newPage();
    const code = require('esbuild').buildSync({
      stdin:{resolveDir:path.resolve(__dirname,'../client/src/ui/town'),contents:`
        import { streetFleet, walking } from './harbor';
        import { zebras, advanceWalker } from './yielding';
        window.audit = () => {
          const {vehicles, paths} = streetFleet();
          const cars = vehicles.fleets[1];
          const stops = new Set(cars[0].lane.stops.map(s=>s.zebra));
          const missing = new Set();
          for(const p of paths[1]){
            for(let x=Math.ceil((p.x-5)/4);x<=(p.x+5)/4;x++)
              for(let y=Math.ceil((p.y-5)/4);y<=(p.y+5)/4;y++){
                if (!walking.walkable(x,y) || Math.hypot(p.x-4*x,p.y-4*y)>5) continue;
                if(![...stops].some(i=>Math.hypot(zebras[i].x-4*x,zebras[i].y-4*y)<=14))
                  missing.add([4*x,4*y].join(','));
              }
          }
          let count=0, contacts=0, pending=0;
          for(let round=0;round<6;round++){
            const walkers = [...stops].map(i=>{
              const z=zebras[i];
              const at=d=>[2*z.x+(z.verticalRoad?d:0),2*z.y+(z.verticalRoad?0:d)];
              const s=round%2?1:-1;
              const [x,y]=at(-32*s);
              return {x,y,route:Array.from({length:8},(_,j)=>at((j-3)*8*s)).flat()};
            });
            count+=walkers.length;
            for(let frame=0;frame<450;frame++){
              const held=vehicles.advance(1/30,walkers);
              for(const w of walkers){
                if(!w.route.length || held.has(w)) continue;
                advanceWalker(w,1/30);
                for(const car of cars){
                  const p=car.lane.points[Math.floor(car.position)];
                  const dx=w.x/2-p.x,dy=w.y/2-p.y;
                  const c=Math.cos(p.angle),s=Math.sin(p.angle);
                  if(Math.abs(dx*c+dy*s)<14 && Math.abs(dx*s-dy*c)<5) contacts++;
                }
              }
            }
            pending+=walkers.filter(w=>w.route.length).length;
          }
          return {count,contacts,pending,unmarked:[...missing]};
        };`},bundle:true,write:false
    });
    await page.addScriptTag({content:code.outputFiles[0].text});
    const result=await page.evaluate(()=>window.audit());
    console.log(result);
    assert.ok(result.count>=12);
    assert.equal(result.contacts,0);
    assert.equal(result.pending,0);
    assert.deepEqual(result.unmarked,[]);
  } finally { await b.close(); }
})();
