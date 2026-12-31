import {lamp} from '../../art/town/lamp';
import type {StreetLayer} from './frontage';
import {mulberry32} from '../../../../shared/hash';

// Surface the two ends of the bench as one short cross walk. The same
// gravel strokes supply the shoulder and grain at the incoming path.
export const seatScale=.65;
export function seatWalk(x:number,y:number){
  return [x-6,y,x+6,y];
}
export function seatMarkers(x:number,y:number){
  return [[x-10,y+3],[x+10,y+3]];
}

// Street layers use world units. Emit after the night wash from the
// same anchors that stamped the guide markers into the terrain.
export function seatLighting(x:number,y:number):StreetLayer{
  const bulbs=seatMarkers(x/2,y/2);
  return {x,y,paint(){},glow(ctx,_t,night){
    for(const [u,v] of bulbs)lamp(ctx,2*u,2*v,16,.86*night);
  }};
}

type C=CanvasRenderingContext2D;
export function marker(c:C,x:number,y:number){
  c.fillStyle='#594334';c.fillRect(x-1.6,y-1,3.2,2);
  c.fillStyle='#202e42';c.fillRect(x-1.4,y-1,2.8,1.6);
  c.fillStyle='#ffdf95';c.fillRect(x-1,y-.8,2,.8);
}

// Two small flowering runs on the rear hedge. Keep the centre open
// behind seated characters and leave the fence rail visible below.
export function floweringBack(c:C,x:number,y:number,half:number){
  const rand=mulberry32(53*x+y);
  const color=['#f18896','#ffb754','#aea0ec'][Math.floor(rand()*3)];
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const u=x+side*(half-1-i*1.65),v=y-4+rand()*2;
      c.fillStyle='#294f39';c.fillRect(u-1,v,2,1.7);
      c.fillStyle='#afda65';c.fillRect(u-1.3,v,.8,.85);
      c.fillStyle=color;c.fillRect(u-.9,v-.9,1.8,1.35);
      c.fillStyle='#fff0c1';c.fillRect(u-.45,v-1.3,.85,.85);
    }
  }
}
