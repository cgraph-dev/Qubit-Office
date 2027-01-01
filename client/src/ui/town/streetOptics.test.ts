import { groundPitch } from '../../art/town/projection';
import { expect,it } from 'vitest';
import { campusBuildings } from './campusBuildings';
import { marinaFronts } from './marinaFront';
import { resortLights } from './resort';
import { elevationCrop, paintStreetOptics } from './streetOptics';
import { seafront, shopEntry, suiteRise } from './resortLayout';

it('keeps reflection samples inside the masonry above each stepped beach threshold',()=>{
  for(const [i,{half}] of seafront.entries()){
    const rise=suiteRise(i);
    const crop=elevationCrop(half*2,108,shopEntry.sill+rise,36);
    expect(crop.left+crop.width/2).toBe(108*4);
    expect(crop.left).toBeGreaterThan(0);
    expect(crop.sill-crop.height).toBe((shopEntry.sill+rise-30)*4);
    expect(crop.sill).toBeLessThan((104+rise)*4);
  }
});

it('culls distant reflections without constructing the building canvases',()=>{
  const layers=[...campusBuildings(),...marinaFronts(),...resortLights()];
  const passes=layers.flatMap(l=>l.groundPass?[l.groundPass]:[]);
  expect(passes).toHaveLength(6+seafront.length);
  let reads=0;
  const c={canvas:{width:480,height:240},getTransform:()=>{reads++;return {a:1,d:.86,e:0,f:0}}};
  paintStreetOptics(c as CanvasRenderingContext2D,passes,12,0,'rain');
  expect(reads).toBe(1);
});

it('sorts market roofs, lamps, shade and trays from the same world anchor',async()=>{
  const {marketCounters:sites,stallLayer}=await import('./quayMarket');
  expect(sites).toHaveLength(28);
  expect(new Set(sites.map(s=>s.market+'/'+s.goods)).size).toBe(28);
  expect(new Set(sites.map(s=>s.x+','+s.y)).size).toBe(28);
  for(const s of sites){
    const layer=stallLayer(s);
    const mask=layer.occluder!;
    expect(mask.left+mask.width/2).toBeCloseTo(layer.x!);
    expect(mask.top+mask.height*36/40).toBeCloseTo(layer.y*groundPitch);
    expect([layer.x,layer.y]).toEqual([2*s.x,2*s.y]);
    expect(layer.extent?.halfWidth).toBeCloseTo(36*s.scale);
    expect(layer.extent?.above).toBeCloseTo(72*s.scale);
    expect(layer.groundPass).toBeTypeOf('function');
    expect(layer.glow).toBeTypeOf('function');
  }
});
