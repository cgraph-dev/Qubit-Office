import { doorLeaves, type Mechanism } from '../../world/render/threshold';
import { districtStyle, finishes } from '../../world/layout/roomStyle';
import { TILE } from '../../art/api';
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

// Fit the HQ double threshold inside the existing elevation's aperture.
// The closed pose is baked into the building. Only moving doors repaint.
export function streetDoor(c: CanvasRenderingContext2D,id:string,x:number,y:number,
  half:number,height:number,open:number) {
  const style=districtStyle(id);
  const [base,trim,,light]=finishes[style];
  const w=TILE*2,h=30;
  c.save();
  c.translate(x-half,y-height);
  c.scale(2*half/w,height/h);
  c.beginPath();
  c.rect(0,0,w,h);
  c.clip();
  const depth=c.createLinearGradient(0,0,0,h);
  depth.addColorStop(0,'#151326');
  depth.addColorStop(.52,base);
  depth.addColorStop(.78,trim);
  depth.addColorStop(1,light);
  c.fillStyle=depth;
  c.fillRect(0,0,w,h);
  doorLeaves(c,w,h,style,streetMechanism(id),open,true);
  c.restore();
}
