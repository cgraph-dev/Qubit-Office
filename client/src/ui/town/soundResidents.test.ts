import {it,expect} from 'vitest';
import {soundFleet,soundPose,registerSoundResidents} from './soundResidents';
import {soundDeparture} from './marinaTraffic';
import {localVisits} from './localVisits';

it('follows all eight helms through hoisting, offshore turns and stern-first docking',()=>{
  const roster=localVisits();
  roster.sync(new Set(),false);
  const feet=new Map<string,{x:number;y:number}>();
  expect(new Set(soundFleet.map(s=>s.id)).size).toBe(8);
  soundFleet.forEach(({id,rider},index)=>{
    expect(rider).toBeGreaterThanOrEqual(0);
    let maxStep=0,previous;
    for(let n=-1;n<=1501;n++){
      const time=soundDeparture(index)+n/30;
      const p=soundPose(index,time);
      registerSoundResidents(time,roster.outdoor,feet);
      const point=feet.get(id)!;
      if(previous)maxStep=Math.max(maxStep,Math.hypot(previous.x-point.x,previous.y-point.y));
      previous=point;
      if(point.x!==2*(p.boat.x+p.scale*p.u)||point.y!==2*(p.level+p.scale*p.v))throw Error(id);
      if(p.boat.reversing||p.boat.tied)expect(p.boat.canvas).toBe(0);
      if(n===600)expect(p.boat.canvas).toBe(1);
    }
    expect(maxStep).toBeLessThan(5);
  });
  expect(feet.size).toBe(8);
  roster.sync(new Set(['Iona']),false);
  feet.clear();
  registerSoundResidents(20,roster.outdoor,feet);
  expect(feet.has('resident/Iona')).toBe(false);
  expect(feet.size).toBe(7);
  roster.sync(new Set(),true);
  feet.clear();
  registerSoundResidents(20,roster.outdoor,feet);
  expect(feet.size).toBe(0);
});
