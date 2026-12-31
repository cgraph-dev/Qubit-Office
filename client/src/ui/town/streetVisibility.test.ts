import { streetCover } from "./trackedWalker";
import { campusTables } from './expansion';
import { courtyardLayers } from './courtyardFurniture';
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

it('projects pitched furniture and upright walls without requesting pixels',()=>{
  const shell=():HTMLCanvasElement=>{throw Error('premature sprite request');};
  for(const upright of [true,false]){
    const {extent,occluder}=streetCover(82,210,56,60,8,shell,upright);
    expect(occluder.left).toBe(54);
    expect(occluder.top).toBeCloseTo((210-extent.above)*groundPitch);
    expect(occluder.height).toBeCloseTo(68*(upright?1:groundPitch));
    expect(occluder.top+occluder.height).toBeCloseTo((210+extent.below)*groundPitch);
  }
});

it('keeps table feet and both chairs off the campus routes',()=>{
  const tables=courtyardLayers();
  expect(tables).toHaveLength(17);
  for(const [x,y] of campusTables){
    for(const lane of [3696,3756,3816])expect(Math.abs(x-lane)-10).toBeGreaterThanOrEqual(7);
    for(const lane of [460,504,532])expect(Math.abs(y-lane)).toBeGreaterThanOrEqual(14);
    const table=tables.find(l=>l.x===x*2 && l.y===(y+1)*2)!;
    expect(table.occluder!.top).toBeCloseTo((y-24)*2*groundPitch);
    expect(table.groundPass).toBeTypeOf('function');
  }
});

it('matches street seats and flowers to their actual world footprints',async()=>{
  const {streetBench,streetBed}=await import('./streetFurniture');
  for(const half of [15,19]){
    const seat=streetBench(5392,616,'coast',half,1);
    expect(seat.extent).toEqual({halfWidth:half+1,above:17,below:3});
    expect(seat.occluder!.top).toBeCloseTo((616-17)*groundPitch);
    expect(seat.groundPass).toBeTypeOf('function');
  }
  const planter=streetBed(3706,496,40,2);
  expect([planter.x,planter.y]).toEqual([7452,992]);
  expect(planter.occluder!.width).toBe(88);
  expect(planter.occluder!.top).toBeCloseTo((496-18)*2*groundPitch);
});

it('sorts fair attractions independently and leaves the cottage gates open',async()=>{
  const {fairParts,fairLayers}=await import('./headlands');
  const {residentialGardens,cottages}=await import('./residential');
  const grounds=residentialGardens();
  for(const {x,lane} of cottages){
    const panels=grounds.filter(l=>l.y===2*(lane-7)&&Math.abs(l.x!/2-x)<25);
    expect(panels).toHaveLength(2);
    for(const panel of panels)expect(panel.glow).toBeTypeOf('function');
    for(const panel of panels)expect(Math.abs(panel.x!-2*x)-panel.extent!.halfWidth).toBeGreaterThanOrEqual(12);
  }
  expect(fairParts.find(([part])=>part==='carousel')![2]).toBe(-60);
  expect(fairParts.find(([part])=>part==='toss')![2]).toBe(-55);
  fairParts.forEach(([,x,y,half,rise],i)=>{
    const layer=fairLayers[i];
    expect(layer.occluder!.left).toBe((x-half)*2);
    expect(layer.occluder!.top).toBeCloseTo((y-rise)*2*groundPitch);
    expect(layer.occluder!.animatedSource).toBeTypeOf('function');
  });
});

it('draws the complete apron light layer below every fair visitor without blocking hit tests',async()=>{
  const {fairParts,fairLayers}=await import('./headlands');
  const {aprons}=await import('../../art/town/fairLights');
  const {transferLights}=await import('../../art/town/rides');
  const floor=fairLayers[fairParts.length];
  expect(floor.occluder).toBeUndefined();
  for(const [, ,feet] of fairParts)expect(floor.y).toBeLessThan(2*feet);
  for(const [x,y,w] of aprons){
    expect(Math.abs(2*x-floor.x!)+2*w).toBeLessThanOrEqual(floor.extent!.halfWidth);
    expect(y*2+20).toBeLessThanOrEqual(floor.y+floor.extent!.below);
  }
  for(const x of transferLights)expect(visibleStreetLayer(floor,-2*x,61,1,1,2,2)).toBe(true);
});

it('clears the seated visitor beneath the rear fair string and sorts fire at its front stones',async()=>{
  const {strings}=await import('../../art/town/greenway');
  const {fairBays}=await import('./ridge');
  const {fireLayer}=await import('./campfire');
  const {woodsPit,orchardPit}=await import('./forestCamp');
  for(const [x,y] of fairBays)for(const [a,b,base,rise] of strings){
    if(x<a||x>b)continue;
    const top=base-rise;
    // Allow a full standing visitor plus the pennant drop and cable sag.
    expect(top+8+5<y-18 || top-3>y+3).toBe(true);
  }
  for(const pit of [woodsPit,orchardPit]){
    const layer=fireLayer(pit);
    expect(layer.y/2).toBeCloseTo(pit.y+5*pit.k);
    expect(layer.glow).toBeTypeOf('function');
  }
});
