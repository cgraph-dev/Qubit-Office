import { expect, it, vi } from 'vitest';
import * as lights from '../../art/town/facadeLights';
import { frontageWidth, groundPitch } from '../../art/town/projection';
import { setback } from '../../art/town/forecourt';
import { commercialLots } from './commercialPlan';
import { civicAvenue } from './geography';
import { galleryOpening } from './civicGallery';
import { cityRise } from './metropolitan';
import { roadspec } from './roadProfiles';
import { track } from './streetTrack';
import { beginWindows, cutPane, removeWindowBays } from './windows';

it('keeps both civic lanes within the HQ opening at normal and inspection heights',()=>{
  const [x,y,w]=commercialLots.tower;
  const base=y-setback('tower');
  const width=frontageWidth('tower',w);
  const bay=galleryOpening('tower',x,base,width,cityRise('tower'))!;
  expect(galleryOpening('tower',x,base,width,0)).toBeUndefined();
  expect(galleryOpening('tower',x,base,width,260)).toEqual(bay);
  const openWidth=width-2*bay.pier;
  expect(openWidth).toBeGreaterThan(roadspec.avenue.width);
  const points=track(civicAvenue).filter(p=>Math.abs(p.x-x)<openWidth/2);
  expect(points.length).toBeGreaterThan(40);
  for(const p of points){
    const height=(base-p.y)*groundPitch;
    const half=roadspec.avenue.width*groundPitch/2;
    expect(height-half).toBeGreaterThan(bay.low);
    expect(height+half).toBeLessThan(bay.high);
  }
});

it('retires night lights from removed panes without disabling adjacent office windows',()=>{
  const spy=vi.spyOn(lights,'recordLight');
  try {
    const c={canvas:{},getTransform:()=>({a:4,b:0,c:0,d:4,e:40,f:640}),
      clearRect:()=>{}} as unknown as CanvasRenderingContext2D;
    beginWindows(c.canvas,'tower');
    for(const y of [-70,-50,-30,-10])cutPane(c,10,y,6,12,true);
    removeWindowBays(c,0,-45,76,-26);
    expect(spy.mock.results.map(call=>call.value.intensity)).toEqual([1,0,0,1]);
  } finally {spy.mockRestore();}
});
