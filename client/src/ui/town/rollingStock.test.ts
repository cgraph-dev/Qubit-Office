import { expect, it } from 'vitest';
import { couplers, railDoors, railWindows } from './rollingStock';

it('keeps carriage ends joined around a turn and under both portals', () => {
  const path = Array.from({ length: 110 }, (_, i) =>
    i < 50 ? { x: i, y: 0, angle: 0 } : { x: 50, y: 50 - i, angle: -Math.PI / 2 },
  );
  for (let i = 0; i < path.length; i++) {
    const [tail, head] = couplers(path, i);
    expect(tail).toEqual(couplers(path, i - 34)[1]);
    expect(head).toEqual(couplers(path, i + 34)[0]);
  }
});

import { railCalls, trainAt } from './railSchedule';

it('keeps the fixed door pockets clear of every passenger window',()=>{
  for(const x of Object.values(railDoors))for(const u of railWindows)
    expect(Math.abs(x-u)).toBeGreaterThan(1.9+1.85);
});

it('slides doors only at rest at both ends of each service in both directions',()=>{
  railCalls.forEach((calls,line)=>calls.forEach(({departure,arrival})=>{
    for(const start of [departure-2,arrival]){
      const poses=[-.05,.11,1,1.89,2.05].map(dt=>trainAt(line,start+dt));
      expect(poses.map(p=>p.stopped)).toEqual([false,true,true,true,false]);
      [0,.5,1,.5,0].forEach((value,i)=>expect(poses[i].opening).toBeCloseTo(value));
    }
  }));
});
