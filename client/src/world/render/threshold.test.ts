import {expect,it} from 'vitest';
import {DoorMotion,approaching,fillInterior} from './threshold';
import {coreAreas} from '../layout/building';
import {TILE} from '../constants';

it('opens before arrival, holds for a second person and closes gradually',()=>{
  const d=new DoorMotion();
  expect(d.step(0,false,false)).toBe(0);
  expect(d.step(95,true,false)).toBeCloseTo(.5);
  expect(d.started).toBe(true);
  expect(d.step(190,true,false)).toBe(1);
  expect(d.started).toBe(false);
  expect(d.step(460,false,false)).toBe(1);
  expect(d.step(510,true,false)).toBe(1);
  expect(d.step(840,false,false)).toBe(1);
  expect(d.step(1000,false,false)).toBeCloseTo(.5);
  expect(d.step(1160,false,false)).toBe(0);
  expect(d.moving).toBe(false);
});
it('reduced motion still clears the path',()=>{
  const d=new DoorMotion();
  d.step(0,false,true);
  expect(d.step(10,true,true)).toBe(1);
  expect(d.step(400,false,true)).toBe(0);
});
it('uses visible feet at each opening and excludes corridor traffic and hidden actors',()=>{
  for(const a of coreAreas()){
    if(!a.door)continue;
    const d=a.door;
    const p={x:(d.x+.5)*TILE,y:(d.y+.5)*TILE,gone:false,inside:false,alpha:1,hiddenUntil:0};
    expect(approaching(a,[p],10)).toBe(true);
    for(const override of [{gone:true},{inside:true},{alpha:0},{hiddenUntil:20},{x:p.x-30},{y:p.y+60}])
      expect(approaching(a,[{...p,...override}],10)).toBe(false);
  }
});

it('keeps shadows off the hall-facing wall and full door frame',()=>{
  let checked=0;
  for(const a of coreAreas()){
    const d=a.door;
    if(!d || d.y<=a.rect.y) continue;
    const r=a.rect;
    const c={fillRect(x:number,y:number,w:number,h:number){
      expect(y+h).toBeLessThanOrEqual(d.y*TILE);
      if(x<(d.x+d.w)*TILE+2 && x+w>d.x*TILE-2)
        expect(y+h).toBeLessThanOrEqual((d.y+d.h)*TILE-22);
    }} as CanvasRenderingContext2D;
    fillInterior(c,a,{x:r.x*TILE,y:r.y*TILE,w:r.w*TILE,h:r.h*TILE});
    checked++;
  }
  expect(checked).toBeGreaterThan(0);
});
