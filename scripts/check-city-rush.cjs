// Use the same SVG sampler, route switch and service clock as the live map.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
  const b = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await b.newPage();
    const code = require('esbuild').buildSync({
      stdin:{resolveDir:path.resolve(__dirname,'../client/src/ui/town'),contents:`
        import { streetFleet } from './harbor';
        import { timetable, vehicleAt } from './journeys';
        import { zebras } from './yielding';
        window.rush = () => {
          const {vehicles, paths} = streetFleet();
          const cars = vehicles.fleets[4];
          const lanes = new Set();
          const crossings = zebras.filter(z => z.x >= 2000 && z.y >= 344);
          const buses = (t) => [3,4].flatMap(line =>
            Array.from({length:timetable(line).count}, (_,i) => vehicleAt(line,t,i)));
          let contacts=0, first;
          let closest = Infinity, at, longest = 0, requests = 0;
          const stalled = cars.map(() => 0);
          for (let frame=0;frame<18000;frame++) {
            const t=frame/30;
            const z=crossings[Math.floor(t/12)%crossings.length];
            const walkers = t%12<4 ? [{x:2*z.x,y:2*z.y,route:[]}] : [];
            if (frame%360===0) requests++;
            const services = buses(t);
            vehicles.advance(1/30,walkers,services,s=>buses(t+s));
            cars.forEach((car,i) => {
              lanes.add(car.lane.points === paths[4] ? 'main' : 'bypass');
              stalled[i] = car.speed<.05 ? stalled[i]+1 : 0;
              longest = Math.max(longest,stalled[i]);
              const p=car.lane.points[Math.floor(car.position)];
              for(const bus of services) {
                const dx=p.x-bus.x/2, dy=p.y-bus.y/2;
                if(Math.abs(dx)>35 || Math.abs(dy)>35) continue;
                const cos=Math.abs(Math.cos(p.angle-bus.angle)), sin=Math.abs(Math.sin(p.angle-bus.angle));
                if ([p.angle,bus.angle].every(a => Math.abs(dx*Math.cos(a)+dy*Math.sin(a)) < 14*(1+cos)+5*sin &&
                  Math.abs(dy*Math.cos(a)-dx*Math.sin(a)) < 5*(1+cos)+14*sin)) {
                  contacts++;
                  first ??= { t, p, bus };
                }
              }
              for(let j=0;j<i;j++){
                const other=cars[j], q=other.lane.points[Math.floor(other.position)];
                const gap=Math.hypot(p.x-q.x,p.y-q.y);
                if (gap<closest) { closest=gap; at=[t,p.x,p.y,q.x,q.y]; }
              }
            });
          }
          return {contacts, first, requests, lanes:[...lanes], closest, at, longestStop:longest/30, minDistance:Math.min(...cars.map(c=>c.distance))};
        };`},bundle:true,write:false
    });
    await page.addScriptTag({content:code.outputFiles[0].text});
    const result = await page.evaluate(()=>window.rush());
    console.log(result);
    assert.equal(result.contacts,0);
    assert.equal(result.lanes.length,2);
    assert.ok(result.closest > 32);
    assert.ok(result.longestStop < 12);
    assert.ok(result.minDistance > 10000);
  } finally { await b.close(); }
})();
