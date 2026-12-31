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
  const c={canvas:{width:480,height:240},getTransform:()=>({a:1,d:.86,e:0,f:0})};
  paintStreetOptics(c as CanvasRenderingContext2D,passes,12,0,'rain');
});
