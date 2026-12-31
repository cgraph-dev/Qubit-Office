import {expect,it} from 'vitest';
import {skiPose,skiHull,lapTime,wakePair,castAt} from './bayMotion';

it('keeps the projected hull in the fleet clearance envelope and foam at the stern through both turns',()=>{
  let last=skiPose(0);
  for(let i=0;i<=900;i++){
    const t=i*lapTime/900,p=skiPose(t);
    for(const [u,v] of skiHull){
      const [x,y]=p.at(u,v);
      if(Math.abs(x+p.x-592)>65||Math.abs(y+p.y-831)>16)
        throw Error('Ski outside protected lane at '+t);
    }
    const [a,b]=wakePair(t,0);
    const [dx,dy]=p.at(-12,0);
    expect((a.x+b.x)/2).toBeCloseTo(p.x+dx);
    expect((a.y+b.y)/2).toBeCloseTo(p.y+dy);
    expect(Math.hypot(p.riderX-last.riderX,p.riderY-last.riderY)).toBeLessThan(.5);
    last=p;
  }
  expect(last.x).toBeCloseTo(skiPose(0).x);
  expect(last.y).toBeCloseTo(skiPose(0).y);
});

it('casts, waits for a bite, reels in and releases at the waterline before repeating',()=>{
  expect(castAt(.7).y).toBeLessThan(0);
  expect(castAt(6.6).nibble).toBeCloseTo(1);
  expect(castAt(8.7).fishY).toBeLessThan(0);
  expect(castAt(10.5).fishY).toBeCloseTo(castAt(10.5).water);
  let prev=castAt(0);
  for(let i=1;i<=720;i++){
    const p=castAt(i/60);
    expect(Math.hypot(p.x-prev.x,p.y-prev.y)).toBeLessThan(2);
    prev=p;
  }
});
