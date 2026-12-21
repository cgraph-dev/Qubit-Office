import { it, expect } from 'vitest';
import { serviceDiversions } from './relief';
import { timetable, vehicleAt, services } from './journeys';
import { fireControl, dispatchAt } from './dispatch';
import { scheduledTraffic } from './transit';

it('locks the response route through the secure gate for the full dispatch',()=>{
  const control=fireControl(()=>1);
  control.report('prison');
  const trip=control.advance(0,[],[{x:2260,y:1224}]);
  expect(trip?.relief).toBe(true);
  expect(control.closeWaterfront).toBe(false);
  const samples = Array.from({length:4200},(_,i)=>dispatchAt('fire',i/60,trip));
  expect(samples.some(p=>Math.abs(p.y-535)<1 && Math.abs(p.x-1216)<1)).toBe(true);
  expect(samples.some(p=>p.x===990 && p.y===686)).toBe(true);
  expect(control.advance(64,[],[])).toEqual(trip);
  expect(control.advance(70,[],[])).toBeNull();
});

it('preserves every boarding location and avoids mid-turn route changes',()=>{
  const decisions=serviceDiversions();
  const {count,period}=timetable(2);
  const used=new Set<number>();
  const prev = Array.from({length:count},(_,i)=>decisions.pose(2,0,i));
  let maxJump=0, mismatch=0;
  for(let f=0;f<period*120;f++){
    const t=f/30;
    decisions.update(t,t>period*.2 && t<period*2.7);
    for(let i=0;i<count;i++){
      const p=decisions.pose(2,t,i), orig=vehicleAt(2,t,i);
      if(Math.hypot(p.x-orig.x,p.y-orig.y)>20)used.add(i);
      if((p.braking || t>period*3.25) && (p.x!==orig.x || p.y!==orig.y)) mismatch++;
      maxJump=Math.max(maxJump,Math.hypot(p.x-prev[i].x,p.y-prev[i].y));
      prev[i]=p;
    }
  }
  expect(used.size).toBe(count);
  expect(mismatch).toBe(0);
  expect(maxJump).toBeLessThan(12);
});

it.each(services)('keeps %s riders and crossing forecasts on their diverted vehicle',service=>{
  const rides=scheduledTraffic();
  const trip={line:2,vehicle:0,departure:0,arrival:300,from:2,to:1,service,destination:'arcade'};
  rides.passengers.set('rider',trip);
  const base=timetable(0).count+timetable(1).count;
  let found=false;
  for(let frame=0;frame<4*timetable(2).period*2;frame++){
    const t=frame/4;
    rides.divert(t,true);
    const p=rides.rider(trip,t), orig=vehicleAt(2,t,0);
    if(Math.hypot(p.x-orig.x,p.y-orig.y)<30)continue;
    expect(rides.fleet(t)[base]).toMatchObject({x:p.x,y:p.y,angle:p.angle});
    expect(rides.forecast(t)[base]).toMatchObject({x:p.x,y:p.y});
    found=true;
    break;
  }
  expect(found).toBe(true);
});
