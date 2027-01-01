import { surfaceLight } from '../../art/town/surfaceLight';
import {lamp} from '../../art/town/lamp';
import {channelBuoys,marker} from './seaLife';
import {fairway} from './harborChannel';
import {track} from './streetTrack';
import {windowFrame} from './windowFrame';

// Every through service shares the same tide cycle. Each departure has a
// separate slot so a longer quay approach never results in overtaking.
export const tideCycle=216;
// A loaded ferry projects its wheelhouse above the waterline. Leave room
// for the full silhouette of an oncoming boat, even alongside the trusses.
// Both lanes bend around the freight tug before entering the narrow cut.
const inbound=fairway.north+20,outbound=fairway.south-19;
const approach=`M-180 941 H231 C292 941 293 ${inbound} 351 ${inbound}`;
const departure=`H384 C341 ${outbound} 333 1012 267 1012 H-180`;
const direct='H1010';
const market=`H450 C490 ${inbound} 462 735 501 735 H659 C710 735 672 ${inbound} 764 ${inbound} H1010`;
const inner=`C1120 ${inbound} 1150 838 1272 838 H1504`;
const north=`C1130 ${inbound} 1180 831 1280 831 C1370 831 1356 718 1445 718 C1530 718 1492 802 1540 825`;
const south=`C1160 ${inbound} 1300 860 1504 860`;
function circuit(west:string,east:string){
  return track(`${approach} ${west} ${east} C1684 875 1696 ${outbound} 1570 ${outbound}
    ${departure} C-244 1012 -244 941 -180 941 Z`);
}
const basin=circuit(direct,inner),quay=circuit(direct,north);
const marketRun=circuit(market,south),sound=circuit(direct,south);
const cargo=track('M-150 853 H160 C183 853 183 870 160 870 H-150 C-173 870 -173 853 -150 853 Z');
const coast=track('M-100 1072 H188 C218 1072 218 1096 188 1096 H-100 C-130 1096 -130 1072 -100 1072 Z');

export const sailings = [
  {kind:'tug',line:cargo,period:tideCycle/3,offset:8,scale:1.18,paint:'#bd3738'},
  {kind:'sloop',line:sound,period:tideCycle,offset:30,scale:1.38,paint:'#f4b655'},
  {kind:'ferry',line:basin,period:tideCycle,offset:66,scale:1.39,paint:'#218b96'},
  {kind:'tug',line:marketRun,period:tideCycle,offset:102,scale:.96,paint:'#e95839'},
  {kind:'sloop',line:coast,period:tideCycle/2,offset:62,scale:.96,paint:'#135b79'},
  {kind:'ferry',line:quay,period:tideCycle,offset:138,scale:1.14,paint:'#218b96'},
  {kind:'launch',line:basin,period:tideCycle,offset:174,scale:1.03,paint:'#f1882b'},
  {kind:'sloop',line:quay,period:tideCycle,offset:210,scale:.68,paint:'#a5364b'},
] as const;
type Route = (typeof sailings)[number];
type Hull = Pick<Route,'kind'|'offset'> & {paint:string};
type C = CanvasRenderingContext2D;
type Point = readonly [number, number];
const ink = '#182741',
  cream = '#fff3d4',
  gold = '#ffbe49';
export const outline = [
  [-24, -8],
  [9, -8],
  [19, -5],
  [27, 0],
  [19, 5],
  [9, 8],
  [-24, 8],
] as const;

// Interpolate the arc-length samples, including the last-to-first segment.
// Heading follows the keel rather than the bow. Undo vertical foreshortening
// before projecting the hull so the stern follows the same bend as the bow.
export function sailingAt({line,period,offset}:Route,t:number){
  const n=line.length,speed=n/period;
  const d=(((t+offset)%period+period)%period)*speed;
  const i=Math.floor(d)%n,f=d-Math.floor(d);
  const a=line[i],b=line[(i+1)%n];
  const before=line[(i+n-5)%n],after=line[(i+5)%n];
  const prev=line[(i+n-4)%n],next=line[(i+6)%n];
  const dx=(after.x-before.x)*(1-f)+(next.x-prev.x)*f;
  const dy=(after.y-before.y)*(1-f)+(next.y-prev.y)*f;
  return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,angle:Math.atan2(dy/.55,dx),speed};
}

// Project the deck and height separately. Masts, smoke and window frames
// stay upright even when the bow points directly at the camera.
export function model(angle: number) {
  const dx = Math.cos(angle),
    dy = Math.sin(angle);
  return (u: number, v: number, z = 0): Point => [u * dx - v * dy, 0.55 * (u * dy + v * dx) - z];
}

// A route owns its seat even when another boat passes in front.
const seats={
  tug:[6,-2,19], ferry:[3,-2,28], launch:[-8,0,23], sloop:[-17,-5,10],
} as const;
export function fleetPose(route:Route,t:number){
  const p=sailingAt(route,t);
  const [a,b,z]=seats[route.kind];
  const [u,v]=model(p.angle)(a,b,z);
  return {...p,u,v,level:p.y+Math.sin(t*2.4+route.offset)*.85};
}

// Sample the funnel at emission time. Airborne smoke drifts independently
// of the ship's subsequent heading and the pixel scale of the viewport.
export function exhaustAt(route:Route,t:number,age:number){
  const release=t-age*1.35;
  const {x,level,angle}=fleetPose(route,release);
  const [u,v]=model(angle)(-15,0,route.kind==='tug'?23:32);
  return {x:x+route.scale*(u+age*(5+Math.sin(release*3)*2)),
    y:level+route.scale*(v-15*age)};
}

// Each wall has its own horizontal axis. Leave a full corner post on
// both ends, including the short return on the ferry's upper bridge.
export function cabinGrid(span: number) {
  const count = Math.max(1, Math.round((span - 2) / 5));
  const pitch = (span - 2) / count;
  return Array.from({ length: count }, (_, i) => ({ left: 1.4 + i * pitch, width: pitch - .8 }));
}

const cabinGrids = new Map([8, 12, 15, 20, 34].map(span => [span, cabinGrid(span)]));

function painter(c: C, angle: number) {
  const at = model(angle);
  const near = Math.cos(angle) >= 0 ? 1 : -1;
  const end = Math.sin(angle) >= 0 ? 1 : -1;
  function face(color: string, ...pts: Point[]) {
    c.beginPath();
    for (const pt of pts) c.lineTo(...pt);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  function block(
    x: number,
    y: number,
    w: number,
    b: number,
    z: number,
    h: number,
    side: string,
    top: string,
    cap = ink,
  ) {
    const v = y + near * b,
      u = x + (w * (end + 1)) / 2;
    face(side, at(x, v, z), at(x + w, v, z), at(x + w, v, z + h), at(x, v, z + h));
    face(cap, at(u, y - b, z), at(u, y + b, z), at(u, y + b, z + h), at(u, y - b, z + h));
    face(top, at(x, y - b, z + h), at(x + w, y - b, z + h), at(x + w, y + b, z + h), at(x, y + b, z + h));
  }
  function dot(color: string, u: number, v: number, z: number, size = 2) {
    const [x, y] = at(u, v, z);
    c.fillStyle = color;
    c.fillRect(x - size / 2, y - size / 2, size, size);
  }
  return { at, near, end, face, block, dot };
}

// Paint in world axes so reflected lights ripple down the screen through turns.
export function vesselWater(c:C,route:Hull,angle:number,t:number,night:number,scale:number,sun=surfaceLight(12)){
  c.save();
  const at=model(angle);
  // Broken reflections stay below the waterline. Navigation lights turn
  // with the hull and the central wake follows the previous stern samples.
  const height=route.kind==='ferry'?18:route.kind==='tug'?13:8;
  const dx=height*scale*sun.x*sun.power,dy=height*scale*sun.y*sun.power;
  c.globalAlpha=.21+.15*sun.power;
  c.fillStyle='#0c243d';
  c.beginPath();
  for(const [u,v] of outline){
    const [a,b]=at(u,v);
    c.lineTo(a*scale+dx,b*scale+2+dy);
  }
  c.closePath();c.fill();
  // The near rail catches short glints on the sun-facing side only.
  if(sun.power>.03){
    const litSide=Math.cos(angle)*sun.y-Math.sin(angle)*sun.x>0?-1:1;
    c.fillStyle='#ccffff';
    for(let i=0;i<11;i++){
      const [u,v]=at(-20+i*3.6,litSide*9);
      const wave=Math.cos(t*2.7+route.offset+i*1.7);
      c.globalAlpha=sun.power*(.4+.32*wave);
      c.fillRect((u-1)*scale,(v+wave)*scale,2.4*scale,.8*scale);
    }
  }
  // Reflect the coloured topsides in broken bands below the near rail.
  const side=Math.cos(angle)>=0?1:-1;
  for(let i=0;i<13;i++){
    const [x,y]=at(-22+3*i,side*7);
    const swell=Math.sin(t*3+i*1.7+route.offset);
    c.fillStyle=i%4?route.paint:cream;
    c.globalAlpha=.32+.1*swell;
    c.fillRect(x*scale-2+swell,y*scale+3+swell,4,1.3);
    c.fillRect(x*scale-1-swell,y*scale+6,3,.8);
  }
  c.globalCompositeOperation='screen';
  if(night>0 && (route.kind==='ferry'||route.kind==='tug')){
    const beam=route.kind==='ferry'?16:9;
    for(let u=-beam;u<beam;u+=5){
      const [a,b]=at(u,Math.cos(angle)>0?8:-8);
      c.fillStyle=Math.cos(u+route.offset)>.2?'#ffcd79':'#7fc5e4';
      for(let j=0;j<7;j++){
        c.globalAlpha=night*.42*(1-j/7);
        c.fillRect(a*scale+Math.sin(t*3+u+j)*1.6,b*scale+3+j*2,3,1.1);
      }
    }
  }
  for(const side of [-1,1]){
    const [a,b]=at(19,side*5);
    c.fillStyle=side>0?'#64ffd0':'#ff6953';
    for(let j=0;j<6;j++){
      c.globalAlpha=night*.7*(1-j/6);
      c.fillRect(a*scale-2+Math.sin(j*2+t*5),b*scale+4+j*2,4,1);
    }
  }
  c.restore();
}

export function vessel(c: C, route: Hull, angle: number, t: number,night=0,
    helm?:{canvas:number;paint:()=>void}) {
  const {kind,offset:phase,paint}=route;
  const { at, near, end, face, block, dot } = painter(c, angle);
  const surface = (color: string, z: number) => face(color, ...outline.map(([x, y]) => at(x, y, z)));
  surface('#07375888', -2);
  for (const [level, color] of [ink, ink, paint, paint, paint, paint, cream, ink, '#d59458'].entries())
    surface(color, level);
  // Teak planks terminate before the bow narrows.
  for(let u=-22;u<10;u+=3){
    face('#915339',at(u,-7,8),at(u+.55,-7,8),at(u+.55,7,8),at(u,7,8));
  }
  for(const s of [-1,1]){
    face(cream,at(-23,7*s,8),at(10,7*s,8),at(9,8*s,8),at(-23,8*s,8));
  }
  // Split the rail from the house at the narrowing bow. Its lamps
  // follow the two corner posts, behind the glazing when seen aft.
  function bowRail() {
    c.strokeStyle = cream;
    c.lineWidth = .85;
    c.beginPath();
    for (const [x, y] of outline.slice(2, 5)) {
      c.lineTo(...at(x, y, 11));
      c.lineTo(...at(x, y, 8));
      c.lineTo(...at(x, y, 11));
    }
    c.stroke();
    for(const side of [-1,1]){
      const [x,y]=at(19,5*side,11);
      dot(side<0?'#ff615a':'#78ffce',19,side*5,11);
      lamp(c,x,y,6,night*.9,side<0?'rose':'mint');
    }
  }
  if (end < 0) bowRail();
  function cabin(x: number, w: number, b: number, z: number) {
    block(x, 0, w, b, z, 8, cream, ink, '#dcdfd5');
    function windows(start: Point, finish: Point, span: number) {
      const dx = (finish[0] - start[0]) / span;
      if (Math.abs(dx) < 1e-6) return;
      c.save();
      c.transform(dx, (finish[1] - start[1]) / span, 0, 1, start[0], start[1]);
      const bays = cabinGrids.get(span) ?? cabinGrid(span);
      for (const { left, width } of bays) {
        windowFrame(c, 'port', left, 1, width, 5, (u, v, gw, gh) => {
          const warm = Math.cos(phase + left + z) > .6-night*.85;
          c.fillStyle = warm ? '#ffce80' : '#67bfce';
          c.fillRect(u, v, gw, gh);
          c.fillStyle = warm ? '#b76541' : '#246487';
          c.fillRect(u, v + gh * .55, gw, gh * .45);
          c.fillStyle = '#fff8de99';
          c.fillRect(u + gw * .14, v, gw * .17, gh * .55);
          if(night>0 && warm){
            c.fillStyle='rgba(255,230,158,'+night*.78+')';
            c.fillRect(u,v,gw,gh*.72);
          }
        });
      }
      c.restore();
    }
    const u = x + (end > 0 ? w : 0);
    windows(at(x, near*b, z+8), at(x+w, near*b, z+8), w);
    windows(at(u, -b, z+8), at(u, b, z+8), 2*b);
    block(x - 1, 0, w + 2, b + 0.5, z + 8, 1, ink, '#fffbea');
  }
  if (kind === 'sloop') {
    // The aft bench goes behind the mast when the bow points toward us.
    const hoist=helm?.canvas??1;
    if(helm){
      block(-20,0,6,6,8,2,ink,cream);
      if(end>0)helm.paint();
    }
    block(-1, 0, 2, 0.8, 8, 31, ink, gold);
    const billow = (3 + Math.sin(t * 2 + phase))*hoist;
    for (const sign of [-1, 1]) {
      const peak = at(0, 0, 11+27*hoist),
        foot = at(0, 0, 10),
        tip = at(sign * (helm?13:19), sign * 3 * hoist, 10);
      const seam = at(sign * (helm?6:8), billow, 11+10*hoist);
      face(sign < 0 ? paint : cream, peak, seam, foot);
      face(sign < 0 ? '#7ccccf' : '#f2bb74', peak, tip, seam);
      face(sign < 0 ? '#287692' : '#ffebbe', foot, seam, tip);
    }
    if(helm){
      block(-13,0,26,.42,9,1,ink,gold);
      if(hoist<1){
        const roll=1-hoist;
        for(const side of [-1,1]){
          block(side<0?-13:1,0,12,roll,10,1.3*roll,ink,side<0?paint:cream);
          for(const d of [4,10])block(side*d,0,.7,roll+.1,10,1.45*roll,ink,gold);
        }
      }
      if(end<0)helm.paint();
    }
    dot(cream,0,0,39,2.3);
    lamp(c,0,-39,8,night,'ice');
    face(gold, at(0, 0, 39), at(0, 0, 35), at(-9, 2, 37 + Math.sin(t * 4)));
  } else if (kind === 'launch') {
    block(-26, 0, 5, 3, 3, 9, ink, '#9bacc6');
    block(-19,0,14,6,8,2,ink,'#294460');
    for(const u of [-18,-11])block(u,0,4,5,10,2,'#986354',cream);
    block(5,0,7,5,8,2,ink,cream);
    block(6,0,4,4,10,1,ink,'#447c98');
    if(!helm){
      dot(ink, -5, 0, 14, 6);
      dot('#f3b582', -4, 0, 14, 4);
    }
    face(ink,at(5,-6,9),at(5,6,9),at(1,6,15),at(1,-6,15));
    for(const v of [-5.5,.4]){
      face('#65bed4',at(4,v,10),at(4,v+5,10),at(1,v+5,14),at(1,v,14));
    }
    // A hardtop on four stanchions with an aft-facing cabin light.
    for(const x of [-13,1])for(const v of [-5,5])block(x,v,1,.5,10,8,ink,cream);
    block(-15,0,18,6,17,2,ink,cream);
    block(-12,0,10,4,19,1,ink,paint);
    block(-10,0,6,3,20,1,ink,'#467d9a');
    if(helm){
      // Open flybridge with a seat and forward instrument console.
      block(-10,0,4,3,21,2,ink,cream);
      if(end>0)helm.paint();
      block(-4,0,2,3,21,3,ink,'#8de1e0');
      if(end<0)helm.paint();
    }
    dot(night>.2?'#fffbd9':gold,-14,0,18,2.4);
    const [aftX,aftY]=at(-14,0,18);
    lamp(c,aftX,aftY,9,night);
  } else {
    const tug = kind === 'tug';
    // Seen from the bow, the stack is behind both levels of glazing.
    const funnel = () => block(-18, 0, 6, 3, tug ? 8 : 17, 15, '#ad3546', ink);
    if (tug && end > 0) funnel();
    cabin(tug ? -7 : -19, tug ? 20 : 34, 6, 8);
    if (!tug && end > 0) funnel();
    if (!tug) cabin(-8, 15, 4, 17);
    const height = tug ? 17 : 26;
    if(helm){
      const [a,b]=seats[kind];
      block(a-2,b,4,2,height,2,ink,cream);
      if(end>0)helm.paint();
      block(a+2,b,1.3,2,height,3,ink,'#77cdda');
      if(end<0)helm.paint();
    }
    const mast=helm?-4:0;
    block(mast-1, 0, 2, 1, height, 6, ink, cream);
    dot(gold,mast,0,height+7);
    lamp(c,...at(mast,0,height+7),7,night*.78);
    if (end < 0) funnel();
    // Keep the fenders on the flat part of the hull. Project their
    // faces with the side so they vanish edge-on instead of stacking.
    const v = near * 8, half = tug ? 2 : 1;
    for (let x = -19; x + half <= 9; x += tug ? 12 : 5) {
      face(ink, at(x-half,v,4-half), at(x+half,v,4-half),
        at(x+half,v,4+half), at(x-half,v,4+half));
    }
  }
  if (end > 0) bowRail();
}

export function harborFleet(c: C, t: number,night=0,
    pilot?:(c:C,index:number,p:ReturnType<typeof fleetPose>,time:number,active?:ReadonlySet<string>)=>void,
    active?:ReadonlySet<string>,sun=surfaceLight(12)) {
  const view = c.getTransform();
  const boats=sailings.map((route,index)=>({route,index,...fleetPose(route,t)})).sort((a,b)=>a.y-b.y)
    .filter(({x,y})=> (x+115)*view.a+view.e>=0 && (x-115)*view.a+view.e<=c.canvas.width &&
      (y+100)*view.d+view.f>=0 && (y-100)*view.d+view.f<=c.canvas.height);
  for(const p of boats){
    const {route,x,y,angle,speed}=p;
    const scale = route.scale;
    // Foam follows the actual previous stern positions through each turn.
    for (let i = 0; i < 16; i++) {
      const age = ((t * speed) / (50 * scale) + i / 16) % 1;
      const old = sailingAt(route, t - (age * 50 * scale) / speed);
      const at = model(old.angle);
      c.globalAlpha = 1 - age;
      c.fillStyle = i % 3 ? '#80dded' : '#efffff';
      for (const sign of [-1, 1]) {
        const [u, v] = at(-24, sign * (5 + age * 10 + Math.sin(t * 4 + i)));
        c.fillRect(old.x + u * scale, old.y + v * scale, 4 * scale, 1.2 * scale);
      }
    }
    c.globalAlpha = 1;
    c.save();
    c.translate(x,y);
    vesselWater(c,route,angle,t,night,scale,sun);
    c.restore();
  }
  // The opaque coast covers foam and reflections. Reuse these exact poses
  // after terrain compositing so roofs can project above the near quay.
  return function paintHulls(){
    let nextMarker=0;
    function paintMarkers(until:number){
      while(nextMarker<channelBuoys.length && channelBuoys[nextMarker][1]<=until){
        const [x,y]=channelBuoys[nextMarker++];
        marker(c,x,y,t,night);
      }
    }
    for(const p of boats){
      const {route,index,x,y,angle}=p;
      const scale=route.scale;
      paintMarkers(y);
      c.save();
      c.translate(x,p.level);
      c.scale(scale, scale);
      vessel(c,route,angle,t,night,pilot?{canvas:1,paint:()=>pilot(c,index,p,t,active)}:undefined);
      c.restore();
      if(route.kind==='tug'||route.kind==='ferry'){
        c.save();
        for(let i=0;i<7;i++){
          const age=((t+route.offset)/1.35+i/7)%1;
          const puff=exhaustAt(route,t,age);
          const size=(2+4*age)*scale;
          c.fillStyle=i%2?'#d8edf8':'#a3bccf';
          c.globalAlpha=(1-age)*.48;
          c.fillRect(puff.x-size*.5,puff.y-size*.5,size,size);
        }
        c.restore();
      }
    }
    paintMarkers(Infinity);
  };
}
