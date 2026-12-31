import {yachtNames} from '../../../../shared/residents';
import {lamp} from '../../art/town/lamp';
import {skipper,paintSkipper} from './skipper';
import {windowFrame} from './windowFrame';
import { landings } from './quayPlan';
import { shoreline } from './geography';
import { deltaShore } from './reservePlan';
import { track } from './streetTrack';
// Orthographic projection shared by the hull, deck fittings, wake and route audit.
export const berths = [
  [1816, 722],
  [2112, 721],
] as const;
export { landings };
export const sailing = 12;
export const turnaround = 4;
export const voyage = sailing + turnaround;
export const hull = [
  [-26, -8],
  [9, -8],
  [21, -5],
  [30, 0],
  [21, 5],
  [9, 8],
  [-26, 8],
] as const;
export function shuttle(t: number) {
  const phase = ((t % (2 * voyage)) + 2 * voyage) % (2 * voyage);
  const back = phase >= voyage;
  const leg = phase % voyage;
  const s = Math.min(1, leg / sailing);
  const u = (1 - Math.cos(Math.PI * s)) / 2;
  const f = back ? 1 - u : u;
  const [[x, y], [a, b]] = berths;
  // Reciprocal lanes separate the two approaches. The lateral offset
  // and its slope both vanish at each landing, keeping the ramp aligned.
  const bow=back?8:-8;
  const bend=bow*Math.sin(Math.PI*f)**2;
  const slope=b-y+bow*Math.PI*Math.sin(2*Math.PI*f);
  const angle =
    Math.atan2(slope / 0.55, a - x) +
    (back ? Math.PI : 0) +
    Math.PI * Math.min(1, Math.max(0, (leg - sailing - 1) / 2));
  return { x: x + (a - x) * f, y: y + (b - y) * f+bend, angle, speed: Math.sin(Math.PI * s) };
}
// Include the full turning radius in the route audit, even at the quays.
const scale = 1.65;
function offset(p: ReturnType<typeof shuttle>, u: number, v: number, z = 0) {
  const c = Math.cos(p.angle),
    s = Math.sin(p.angle);
  return [u * c - v * s, (u * s + v * c) * 0.55 - z] as const;
}
export function project(p: ReturnType<typeof shuttle>, u: number, v: number, z = 0) {
  const [x, y] = offset(p, u, v, z);
  return [p.x + scale * x, p.y + scale * y] as const;
}

// Only deploy the gangway while the hull is stationary and facing the quay.
export function gangway(t: number) {
  const phase = ((t % (2 * voyage)) + 2 * voyage) % (2 * voyage);
  const leg = phase % voyage;
  if (leg < sailing) return;
  const leaving = leg >= voyage - 1;
  if (!leaving && leg > sailing + 1) return;
  const dock = phase >= voyage ? 0 : 1;
  const [x,y] = landings[dock];
  // The deck is above the waterline. The visible edge changes side
  // after the turn, and follows the same heave as the hull and riders.
  const end = project(shuttle(t),0,leaving ? -7 : 7,7)[1] + heave(t);
  return { x, y, end, leaving };
}

function paintRamp(c:CanvasRenderingContext2D,ramp:NonNullable<ReturnType<typeof gangway>>){
  // The hinge stays fixed to shore. Distribute whole panels along the
  // heaving span, keeping the outer shoes on the projected hull lip.
  const length=Math.abs(ramp.end-ramp.y);
  const bays=Math.max(1,Math.round(length/9));
  const pitch=length/bays;
  c.save();
  c.translate(ramp.x,ramp.y);
  c.scale(1,Math.sign(ramp.end-ramp.y));
  c.fillStyle='#0c345678';c.fillRect(-5,0,13,length);
  c.fillStyle='#192e43';c.fillRect(-6,0,12,length);
  c.fillStyle='#b98155';c.fillRect(-5,0,10,length);
  for(let i=0;i<bays;i++){
    const v=i*pitch;
    c.fillStyle=i%2?'#daab73':'#e5b97f';c.fillRect(-4.5,v,9,pitch-.65);
    c.fillStyle='#ffe1a3';c.fillRect(-4.5,v,9,.5);
    c.fillStyle='#a36845';c.fillRect(-2,v+.8,.4,pitch-1.6);c.fillRect(2,v+.8,.4,pitch-1.6);
  }
  for(const d of [-1,1]){
    const x=d*5.5;
    c.fillStyle='#f8cc77';c.fillRect(x-.55,0,1.1,length);
    for(let i=0;i<=bays;i++){
      const v=i*pitch;
      c.fillStyle='#14283b';c.fillRect(x-1.2,v-1.3,2.4,2.6);
      c.fillStyle=i===bays?'#70ffd4':'#e9f5ff';c.fillRect(x-.7,v-.7,1.4,1.4);
    }
  }
  c.fillStyle='#526580';c.fillRect(-5,0,10,1.6);
  c.fillStyle='#c2dae8';c.fillRect(-5,.2,10,.5);
  c.restore();
}

// A separate coastal sailing leaves the passenger timetable and its
// gangway windows intact. Orient the hull in unprojected water coordinates.
const channel=track('M2228 698 C2320 676 2402 646 2402 764 C2402 930 2384 1000 2404 1180 C2424 1360 2392 1440 2464 1520 Q2520 1576 2640 1576');
export const coastalLeg=46;
export function coastalPose(t:number){
  const phase=((t%(2*coastalLeg))+2*coastalLeg)%(2*coastalLeg);
  const back=phase>=coastalLeg;
  const age=phase%coastalLeg;
  const u=Math.min(1,age/(coastalLeg-4));
  const progress=(1-Math.cos(u*Math.PI))/2;
  const at=(back?1-progress:progress)*(channel.length-1);
  const i=Math.min(channel.length-2,Math.floor(at)),p=channel[i],q=channel[i+1];
  const sample=(offset:number)=>{
    const a=channel[Math.max(0,Math.min(channel.length-1,i+offset))];
    const b=channel[Math.max(0,Math.min(channel.length-1,i+offset+1))];
    return {x:a.x+(b.x-a.x)*(at-i),y:a.y+(b.y-a.y)*(at-i)};
  };
  const a=sample(-5),b=sample(5);
  const turn=Math.max(0,(age-coastalLeg+4)/4);
  const angle=Math.atan2((b.y-a.y)/.55,b.x-a.x)+(back?Math.PI:0)+turn*turn*(3-2*turn)*Math.PI;
  return {x:p.x+(q.x-p.x)*(at-i),y:p.y+(q.y-p.y)*(at-i),angle,speed:Math.sin(u*Math.PI)};
}
// Each ripple was shed from the stern at an earlier pose. The two
// vessels turn on different schedules and stop producing foam at berth.
type Course=typeof shuttle;
const helm=[-1,0,22] as const;
const heave=(t:number)=>Math.sin(t*2.7)*.55;
export const yachtCrew=yachtNames.map((name,i)=>({
  ...skipper(name,9140+i),course:i===0?shuttle:coastalPose,
}));
export function registerYachtResidents(t:number,active:ReadonlySet<string>,feet:Map<string,{x:number;y:number}>){
  for(const {id,course} of yachtCrew){
    if(!active.has(id))continue;
    const [x,y]=project(course(t),...helm);
    feet.set(id,{x:2*x,y:2*(y+heave(t))});
  }
}

export function trailingWake(course:Course,t:number,f:number){
  const origin=course(t-1.6*f);
  const spread=6+10*f+Math.sin(29*f+t)*.65;
  return {left:project(origin,-25,-spread),right:project(origin,-25,spread),
    strength:(1-f)*origin.speed};
}

let banks:Path2D[]|undefined;
function wake(c:CanvasRenderingContext2D,course:Course,t:number,night:number){
  // Separate exclusions keep the overlap of the villa and delta dry.
  banks??=[shoreline,...deltaShore].map(edge=>{
    const open=new Path2D(edge);
    open.rect(1500,480,1400,1300);
    return open;
  });
  c.save();
  for(const mask of banks)c.clip(mask,'evenodd');
  const opacity=c.globalAlpha;
  for(let i=0;i<32;i++){
    const f=((t/1.6+i/32)%1+1)%1;
    const {left,right,strength}=trailingWake(course,t,f);
    c.globalAlpha=opacity*strength;
    c.fillStyle=i%3?'#98f8ec':'#fff';
    for(const [x,y] of [left,right])c.fillRect(x-2,y-1,4+i%3,1.3);
  }
  // Keep the broken cabin reflection inside the same wet mask as
  // the foam, even when the shuttle is stationary beside the gangway.
  const p=course(t);
  const side=Math.cos(p.angle)>=0?1:-1;
  for(let i=0;i<10;i++){
    const [x,y]=project(p,-15+i*2.7,side*8);
    for(let j=0;j<6;j++){
      const drift=Math.sin(t*3+i*.6+j*2);
      c.globalAlpha=opacity*(1-j/6)*(.58+.18*drift);
      c.fillStyle=j%3===0?'#142d52':night>.35&&i%3?'#ffc372':'#97e6f4';
      c.fillRect(x-3+drift*1.6,y+2+j*1.95,6+drift,1.25);
    }
  }
  if(night>.01){
    c.save();c.globalCompositeOperation='screen';
    for(const d of [-1,1]){
      const [x,y]=project(p,18,d*5);
      c.fillStyle=d>0?'#62fdd3':'#ff8457';
      for(let j=0;j<7;j++){
        c.globalAlpha=opacity*night*.8*(1-j/7);
        c.fillRect(x+Math.sin(j*2+t*4)*2-2,y+5+j*1.8,5,1.3);
      }
    }
    c.restore();
  }
  c.restore();
}
export function crossing(c:CanvasRenderingContext2D,t:number,night=0,active?:ReadonlySet<string>){
  drawYacht(c,t,yachtCrew[0],night,active,gangway(t));
}
export function coastalYacht(c:CanvasRenderingContext2D,t:number,night=0,active?:ReadonlySet<string>){
  drawYacht(c,t,yachtCrew[1],night,active);
}
function drawYacht(c:CanvasRenderingContext2D,t:number,captain:typeof yachtCrew[number],night:number,active:ReadonlySet<string>|undefined,ramp?:ReturnType<typeof gangway>){
  const {course}=captain;
  const p=course(t);
  const view=c.getTransform();
  if((p.x+132)*view.a+view.e<0||(p.x-132)*view.a+view.e>c.canvas.width||
     (p.y+100)*view.d+view.f<0||(p.y-110)*view.d+view.f>c.canvas.height)return;
  wake(c,course,t,night);
  if (ramp && ramp.y < p.y) paintRamp(c,ramp);
  c.save();
  c.translate(0, heave(t));
  c.translate(p.x, p.y);
  c.scale(scale, scale);
  const at = (u: number, v: number, z = 0) => offset(p, u, v, z);
  function face(col: string, z: number, points: readonly (readonly [number, number])[]) {
    c.fillStyle = col;
    c.beginPath();
    for (const [u, v] of points) c.lineTo(...at(u, v, z));
    c.closePath();
    c.fill();
  }
  face('#0e466f88', -3, hull);
  for (let i = 0; i <= 7; i++)
    face(
      ['#112d4e', '#d95037', '#163759', '#294965', '#213859', '#ffedc8', '#63463b', '#e6ac6c'][i],
      i,
      hull,
    );
  // The near gangway covers the hull up to the boarding lip. The
  // far one is naturally occluded behind the cabin.
  if(ramp && ramp.y > p.y){
    c.save();
    c.translate(0,-heave(t)/scale);
    c.scale(1/scale,1/scale);
    c.translate(-p.x,-p.y);
    paintRamp(c,ramp);
    c.restore();
  }
  function tier(u: number, w: number, b: number, z: number, h: number, side: string, top: string) {
    const deck = [
      [u, -b],
      [u + w - 3, -b],
      [u + w, -b * 0.55],
      [u + w, b * 0.55],
      [u + w - 3, b],
      [u, b],
    ] as const;
    for (let i = 0; i < h; i++) face(side, z + i, deck);
    face(top, z + h, deck);
  }
  for(let u=-25;u<=-19;u+=2)
    face('#966044',7.05,[[u,-7],[u+.35,-7],[u+.35,7],[u,7]]);
  // Teak sun pads and wraparound bow rail.
  for (const d of [-1, 1]) {
    const edge = [[15, d * 6], [21, d * 4], [28, 0]];
    c.strokeStyle = '#fff8dd';
    c.lineWidth = 0.65;
    c.beginPath();
    for (const [u, v] of edge) {
      c.moveTo(...at(u, v, 7));
      c.lineTo(...at(u, v, 10));
    }
    c.moveTo(...at(15, d * 6, 10));
    for (const [u, v] of edge) c.lineTo(...at(u, v, 10));
    c.stroke();
    face('#fdf4d7', 8, [[16, d], [22, d], [22, d * 3], [16, d * 4]]);
  }
  tier(-18, 33, 7, 8, 2, '#777889', '#fff2ce');
  tier(-15, 26, 6, 10, 5, '#183959', '#6ebdd0');
  // Each tier has two long faces, a flat stern and a narrower forward
  // windscreen. Use the same setbacks as the roof. Hidden faces must
  // never paint across the front of the cabin during a turn.
  function glazing(u:number,w:number,b:number,z:number,h:number,bays:number){
    const side=Math.cos(p.angle)>=0?1:-1;
    const forward=Math.sin(p.angle)>=0;
    function glass(a:number,v:number,du:number,dv:number,count:number){
      const span=Math.hypot(du,dv);
      const [x,y]=at(a,v,z),[end,base]=at(a+du,v+dv,z);
      if(Math.abs(end-x)<.6)return;
      c.save();
      c.transform((end-x)/span,(base-y)/span,0,1,x,y);
      const pitch=span/count;
      for(let i=0;i<count;i++){
        windowFrame(c,'yachtCabin',.28+i*pitch,.12,pitch-.56,h-.24,(l,top,width,height)=>{
          const glass=c.createLinearGradient(0,top,0,top+height);
          glass.addColorStop(0,'#b3edff');glass.addColorStop(1,'#27668c');
          c.fillStyle=glass;c.fillRect(l,top,width,height);
          c.save();
          c.globalAlpha*=night;
          c.fillStyle=bays===4&&i%3?'#ffcd70':'#75e4ff';
          c.fillRect(l,top,width,height);
          c.fillStyle='#fff5ca';c.fillRect(l,top,width,height*.26);
          c.restore();
          const f=.24+.18*Math.sin(t*.8+i+p.angle);
          c.fillStyle='#ffffff88';c.fillRect(l+width*f,top,width*.15,height);
        });
      }
      c.restore();
    }
    glass(u,side*b,w-3,0,bays);
    // The chamfers face the camera independently of the long wall.
    // Cull with each facet normal, so the far one never cuts across glass.
    for(const d of [-1,1]){
      if(.45*b*Math.sin(p.angle)+3*d*Math.cos(p.angle)>0)
        glass(u+w-3,d*b,3,-d*b*.45,1);
    }
    const half=forward?b*.55:b;
    glass(forward?u+w:u,-half,0,half*2,forward?1:2);
  }
  glazing(-15,26,6,15,5,4);
  for(const d of [-1,1]){
    const [u,v]=at(18,d*5,10);
    lamp(c,u,v,6,night*.88,d>0?'mint':'rose');
    c.fillStyle=d>0?'#53ffd4':'#ff624e';c.fillRect(u-1,v-1,2,2);
  }
  tier(-17, 29, 7, 16, 1, '#768290', '#fff9df');
  tier(-11, 14, 4, 17, 3, '#2d5477', '#fff');
  glazing(-11,14,4,20,3,2);
  // Flybridge rail and rotating radar. The pennant trails the mast through turns.
  tier(-10, 12, 3, 20, 1, '#1b5878', '#e4fbff');
  for(const d of [-1,1]) {
    const [u,v] = at(-13,d*6,18);
    c.fillStyle = '#e65f38';
    c.fillRect(u-2,v,4,4);
    c.fillStyle = '#fff6db';
    c.fillRect(u-1,v+1,2,2);
  }
  // The aft mast sits behind the pilot when the bow points toward us.
  // Draw the near console
  // after the pilot when the vessel is coming towards the camera.
  const [hx,hy]=at(...helm);
  const forward=Math.sin(p.angle)>0;
  const pilot=()=>paintSkipper(c,captain,active,p.angle,hx,hy,t,.42);
  const consolePanel=()=>{
    for(let i=0;i<3;i++)
      face('#203954',21+i*.65,[[.5,-2.8],[2,-2.8],[2,2.8],[.5,2.8]]);
    face('#7cd6e3',22.4,[[.8,-2],[1.7,-2],[1.7,2],[.8,2]]);
    lamp(c,...at(1,0,23),4,night*.55,'ice');
  };
  if(!forward){consolePanel();pilot();}
  const [x, y] = at(-7, 0, 29);
  c.fillStyle = '#253456';
  c.fillRect(x, y, 1.2, 10);
  c.fillStyle = '#ff6148';
  for(let i=0;i<7;i++){
    const [u,v] = at(-7-i,0,29);
    c.fillRect(u-.55,v+Math.sin(t*6-i*.65)*i*.18,1.3,3);
  }
  if(night>.01){
    c.save();c.globalAlpha*=night;
    c.fillStyle='#fff3c9';c.fillRect(x-.55,y-1.6,2.2,1.6);
    c.fillStyle='#ffcb6555';c.beginPath();c.arc(x+.55,y-.8,2.5,0,Math.PI*2);c.fill();
    c.restore();
  }
  c.fillStyle = '#fff';
  const reach=1+3*Math.abs(Math.sin(t*3));
  c.fillRect(x-reach,y+5,reach*2,1.4);
  if(forward){pilot();consolePanel();}
  c.restore();
}
