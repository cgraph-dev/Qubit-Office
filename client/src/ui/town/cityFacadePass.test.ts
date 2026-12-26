import { expect,it } from 'vitest';
import { cityFacadePass } from './cityFacadePass';
it('paints the shared HQ depth pass for every exterior family',()=>{
  const c=document.createElement('canvas').getContext('2d')!;
  for(const id of ['hall','hospital','market','airport','homes','trailer','tower']){
    c.canvas.width=240;c.canvas.height=180;c.clearRect(0,0,240,180);
    cityFacadePass(c,id,80,120,14,2.5,1);
    expect(c.getImageData(0,0,240,180).data.some(Boolean),id).toBe(true);
  }
});
