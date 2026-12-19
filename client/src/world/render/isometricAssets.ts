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
  const cx=w*(v.flip?.56:.44), cy=h*.6, pulse=.65+.35*Math.sin(t*.9+v.seed);
  // Shared shadow and isometric work surface.
  c.globalAlpha=.6; poly(c,[cx-42,cy+18,cx,cy+4,cx+42,cy+18,cx,cy+34],ink);
  c.globalAlpha=.98;
  if(style==='studio'){
    poly(c,[cx-40,cy-5,cx,cy-18,cx+40,cy-5,cx,cy+9],edge); rect(c,cx-31,cy-4,62,4,ink);
    for(let i=-22;i<24;i+=12){rect(c,cx+i,cy-12,7,5,light);rect(c,cx+i+1,cy-11,4,2,edge);}
  }else if(style==='civic'||style==='theatre'){
    poly(c,[cx-42,cy-2,cx,cy-15,cx+42,cy-2,cx,cy+12],edge); rect(c,cx-30,cy-2,60,4,ink);
    for(const x of [-25,25]){rect(c,cx+x-3,cy+9,6,14,ink);rect(c,cx+x-2,cy+10,4,11,light);}
  }else if(style==='grove'){
    poly(c,[cx-31,cy,cx,cy-12,cx+31,cy,cx,cy+12],edge);rect(c,cx-4,cy+8,8,18,ink);
    c.fillStyle=light;c.beginPath();c.arc(cx,cy-19,13,0,Math.PI*2);c.fill();c.fillStyle=edge;c.beginPath();c.arc(cx-9,cy-14,8,0,Math.PI*2);c.fill();
  }else if(style==='coast'){
    poly(c,[cx-38,cy-2,cx,cy-15,cx+38,cy-2,cx,cy+11],edge);rect(c,cx-25,cy-1,50,3,light);
    for(let i=-18;i<20;i+=12)rect(c,cx+i,cy+4,7,2,light);
  }else if(style==='crystal'){
    poly(c,[cx-30,cy+3,cx,cy-13,cx+30,cy+3,cx,cy+18],edge);poly(c,[cx-8,cy-9,cx,cy-31,cx+9,cy-9,cx,cy+4],light);
    rect(c,cx-2,cy+10,4,17,ink);
  }else if(style==='transit'){
    poly(c,[cx-43,cy-1,cx,cy-14,cx+43,cy-1,cx,cy+13],edge);rect(c,cx-34,cy,68,4,ink);
    for(let i=-28;i<30;i+=14)rect(c,cx+i,cy+5,8,2,light);
  }else{
    poly(c,[cx-34,cy-1,cx,cy-14,cx+34,cy-1,cx,cy+12],edge);rect(c,cx-25,cy,50,4,light);
    rect(c,cx-4,cy+10,8,15,ink);
  }
  // Side props make the asset set read as authored rather than a single icon.
  const px=v.flip?18:w-24, py=h*.48;
  c.globalAlpha=.9; rect(c,px-5,py+8,10,14,ink); rect(c,px-3,py+9,6,11,edge);
  c.fillStyle=light;c.beginPath();c.arc(px,py+4,7,0,Math.PI*2);c.fill();
  const lx=v.flip?w-34:34, ly=24; rect(c,lx-2,ly,4,26,ink); rect(c,lx-7,ly+24,14,4,edge);
  c.globalAlpha=.25+.2*pulse; const g=c.createRadialGradient(lx,ly+27,0,lx,ly+27,28);g.addColorStop(0,light);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(lx-30,ly-3,60,60);
  c.restore();
}
