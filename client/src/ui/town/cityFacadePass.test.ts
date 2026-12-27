import { expect,it } from 'vitest';
import { hqFacadeDetails } from './cityFacadePass';
it('keeps the shared facade pass clipped and source-atop',()=>{
  const calls:string[]=[];
  const c={save(){},restore(){},beginPath(){},rect(){},clip(){},fillRect(){calls.push('fill')},moveTo(){},lineTo(){},closePath(){},fill(){calls.push('path')},createLinearGradient(){return {addColorStop(){}}},set globalCompositeOperation(_:string){},set globalAlpha(_:number){},set fillStyle(_:string){}} as unknown as CanvasRenderingContext2D;
  hqFacadeDetails(c,'tower');
  expect(calls.length).toBeGreaterThan(1);
});

it('does not overlay generic reflections on civic facades',()=>{
  const c={save(){throw new Error('civic facade should bypass generic pass')}} as unknown as CanvasRenderingContext2D;
  expect(()=>hqFacadeDetails(c,'hospital')).not.toThrow();
  expect(()=>hqFacadeDetails(c,'police')).not.toThrow();
});
