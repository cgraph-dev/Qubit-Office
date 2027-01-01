import { expect,it } from 'vitest';
import { coastWindow, terrainCrop,terrainShift,terrainWindow } from './terrainWindow';

const view={a:1.75,d:1.505,e:-180.25,f:807.75};
const cache=terrainWindow(view,1440,910);
it('reuses the static scene for pans in either direction at fractional zoom',()=>{
  for(const dx of [-256,0,256])for(const dy of [-160,0,160]){
    const target={...view,e:view.e+dx,f:view.f+dy};
    const crop=terrainCrop(cache,target,1440,910)!;
    expect(cache.e-crop.x).toBe(target.e);
    expect(cache.f-crop.y).toBe(target.f);
  }
});
it('never stretches or reveals a stale edge after a scale, extent or pitch change',()=>{
  for(const change of [{a:2},{d:2},{e:view.e-257},{f:view.f+161}]){
    expect(terrainCrop(cache,{...view,...change},1440,910)).toBeUndefined();
  }
  expect(terrainCrop(cache,view,2100,910)).toBeUndefined();
  expect(terrainCrop(undefined,view,1440,910)).toBeUndefined();
});
it('reuses a wheel frame exactly and expands only on a real pan',()=>{
  const step=terrainWindow(view,708,846,false);
  expect(step).toEqual({...view,width:708,height:846});
  expect(terrainCrop(step,view,708,846)).toEqual({x:0,y:0});
  expect(terrainCrop(step,view,709,846)).toBeUndefined();
  expect(terrainCrop(step,{...view,a:1.76},708,846)).toBeUndefined();
  const pan={...view,e:view.e+1};
  expect(terrainCrop(step,pan,708,846)).toBeUndefined();
  expect(terrainCrop(terrainWindow(pan,708,846),view,708,846)).toEqual({x:178,y:160});
});
it('preserves the pixel lattice and the visible crop on reverse and diagonal drags',()=>{
  let previous=cache;
  for(const [x,y] of [[288.4,-181.3],[-345.25,172.3],[0,-195.4],[316.2,0]]){
    const camera={...view,e:previous.e-256+x,f:previous.f-160+y};
    const shift=terrainShift(previous,terrainWindow(camera,1440,910))!;
    expect(shift.area.e-shift.x).toBe(previous.e+Math.min(shift.dx,0));
    expect(shift.area.f-shift.y).toBe(previous.f+Math.min(shift.dy,0));
    expect(shift.width+Math.abs(shift.dx)).toBe(previous.width);
    expect(shift.height+Math.abs(shift.dy)).toBe(previous.height);
    expect(terrainCrop(shift.area,camera,1440,910)).toEqual({x:256,y:160});
    previous=shift.area;
  }
});
it('fully repaints on a jump, resize, context restore or projection change',()=>{
  expect(terrainShift(undefined,cache)).toBeUndefined();
  for(const change of [{a:2},{d:2},{width:800},{height:540},{e:5000,f:5000},{e:cache.e+1010}]){
    expect(terrainShift(cache,{...cache,...change})).toBeUndefined();
  }
});

it('keeps native dock pixels above the island preview at street zoom',()=>{
  const area=(x:number,y:number)=>coastWindow({a:2,d:1.75,e:-4*x,f:-3.5*y},600,360,2324,1000);
  expect(area(340,300)).toEqual({core:true,visible:true});
  for(const [x,y] of [[48,730],[508,632],[736,774],[1700,854],[2190,720],[2230,36]]){
    expect(area(x,y)).toEqual({core:false,visible:true});
  }
  expect(area(2324,700).visible).toBe(false);
  expect(area(740,1000).visible).toBe(false);
  expect(area(-150,0).visible).toBe(false);
});
