import { expect, it } from 'vitest';
import { cycleRoute, cyclistAt } from './cycling';
import { cycleSections } from './cycleways';
import { walking, directions } from './harbor';

it('connects each painted segment in both directions via walking cells', () => {
  const sections=cycleSections();
  expect(sections).toHaveLength(24);
  const tour=cycleRoute(walking,directions);
  const rides=tour.filter(p=>p.ride);
  expect(rides).toHaveLength(sections.length);
  const duration=tour[tour.length-1].at;
  for(let i=1;i<tour.length;i++){
    const a=tour[i-1],b=tour[i];
    const t=(a.at+b.at)/2;
    const forward=cyclistAt(tour,t),back=cyclistAt(tour,2*duration-t);
    expect(forward.x).toBeCloseTo(back.x);
    expect(forward.y).toBeCloseTo(back.y);
    expect(forward.dir).toBe(-back.dir);
    if(b.ride) {
      expect(sections).toContainEqual({left:a.x/2,right:b.x/2,y:b.y/2});
    } else {
      expect(Math.hypot(b.x-a.x,b.y-a.y)).toBeLessThanOrEqual(17);
      if(!tour[i+1]?.ride) expect(walking.walkable(b.x/8,b.y/8)).toBe(true);
    }
  }
});

it('keeps the airport approach clear of the north expressway lane between zebras', () => {
  for (let x=1712;x<=2260;x+=4) {
    expect(walking.walkable(x/4,37), String(x)).toBe([1712,1872,2020,2260].includes(x));
    expect(walking.walkable(x/4,35)).toBe(true);
    expect(walking.walkable(x/4,34)).toBe(true);
  }
});
