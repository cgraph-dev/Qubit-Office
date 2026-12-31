import { it, expect } from 'vitest';
import { visitLength } from './excursions';
import { forestWalk } from './scene';

it('keeps walkers on the trail while observing wildlife, resting at the fire and leaving', () => {
  const duration = visitLength('forest');
  for (let frame = 0; frame < duration * 24; frame++) {
    const { x, y } = forestWalk(frame / 24, duration);
    expect(y === 142 || x === 192).toBe(true);
    expect(x).toBeGreaterThanOrEqual(120);
    expect(y).toBeLessThanOrEqual(216);
  }
  expect(forestWalk(3, duration)).toMatchObject({ dir: 'up', moving: false });
  expect(forestWalk(duration / 2, duration)).toEqual({ x: 120, y: 142, dir: 'down', moving: false });
  expect(forestWalk(duration, duration)).toMatchObject({ x: 192, y: 216, dir: 'down' });
});

it('walks around the fire and both stools to sit on the exterior bench and can turn back',async()=>{
  const {gardenVisit,returnToGate}=await import('./excursions');
  const {forestGate,campSeat,stools,woodsPit,gateOffset}=await import('./forestCamp');
  const duration=visitLength('forest');
  let seated=0;
  for(let frame=0;frame<duration*30;frame++){
    const step=gardenVisit('forest',frame/30)!;
    const x=forestGate[0]+step.x/2,y=forestGate[1]+step.y/2;
    expect(Math.hypot(x-woodsPit.x,y-woodsPit.y)).toBeGreaterThan(12);
    for(const [u,v] of stools)expect(Math.hypot(x-u,y-v)).toBeGreaterThan(7);
    if('seated' in step&&step.seated){
      expect([step.x,step.y]).toEqual(gateOffset(campSeat));
      seated++;
    }
    if(frame>0&&frame%30===0){
      const trip=returnToGate('forest',frame/30)!;
      expect(trip.at(trip.duration)).toMatchObject({x:0,y:0});
    }
  }
  expect(seated).toBeGreaterThanOrEqual(149);
});
