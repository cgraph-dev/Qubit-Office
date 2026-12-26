import { expect,it } from 'vitest';
import { cityFacadePass } from './cityFacadePass';
it('paints the shared HQ depth pass for every exterior family',()=>{
  const calls:{n:string}[]=[];
  const c={save(){},restore(){},scale(){},translate(){},transform(){},beginPath(){},rect(){},clip(){},fillRect(){calls.push({n:'fillRect'})},set fillStyle(_:string){}} as unknown as CanvasRenderingContext2D;
  for(const id of ['hall','hospital','market','airport','homes','trailer','tower']){
    const before=calls.length;
    cityFacadePass(c,id,80,120,14,2.5,1);
    expect(calls.length,id).toBeGreaterThan(before);
  }
});
