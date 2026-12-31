import {crewSprite} from './outdoorCrew';
import { farmSections, orchardLane } from './reservePlan';
import { cycleSections } from './cycleways';
import { bikePose, drawBicycle } from './bicycleArt';
import { groundPitch } from '../../art/town/projection';
import { cityScale } from '../../art/town/cityScale';

type Point = { x: number; y: number };
type Stop = Point & { ride: boolean; at: number };
type Walk = {
  nearestWalkable(x:number, y:number, radius:number): Point | null;
};
type Directions = (x:number,y:number,u:number,v:number) => number[];

// Keep the exact painted centre on the bike. Walk the bike via the same
// four-connected pavement and zebra cells as HQ agents between sections.
export function rideSegments(){
  return cycleSections().flatMap(({left,right,y})=>{
    const segment={x:left,y,u:right,v:y};
    if(y!==orchardLane.y)return [segment];
    return [...farmSections.map(({x,top,bottom})=>({x,y:top,u:x,v:bottom})),segment];
  });
}
export function cycleRoute(walk: Walk, directions: Directions) {
  const stops: Stop[] = [];
  function add(x:number,y:number,ride=false) {
    const prev = stops.at(-1);
    const length = prev ? Math.hypot(x-prev.x,y-prev.y) : 0;
    if (!prev || length) stops.push({x,y,ride,at:(prev?.at ?? 0)+length/(ride ? 64 : 32)});
  }
  function landing(x:number,y:number) {
    const p = walk.nearestWalkable(Math.round(x/4),Math.round(y/4),2);
    if (!p || Math.hypot(p.x*4-x,p.y*4-y)>8) throw new Error('Missing bike landing at '+x+','+y);
    return {x:p.x*8,y:p.y*8};
  }
  for(const {x:left,y,u:right,v} of rideSegments()) {
    const last = stops.at(-1);
    if (last) {
      const start = landing(last.x/2,last.y/2);
      const end = landing(left,y);
      add(start.x,start.y);
      const path = directions(start.x,start.y,end.x,end.y);
      if (!path.length && (start.x!==end.x || start.y!==end.y))
        throw new Error('Disconnected bike transfer at '+left+','+y);
      for(let i=0;i<path.length;i+=2) add(path[i],path[i+1]);
    }
    add(left*2,y*2);
    add(right*2,v*2,true);
  }
  return stops;
}

export function cyclistAt(stops: Stop[], seconds:number,rider=0) {
  const end = stops[stops.length-1].at;
  const phase = ((seconds % (2*end))+2*end)%(2*end);
  const back = phase > end;
  const now = back ? 2*end-phase : phase;
  let lo=1, hi=stops.length-1;
  while(lo<hi) {
    const mid=(lo+hi)>>1;
    if(stops[mid].at<now) lo=mid+1;
    else hi=mid;
  }
  const a=stops[lo-1], b=stops[lo], t=(now-a.at)/(b.at-a.at);
  const dx=b.x-a.x, dy=b.y-a.y;
  const vertical=Math.abs(dy)>Math.abs(dx);
  return {rider,x:a.x+dx*t,y:a.y+dy*t,ride:b.ride,dir:(vertical?dy:dx)*(back?-1:1)<0?-1:1,
    vertical,pedal:seconds*7};
}

export type Cyclist = ReturnType<typeof cyclistAt>;

export function bicycle(c:CanvasRenderingContext2D,vertical:boolean,night:number){
  drawBicycle(c,{vertical,dir:1,ride:false,pedal:0},night);
}

export function cyclistFeet(p:Cyclist){
  const {seat}=bikePose(p);
  return {x:p.x+seat.x*cityScale.person,y:p.y+seat.y*cityScale.person/groundPitch};
}

export function paintCyclist(c:CanvasRenderingContext2D,p:Cyclist,night:number,light?:Parameters<typeof drawBicycle>[3]){
  c.save();
  c.translate(p.x,p.y);
  c.scale(cityScale.person,cityScale.person/groundPitch);
  const facing=p.vertical?p.dir<0?'up':'down':p.dir<0?'left':'right';
  drawBicycle(c,p,night,light,()=>crewSprite(c,p.rider,p.ride?'sit':'walk',facing,p.pedal/(p.ride?5:8)),p.rider);
  c.restore();
}
