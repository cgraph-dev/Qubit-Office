import {crewSprite} from './outdoorCrew';
import { farmSections, orchardLane } from './reservePlan';
import { cycleSections } from './cycleways';
import { tools } from '../../world/render/drawingTools';
import { finishes } from '../../world/layout/roomStyle';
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
  const phase = seconds % (2*end);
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
  return {rider,x:a.x+dx*t,y:a.y+dy*t,ride:b.ride,dir:(dx || dy)*(back?-1:1)<0?-1:1,
    vertical:Math.abs(dy)>Math.abs(dx),pedal:seconds*(b.ride?7:4)};
}

export type Cyclist = ReturnType<typeof cyclistAt>;

function bikeLine(c:CanvasRenderingContext2D,color:string,width:number,...pts:number[]) {
    c.strokeStyle=color;
    c.lineWidth=width;
    c.beginPath();
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.stroke();
  }

const bicycleWidth=(vertical:boolean)=>vertical ? .4 : 1;
// Local coordinates, facing right, origin at tire contact.
export function bicycle(c:CanvasRenderingContext2D, vertical:boolean, night:number) {
  const {box,disc}=tools(c);
  const [ink,,gold,light]=finishes.grove;
  const line=bikeLine.bind(null,c);
  c.save();
  c.lineCap='round';
  c.lineJoin='round';
  c.save();
  const frameWidth=bicycleWidth(vertical);
  c.scale(frameWidth,1);
  for(const x of [-9,9]){
    disc(x,-5,5.5,ink);
    disc(x,-5,4,'#afd6dc');
    disc(x,-5,3,'#495267');
    disc(x,-5,1,light);
  }
  for(const [color,w] of [[ink,3],[gold,1.3]] as const) {
    line(color,w,-9,-5,-4,-12,0,-5,-9,-5);
    line(color,w,-4,-11,6,-11,0,-5);
    line(color,w,9,-5,5,-15,8,-15);
  }
  box(-7,-14,6,2,ink);
  disc(9,-11,1.6,night>.2?'#fffbd1':light);
  disc(-12,-10,1.4,'#ff5773');
  c.restore();
  c.restore();
}

// Relative to the wheel contact, including the dismounted walking offset.
function saddle(p:Cyclist){
  return {x:p.ride?-3:-6,y:p.ride?-4:-2};
}
export function cyclistFeet(p:Cyclist){
  const offset=saddle(p);
  return {x:p.x+p.dir*offset.x,y:p.y+offset.y/groundPitch};
}

export function paintCyclist(c:CanvasRenderingContext2D,p:Cyclist,night:number) {
  const {box,disc,oval}=tools(c);
  const [ink,coat,gold,light]=finishes.grove;
  const k=cityScale.standingHeight/30;
  c.save();
  c.translate(p.x,p.y);
  c.scale(k*p.dir,k/groundPitch);
  oval(1,0,p.vertical?7:14,3,'#22203d48');
  const step=Math.sin(p.pedal);
  c.lineCap='round';
  c.lineJoin='round';
  const line=bikeLine.bind(null,c);
  bicycle(c,p.vertical,night);
  const dx=p.ride?0:-3,dy=p.ride?1:-2;
  c.translate(dx,dy);
  if(p.ride)for(const side of [-1,1]){
    const x=side*step*3;
    const foot=p.ride?-6+side*Math.cos(p.pedal)*2:1;
    line(ink,3,-4,-13,p.ride?1+x:-4+x,-9,(p.ride?0:-4)+x,foot);
    box((p.ride?0:-4)+x-1,foot,4,1,light);
  }
  // Keep the crank and shoes articulated below the seated torso.
  c.save();
  if(p.ride){
    c.beginPath();c.rect(-18,-40,36,28);c.clip();
  }
  const offset=saddle(p);
  c.translate(offset.x-dx,offset.y-dy);
  crewSprite(c,p.rider,p.ride?'sit':'walk',p.vertical?p.dir<0?'up':'down':'right',p.pedal/5);
  c.restore();
  const grip=7*bicycleWidth(p.vertical)-dx;
  line(ink,3,-2,-18,1,-15,grip,-15-dy);
  line(coat,1.8,-2,-18,1,-15,grip,-15-dy);
  disc(grip,-15-dy,1.4,gold);
  c.restore();
}
