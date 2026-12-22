import { expect,it } from 'vitest';
import { vehicleRoutes } from './geography';
import { track } from './streetTrack';
import { drivingLine } from './driving';
import { timetable } from './journeys';
import { circle } from './precinctCircle';

it('keeps the largest body off the precinct island on both circuits',()=>{
  for(const path of [drivingLine(track(vehicleRoutes[1]),1),timetable(1).lane]){
    let passes=0, near=false;
    for(const [i,p] of path.entries()){
      const x=circle.x-p.x,y=circle.y-p.y;
      if(Math.hypot(x,y)>30){near=false;continue;}
      if(!near)passes++;
      near=true;
      const c=Math.cos(p.angle),s=Math.sin(p.angle);
      const dx=Math.max(0,Math.abs(x*c+y*s)-18.75);
      const dy=Math.max(0,Math.abs(x*s-y*c)-7.5);
      expect(Math.hypot(dx,dy),JSON.stringify(p)).toBeGreaterThan(circle.island+.5);
      const next=path[(i+1)%path.length];
      expect(Math.hypot(next.x-p.x,next.y-p.y)).toBeLessThan(2);
    }
    expect(passes).toBe(2);
  }
});
