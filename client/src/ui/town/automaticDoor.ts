import { doorLeaves, type Mechanism } from '../../world/render/threshold';
import { districtStyle, finishes } from '../../world/layout/roomStyle';
import { TILE, type FurnitureKind } from '../../art/api';
import { drawWallFace, drawFloor, furnitureSprites } from '../../art';
import { CORE_WALLS } from '../../world/layout/core';
import { WALL_FACE_H } from '../../art/surfaces/walls';
import { pendant } from '../../world/render/architectureDetails';
import { thresholdSeconds } from './gateQueue';

// Start a fraction of a stride before arrival and hold while crossing.
export function apertureAt(delta: number) {
  const p = Math.min(1, Math.max(0, (Math.abs(delta) - thresholdSeconds * 0.55) / 0.34));
  return 1 - p * p * (3 - 2 * p);
}
export function openAt(doors: Map<string, number>, id: string, delta: number) {
  const value = apertureAt(delta);
  if (value > (doors.get(id) ?? 0)) doors.set(id, value);
}

export function streetMechanism(id:string): Mechanism {
  switch(id) {
    case 'depot': case 'fire': return 'shutter';
    case 'base': case 'prison': return 'gate';
    case 'hall': case 'school': case 'theatre': case 'cafe': case 'restaurant':
    case 'island': case 'homes': case 'suburb': case 'trailers': case 'castle': return 'swing';
    default: return 'slide';
  }
}

// A shallow lobby beyond the jamb. Keep the centre clear for passing actors.
// Each district shares a cached three-tile view, regardless of camera zoom.
const entries = new Map<string, HTMLCanvasElement>();
function entryView(id:string) {
  const style=districtStyle(id);
  const secure=streetMechanism(id)==='gate' || streetMechanism(id)==='shutter';
  const key=style+(secure?'/service':'');
  const cached=entries.get(key);
  if(cached) return cached;
  const view=document.createElement('canvas');
  view.width=TILE*3;
  view.height=WALL_FACE_H+TILE;
  const g=view.getContext('2d')!;
  const [ink,trim,gold]=finishes[style];
  const lounge=style==='hearth'||style==='grove';
  const glass=style==='studio'||style==='transit';
  const wall=secure?CORE_WALLS.restroom:glass?CORE_WALLS.glass:lounge?CORE_WALLS.lounge:CORE_WALLS.reception;
  drawWallFace(g,0,0,view.width,{...wall,trim});
  drawFloor(g,secure?'concrete':lounge?'wood':'marble',0,WALL_FACE_H,view.width,TILE,{seed:227});
  g.fillStyle=ink+'44';
  g.fillRect(0,0,view.width,view.height);
  g.fillStyle=trim;
  g.fillRect(15,34,18,14);
  g.fillStyle=gold;
  for(const x of [16,31])g.fillRect(x,34,1,14);
  pendant(g,style,23,5,true);
  function place(kind:FurnitureKind,x:number,variant?:string) {
    const {canvas}=furnitureSprites(kind,variant,0,{seed:227}).base;
    g.drawImage(canvas,x,36-canvas.height);
  }
  if(secure || glass) place(secure?'filing_cabinet':'water_cooler',0);
  else place('plant_tall',0,'ficus');
  place(secure?'binder_shelf':style==='theatre'?'arcade':'floor_lamp',32);
  const recess=g.createLinearGradient(0,0,view.width,0);
  for(const [k,a] of [[0,'ca'],[.24,'22'],[.76,'22'],[1,'ca']] as const)
    recess.addColorStop(k,'#151326'+a);
  g.fillStyle=recess;
  g.fillRect(0,0,view.width,view.height);
  entries.set(key,view);
  return view;
}

// Fit the HQ double threshold inside the existing elevation's aperture.
// The closed pose is baked into the building. Only moving doors repaint.
export function streetDoor(c: CanvasRenderingContext2D,id:string,x:number,y:number,
  half:number,height:number,open:number) {
  const style=districtStyle(id);
  const w=TILE*2,h=30;
  c.save();
  c.translate(x-half,y-height);
  c.scale(2*half/w,height/h);
  c.beginPath();
  c.rect(0,0,w,h);
  c.clip();
  c.imageSmoothingEnabled=false;
  c.drawImage(entryView(id),0,0,w,h);
  doorLeaves(c,w,h,style,streetMechanism(id),open,true);
  c.restore();
}
