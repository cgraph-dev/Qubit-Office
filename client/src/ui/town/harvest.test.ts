import { expect, it } from 'vitest';
import { fruitColor, harvestAt } from './harvest';

it('picks, carries and sells at the stall before walking back empty', () => {
  expect(harvestAt(0)).toMatchObject({ x: 218, picked: false, pose: 'use' });
  expect(harvestAt(1)).toMatchObject({ picked: true, sold: false });
  expect(harvestAt(4)).toMatchObject({ pose: 'walk', dir: 'left', lift: 1, sold: false });
  expect(harvestAt(6)).toMatchObject({ x: 133, exchange: true, sold: false });
  expect(harvestAt(7)).toMatchObject({ x: 133, exchange: true, sold: true });
  expect(harvestAt(10)).toMatchObject({ pose: 'walk', dir: 'right', sold: true });
  expect(harvestAt(12)).toEqual(harvestAt(0));
  for (let frame = 1; frame <= 720; frame++) {
    const a = harvestAt((frame - 1) / 60), b = harvestAt(frame / 60);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.5);
  }
});

it('rotates fruit by season and keeps winter citrus across New Year', () => {
  expect(new Set([0, 3, 6, 9].map(fruitColor)).size).toBe(4);
  expect(fruitColor(11)).toBe(fruitColor(0));
});

it('opens both leaves before the farmhand crosses and closes after returning',async()=>{
  const {feedingAt,barn}=await import('./barn');
  expect(feedingAt(0)).toEqual(feedingAt(12));
  expect(feedingAt(0).open).toBe(0);
  expect(feedingAt(5)).toMatchObject({feeding:true,open:1});
  expect(feedingAt(7).returning).toBe(true);
  for(let f=1;f<=720;f++){
    const current=feedingAt(f/60);
    const previous=feedingAt((f-1)/60);
    if(current.feet>=barn.sill-4)expect(current.open).toBe(1);
    expect(Math.abs(current.feet-previous.feet)).toBeLessThan(.4);
    expect(Math.abs(current.open-previous.open)).toBeLessThan(.026);
  }
});

it('keeps HQ vehicle clearance and keeps stall windows outside the door frame',async()=>{
  const {barn}=await import('./barn');
  const {expanded}=await import('./expansion');
  const {metres}=await import('../../art/town/cityScale');
  const {groundPitch}=await import('../../art/town/projection');
  expect(barn.width*expanded.farm[2]*2/384).toBeCloseTo(metres(3.6));
  expect(barn.height*expanded.farm[3]*2*groundPitch/224).toBeCloseTo(metres(3.1));
  expect(barn.glassTop+20).toBeLessThan(87); // shed roof
  expect(barn.windows[0]+22).toBeLessThan(barn.centre-barn.width/2-4);
  expect(barn.windows[1]-2).toBeGreaterThan(barn.centre+barn.width/2+4);
});

it('fits the shed returns inside the farm stage and below both window sills',async()=>{
  const {farmWings,shedRun,shedRise}=await import('./harvest');
  const {barn}=await import('./barn');
  for(const {x,width,beam} of farmWings){
    expect(x+width+1+shedRun).toBeLessThanOrEqual(384);
    expect(beam-shedRise).toBeGreaterThan(barn.glassTop+20);
  }
  expect(farmWings[0].beam+2).toBeLessThan(97);
  expect(farmWings[1].beam+2).toBeLessThan(100);
});
