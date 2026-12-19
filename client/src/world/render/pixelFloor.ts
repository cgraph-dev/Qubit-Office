import { TILE } from '../constants';
import { roomStyle, finishes } from '../layout/roomStyle';
import type { AreaLayout } from '../layout/types';

type C=CanvasRenderingContext2D;

/** Pixel-safe floor treatment. It follows the existing orthographic sprite angle. */
export function drawPixelFloor(c:C,a:AreaLayout,place:string|undefined){
  const w=a.rect.w*TILE,h=a.rect.h*TILE;
  const style=roomStyle(a,place),[,trim,brass,light]=finishes[style];
  c.save();c.translate(a.rect.x*TILE,a.rect.y*TILE);
  c.globalAlpha=a.kind==='corridor'?.52:.28;c.strokeStyle=light;c.lineWidth=1;
  for(let x=16;x<w;x+=TILE*2){c.beginPath();c.moveTo(x,4);c.lineTo(x,h-5);c.stroke();}
  for(let y=16;y<h;y+=TILE*2){c.beginPath();c.moveTo(4,y);c.lineTo(w-4,y);c.stroke();}
  c.globalAlpha=.72;c.strokeStyle=brass;c.strokeRect(4,4,w-8,h-8);
  c.globalAlpha=.55;c.strokeStyle=trim;
  if(a.kind==='corridor'){c.fillStyle=light;c.globalAlpha=.6;c.fillRect(0,6,w,2);c.fillRect(0,h-8,w,2);for(let x=12;x<w-8;x+=36)c.fillRect(x,h/2-1,12,2);}
  else {c.strokeRect(10,10,w-20,h-20);}
  c.restore();
}
