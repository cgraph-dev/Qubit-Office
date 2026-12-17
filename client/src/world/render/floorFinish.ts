import type { FloorKind } from '../../art/api';

// Painted once into the room cache. Keep seams aligned at world tile boundaries.
export function finishSurface(c:CanvasRenderingContext2D,kind:FloorKind,x:number,y:number,w:number,h:number) {
  if(kind==='grass'||kind==='street')return;
  c.save();
  c.beginPath();c.rect(x,y,w,h);c.clip();
  const wood=kind==='wood', soft=kind==='carpet';
  const unit=wood?8:soft?4:16;
  for(let j=0;j<h;j+=unit){
    for(let i=wood?-16*((j/unit)%3):0;i<w;i+=wood?48:unit){
      const u=x+i,v=y+j;
      const n=((i+89)*17+j*31+i*j)%23;
      if(soft){
        c.fillStyle=n%2?'#fff5ce18':'#100f2714';
        c.fillRect(u,v,2,1);c.fillRect(u+2,v+2,2,1);
        if (i%24===12 && j%24===12) {
          c.fillStyle='#ffdda839';
          for(let k=-3;k<=3;k++){
            const offset=3-Math.abs(k);
            c.fillRect(u-offset,v+k,1,1);
            c.fillRect(u+offset,v+k,1,1);
          }
        }
        continue;
      }
      const span=wood?48:unit;
      c.fillStyle=n%3?'#fff9e50b':'#26182e0d';c.fillRect(u,v,span,unit);
      c.fillStyle='#fffae827';c.fillRect(u+1,v+1,span-2,1);
      c.fillStyle='#25132b21';c.fillRect(u,v+unit-1,span,1);
      if(!wood){
        c.fillStyle='#fffae820';c.fillRect(u+1,v+2,1,unit-4);
        c.fillStyle='#261b2d26';c.fillRect(u+unit-1,v+1,1,unit-2);
        if(n%4===0){
          c.fillStyle='#fff9df2b';c.fillRect(u+3,v+3,4,1);c.fillRect(u+3,v+4,2,1);
        }
      }
      if(wood){
        c.fillRect(u+n,v+3+n%3,6+n%11,1);
        c.fillRect(u,v,1,unit);
        c.fillStyle='#ffe2a324';
        c.fillRect(u+22,v+2+n%3,6+n,1);
        if(n%7===0){
          c.fillStyle='#411b2330';c.fillRect(u+12,v+4,5,2);
          c.fillStyle='#ffc9904a';c.fillRect(u+13,v+5,3,1);
        }
      } else if(kind==='tile_white'||kind==='tile_check'){
        c.fillStyle='#f9ffff30';
        for(let k=0;k<6;k++)c.fillRect(u+3+k,v+8-k,2,1);
      } else if(kind==='concrete'){
        c.fillStyle='#231c3226';
        for(let k=0;k<4;k++)c.fillRect(u+2+(n+k*7)%12,v+2+(n*k+3)%12,1,1);
      } else if(kind==='marble' && n<10){
        for(let k=0;k<14;k++)c.fillRect(u+k,v+2+Math.floor(k*.55+Math.sin(k+n)),1,1);
      }
    }
  }
  const shade=c.createLinearGradient(0,y,0,y+h);
  shade.addColorStop(0,'#1c102937');shade.addColorStop(.24,'#1c102900');
  shade.addColorStop(.79,'#fffac209');shade.addColorStop(1,'#29193415');
  c.fillStyle=shade;c.fillRect(x,y,w,h);c.restore();
}
