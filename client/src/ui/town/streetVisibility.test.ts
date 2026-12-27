import { expect,it } from 'vitest';
import { groundPitch } from '../../art/town/projection';
import { campusBuildings } from './campusBuildings';
import { marinaFronts } from './marinaFront';
import { freightAt, freightEnd, freightLanes } from './quayPlan';
import { visibleActivity, visibleStreetLayer } from './streetVisibility';

for(const scale of [.65,1,3.5]){
  it('retains the campus café while only the wing is visible at '+scale,()=>{
    const layer=campusBuildings().find(l=>l.x===3756*2)!;
    const visible=(offset:number)=>visibleStreetLayer(layer,-(layer.x!+offset)*scale,
      100-layer.y*scale*groundPitch,scale,scale*groundPitch,480,250);
    expect(visible(92)).toBe(true);
    expect(visible(106)).toBe(false);
  });
  it('keeps the sailing pennant when the doors scroll below the viewport at '+scale,()=>{
    const layer=marinaFronts().find(l=>l.x===3048*2)!;
    const visible=(offset:number)=>visibleStreetLayer(layer,100-layer.x!*scale,
      250-(layer.y-offset)*scale*groundPitch,scale,scale*groundPitch,480,250);
    expect(visible(143)).toBe(true);
    expect(visible(150)).toBe(false);
  });
}
it('covers the entire outbound and return journey of both freight carts',()=>{
  for(const x of freightLanes){
    const samples=Array.from({length:140},(_,i)=>freightAt(x,i/10).y);
    expect(Math.max(...samples)).toBe(freightEnd);
    expect(Math.min(...samples)).toBe(734);
  }
});

it('culls distant activity sprites while retaining both edges of an outdoor stage',()=>{
  const stage=[8600,1200,480,220];
  const visible=(x:number,y:number)=>visibleActivity(stage,-x*6,-y*6*groundPitch,6,6*groundPitch,960,540);
  expect(visible(2500,1200)).toBe(false);
  expect(visible(8200,980)).toBe(true);
  expect(visible(8199,980)).toBe(false);
  expect(visible(8840,1200)).toBe(true);
  expect(visible(8841,1200)).toBe(false);
  expect(visible(8800,1201)).toBe(false);
});
