import { TILE } from '../constants';
import { roomStyle } from '../layout/roomStyle';
import type { AreaLayout } from '../layout/types';
import { roomArtVariant } from '../../../../shared/city-art-manifest';

type C = CanvasRenderingContext2D;
const poly=(c:C,pts:number[],fill:string)=>{c.fillStyle=fill;c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill();};
const rect=(c:C,x:number,y:number,w:number,h:number,fill:string)=>{c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};

/** A deterministic asset family that replaces the visual furniture layer. */
export function drawIsometricAssets(c:C,a:AreaLayout,place:string|undefined,t:number){
  if(a.kind==='corridor'){
    const w=a.rect.w*TILE,h=a.rect.h*TILE;c.save();c.translate(a.rect.x*TILE,a.rect.y*TILE);
    for(let x=18;x<w-12;x+=48){
      rect(c,x,8,18,3,'#0b1021');rect(c,x+2,9,14,1,'#73f4ec');
      rect(c,x+5,h-18,8,6,'#0b1021');rect(c,x+6,h-17,6,3,'#f3d37a');
    }
    c.globalAlpha=.5;c.fillStyle='#9cf8ff';c.fillRect(0,12,w,1);c.restore();return;
  }
  if(a.id.endsWith('/scene')||a.rect.w<12||a.rect.h<8)return;
  const style=roomStyle(a,place),v=roomArtVariant(a.id,style);
  const w=a.rect.w*TILE,h=a.rect.h*TILE; c.save(); c.translate(a.rect.x*TILE,a.rect.y*TILE);
  const ink='#0b1021', edge=v.accent, light=style==='crystal'?'#d9b8ff':style==='studio'?'#9cf8ff':'#ffe19a';
  // Draw at the exact furniture footprints. This removes the old floating
  // center props and keeps every authored asset aligned to the room angle.
  for(const f of a.furniture){
    const x=(f.tx-a.rect.x)*TILE+(f.dx??0), y=(f.ty-a.rect.y)*TILE+(f.dy??0);
    const s= f.kind==='desk'||f.kind==='meeting_table'||f.kind==='bench'||f.kind==='sofa' ? 1.15 : .9;
    c.globalAlpha=.55; poly(c,[x-12*s,y+8*s,x,y+2*s,x+12*s,y+8*s,x,y+14*s],ink);
    c.globalAlpha=.98;
    if(f.kind==='plant_tall'||f.kind==='plant_small'){
      rect(c,x-3,y+4,6,12,ink); c.fillStyle=edge;c.beginPath();c.arc(x,y,8*s,0,Math.PI*2);c.fill();c.fillStyle=light;c.beginPath();c.arc(x-4,y-3,4,0,Math.PI*2);c.fill();
    }else if(f.kind==='floor_lamp'){
      rect(c,x-1,y-4,2,18,ink);rect(c,x-7,y-6,14,4,edge);rect(c,x-3,y-2,6,4,light);
    }else if(f.kind==='bookshelf'||f.kind==='binder_shelf'||f.kind==='filing_cabinet'||f.kind==='shelf_wall'){
      rect(c,x-10,y-15,20,20,ink);rect(c,x-8,y-13,16,16,edge);for(let i=0;i<3;i++)rect(c,x-6+i*5,y-10,3,2,light);
    }else if(f.kind==='desk'||f.kind==='meeting_table'||f.kind==='bench'||f.kind==='sofa'||f.kind==='counter'||f.kind==='cafe_table'||f.kind==='coffee_table'){
      poly(c,[x-15*s,y-1*s,x,y-8*s,x+15*s,y-1*s,x,y+6*s],edge);rect(c,x-11*s,y,22*s,3,light);rect(c,x-8*s,y+3,3,12,ink);rect(c,x+5*s,y+3,3,12,ink);
      if(f.kind==='desk'||style==='studio'){rect(c,x-6,y-6,12,5,ink);rect(c,x-4,y-5,8,2,light);}
    }else if(f.kind==='arcade'||f.kind==='tv'||f.kind==='whiteboard'||f.kind==='reception_desk'){
      rect(c,x-12,y-13,24,16,ink);rect(c,x-10,y-11,20,11,edge);rect(c,x-7,y-8,14,5,light);rect(c,x-3,y+3,6,8,ink);
    }else{
      poly(c,[x-10,y,x,y-5,x+10,y,x,y+5],edge);rect(c,x-6,y+4,12,3,light);
    }
  }
  c.globalAlpha=.25; const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,light);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(6,8,w-12,8);
  c.restore();
}
