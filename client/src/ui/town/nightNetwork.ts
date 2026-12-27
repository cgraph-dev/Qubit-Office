import { garageCrossingY, receivingBay } from './dispatch';
import { venueClearances } from './entertainmentBlock';
import { platforms } from './publicSigns';
import { groundPitch } from '../../art/town/projection';
import { clubDecks } from './marinaPlan';
import { seafront, suiteRise, shopEntry } from './resortLayout';
import { pierEntrances } from './landingLights';
import { boardwalks, roads, railLanes, vehicleLanes } from './geography';
import { track } from './streetTrack';
import { zebras } from './yielding';
import { expanded, campusFronts, publicSeats, studySeats, farmRoad, beachRescue, terminalParking, avenues, shuttleRoad, terminalAccess } from './expansion';
import { lamp } from './lamplight';
import { lampPool } from './lampPool';
import { porchLights } from './residential';

type Point = { x: number; y: number; path: boolean };

// Build from centre lines, in half-sized plan units. Keep poles on the
// kerb, clear of crossing lanes, tight bends and duplicate route segments.
export function lightSites() {
  const sites: Point[] = [];
  const paths = [...vehicleLanes.map(lane => track(lane.path)), track(shuttleRoad),
    ...roads.flatMap(line=>line.split(/(?=M)/).filter(Boolean).map(segment=>track(segment.trim())))];
  const rails=railLanes.map(lane=>track(lane.path));
  const occupied = new Set<number>();
  const key = (x:number,y:number) => Math.round(x/4)+2048*Math.round(y/4);
  for (const path of paths) for (const p of path) occupied.add(key(p.x,p.y));
  // Reserve the short parking approaches without adding a row of lamps
  // across the charging bays.
  for(const path of [...terminalAccess, ...beachRescue.split(/ (?=M)/), terminalParking, farmRoad])for(const p of track(path))occupied.add(key(p.x,p.y));
  const gates = Object.values(expanded);
  // These opaque stages are painted between fixtures and their cached glow.
  // Reserve the entire head and stem, even away from the centre entrance.
  const stages = [expanded.football, expanded.court, expanded.pool, expanded.park];
  function crossesStage(x:number,y:number,path:boolean) {
    const top=y-(path?11:17);
    return stages.some(([cx,base,w,h])=>
      Math.abs(x-cx)<w/2+3 && y+2>base-h && top<base);
  }
  // The emissive pass runs after roofs. Exclude hidden path lamps so
  // their glow cannot shine through the occupied seaside floors.
  const [centre,base,width,height]=expanded.beach;
  const shore=base-height;
  const roofs=seafront.map(({centre:u,half},i)=>({
    x:centre-width/2+u,half:half+9,top:shore-suiteRise(i)-6,
  }));
  const venues=venueClearances();
  const badges=platforms.flat().map(p=>p.sign);
  function place(x:number,y:number,path:boolean) {
    if(crossesStage(x,y,path))return;
    const head=y-(path?9:15);
    if(venues.some(area=>x>=area.left-5 && x<=area.right+5 &&
      y>=area.top-5 && head<=area.bottom+5))return;
    if(badges.some(s=>x>=s.x-13 && x<=s.x+s.width+13 &&
      head<=s.y+s.height+10 && y>=s.y-4))return;
    // A pole just south of the curb can still cover the stripes with its head.
    const top = y - (path ? 11 : 17);
    // The depot crossing belongs to the service lane, outside the public zebra list.
    if(Math.abs(x-receivingBay.x)<19 && top<garageCrossingY+12 && y>garageCrossingY-11)return;
    // A pole on the far curb can project its light directly onto a carriage.
    if(rails.some(line=>line.some(p=>Math.abs(p.x-x)<=13 && p.y>=top-10 && p.y<=y+16)))return;
    if(zebras.some(z => {
      const dx = z.verticalRoad ? z.reach : 7;
      const dy = z.verticalRoad ? 7 : z.reach;
      return Math.abs(x-z.x)<=dx+9 && top<=z.y+dy+7 && y>=z.y-dy-7;
    })) return;
    if (path) {
      if(campusFronts.some(site=>Math.abs(x-site.x)<site.half+6 && top<=site.y && y>=site.y-site.height/groundPitch))return;
      if(y>=152 && y<=244 && clubDecks.some(site=>Math.abs(x-site.x)<site.aisle+8))return;
      if(top<=shore+shopEntry.sill &&
         roofs.some(r=>y>=r.top && Math.abs(x-r.x)<r.half))return;
      // Reserve the entire pole, including its head, against the same
      // entrance and furniture anchors that the walking graph uses.
      if (gates.some(([u,v])=>Math.abs(x-u)<14 && top<=v+12 && y>=v-4)) return;
      if (publicSeats.some(([u,v])=>Math.abs(x-u)<20 && top<=v+6 && y>=v-10)) return;
      if (studySeats.some(([u])=>Math.abs(x-u)<18 && [564,672].some(v=>top<=v+2 && y>=v-16))) return;
    }
    if (path && pierEntrances.some(([u,v]) => Math.hypot(u-x,v-y)<20)) return;
    for(let i=-8;i<=8;i+=4) for(let j=-8;j<=8;j+=4)
      if(occupied.has(key(x+i,y+j)))return;
    if(sites.some(p=>Math.hypot(p.x-x,p.y-y)<44))return;
    sites.push({x,y,path});
  }
  // Light the outside of the bends without putting poles in the vehicle
  // swept path, loading apron or the accessible parking exits.
  for(const y of [416,484,578,676])place(4144,y,false);
  for(const y of [76,146,208,270,334])place(4116,y,false);
  for(const path of paths) {
    for(let i=32;i<path.length-12;i+=72){
      const {x,y,angle}=path[i];
      if(Math.cos(angle-path[i+12].angle)<.97)continue;
      for(const side of [-1,1]){
        const count=sites.length;
        place(x-side*19*Math.sin(angle),y+side*19*Math.cos(angle),false);
        if(sites.length>count)break;
      }
    }
  }
  for(const line of avenues) for(let i=2;i<line.length;i+=2){
    const x=line[i-2],y=line[i-1],dx=line[i]-x,dy=line[i+1]-y;
    const length=Math.hypot(dx,dy);
    for(let d=38;d<length-14;d+=78){
      const u=x+dx*d/length, v=y+dy*d/length;
      const offsetX=-8*dy/length, offsetY=8*dx/length;
      // Try the opposite verge before giving up a walking light. Both
      // sides still have to pass crossing, rail and furniture clearances.
      const side=crossesStage(u+offsetX,v+offsetY,true)?-1:1;
      place(u+side*offsetX,v+side*offsetY,true);
    }
  }
  for(const [x,y,a,b] of boardwalks){
    const dx=a-x,dy=b-y,length=Math.hypot(dx,dy);
    for(let d=15;d<length-5;d+=52)place(x+(dx*d-5*dy)/length,y+(dy*d+5*dx)/length,true);
  }
  return sites;
}

let sites: Point[] | undefined;
// Two reusable heads replace a viewport-sized glow canvas that had to
// be cleared, repainted and composited on every pan and zoom frame.
function streetHead(path:boolean){
  const radius=path?16:23;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=radius*8;
  const g=canvas.getContext('2d')!;
  g.scale(4,4);
  lamp(g,radius,radius,radius,.34,'amber');
  lamp(g,radius,radius,path?7:10,.82,'amber');
  g.fillStyle=path?'#fff4cf':'#fff8d8';
  g.fillRect(radius-2,radius-1,4,3);
  return {canvas,radius};
}
export function streetLighting(){
  let heads:{path:ReturnType<typeof streetHead>;road:ReturnType<typeof streetHead>}|undefined;
  return (c:CanvasRenderingContext2D, night:number, pass: 'fixtures' | 'glow', wet=false, time=0, sparse=false)=>{
    if(night<.02)return;
    const {width,height}=c.canvas;
    const m=c.getTransform();
    // Solid fixtures sit behind traffic. Only the light crosses the night tint.
    if(pass==='fixtures'){
      c.save();
      c.scale(2,2);
      c.globalAlpha=night;
      for(const {x,y,path} of sites ??= lightSites()){
        const u=m.e+x*2*m.a,v=m.f+y*2*m.d;
        if(u < -66*m.a || u > width+66*m.a || v < -48*m.d || v > height+40*m.d)continue;
        lampPool(c,x,y,path,wet,time,!sparse && m.a>.4);
        c.fillStyle='#14152c73';
        c.fillRect(x-2,y,4,1);
        c.fillStyle='#14152c38';
        c.fillRect(x-1,y+1,2,3);
        const h=path?9:15;
        c.fillStyle='#19263c';
        c.fillRect(x-1,y-h,2,h);
        c.fillRect(x-2,y-2,4,2);
        c.fillStyle='#a88c72';
        c.fillRect(x-.65,y-h,.7,h-2);
        c.fillStyle='#243044';
        c.fillRect(x-3,y-h-2,6,5);
        c.fillStyle='#bc8b50';
        c.fillRect(x-2,y-h-2,4,.65);
        c.fillStyle=path?'#fff4cf':'#fff8d8';
        c.fillRect(x-2,y-h-1,4,3);
      }
      c.restore();
      return;
    }
    heads??={path:streetHead(true),road:streetHead(false)};
    c.save();
    c.scale(2,2);
    c.globalAlpha=night;
    c.globalCompositeOperation='screen';
    for(const {x,y,path} of sites ??= lightSites()){
      const {canvas,radius}=path?heads.path:heads.road;
      const top=y-(path?9:15);
      if(m.e+2*(x+radius)*m.a<0 || m.e+2*(x-radius)*m.a>width ||
        m.f+2*(top+radius)*m.d<0 || m.f+2*(top-radius)*m.d>height)continue;
      c.drawImage(canvas,x-radius,top-radius,radius*2,radius*2);
    }
    for(const {x,y} of porchLights)lamp(c,x,y,8,.52,'amber');
    c.restore();
  };
}
