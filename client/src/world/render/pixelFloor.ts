import { TILE } from '../constants';
import { roomStyle, finishes } from '../layout/roomStyle';
import type { AreaLayout } from '../layout/types';

type C=CanvasRenderingContext2D;

/** Pixel-safe floor treatment. It follows the existing orthographic sprite angle. */
export function drawPixelFloor(c:C,a:AreaLayout,place:string|undefined){
  const w=a.rect.w*TILE,h=a.rect.h*TILE;
  const style=roomStyle(a,place),[,trim,brass,light]=finishes[style];
  c.save();c.translate(a.rect.x*TILE,a.rect.y*TILE);
  const areas = a.kind === 'corridor'
    ? [{ x: 0, y: 0, w, h }]
    : a.walkable.map((r) => ({ x: (r.x - a.rect.x) * TILE, y: (r.y - a.rect.y) * TILE, w: r.w * TILE, h: r.h * TILE }));
  // Keep the treatment inside walkable floor patches. This leaves wall faces,
  // caps and door frames to their own renderer and stops the grid from reading
  // as furniture painted on top of the room.
  c.beginPath();
  for (const r of areas) c.rect(r.x + 1, r.y + 1, Math.max(0, r.w - 2), Math.max(0, r.h - 2));
  c.clip();
  c.globalAlpha=a.kind==='corridor'?.52:.22;c.strokeStyle=light;c.lineWidth=1;
  for(let x=16;x<w;x+=TILE*2){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}
  for(let y=16;y<h;y+=TILE*2){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
  c.globalAlpha=.55;c.strokeStyle=brass;
  for (const r of areas) c.strokeRect(r.x + 2, r.y + 2, Math.max(0, r.w - 4), Math.max(0, r.h - 4));
  c.globalAlpha=.45;c.strokeStyle=trim;
  if(a.kind==='corridor'){c.fillStyle=light;c.globalAlpha=.55;c.fillRect(0,6,w,2);c.fillRect(0,h-8,w,2);for(let x=12;x<w-8;x+=36)c.fillRect(x,h/2-1,12,2);}
  else for (const r of areas) c.strokeRect(r.x + 7, r.y + 7, Math.max(0, r.w - 14), Math.max(0, r.h - 14));
  c.restore();
}
