import {berths,fingerEnd} from './soundPlan';
import {track} from './streetTrack';
import {launchPeriod,docks} from './marinaPlan';

const cycle=(t:number,length:number)=>((t%length)+length)%length;
const ease=(t:number)=>t<=0?0:t>=1?1:t*t*(3-2*t);

// Alternate sides of the sound. Each half has a single crossing window,
// including the time to turn outside the piles and back into the berth.
const slot=32;
export const soundPeriod=slot*berths.length;
const throat=fingerEnd+20;
const courses=berths.map(({x,y},index)=>{
  const east=index>=4;
  const lane=east?3630:3556;
  const dx=lane-x;
  const path=track(`M${x} ${y} V${throat} C${x} 1409 ${x+dx*.6} 1399 ${lane-dx*.16} 1438 Q${lane} 1450 ${lane} 1500 V1640`);
  return {path,start:(index%4*2+Number(east))*slot,entry:throat-y};
});
export const soundDeparture=(index:number)=>courses[index].start;
export function soundBoat(index:number,time:number){
  const {path,start,entry}=courses[index];
  const t=cycle(time-start,soundPeriod);
  const end=path.length-1;
  const distance=t<19?end*ease(t/19):t<23?end:
    t<39?end-(end-entry)*ease((t-23)/16):entry*(1-ease((t-43)/7));
  const i=Math.min(end-1,Math.floor(distance)),f=distance-i;
  const a=path[i],b=path[i+1];
  // Interpolate the tangent as well as the centre. Stepping the heading
  // at sample boundaries makes the offset helm jump on the tight bends.
  const lo=Math.max(0,i-8),hi=Math.min(end,i+8);
  const u=path[lo],v=path[hi],un=path[Math.max(0,i-7)],vn=path[Math.min(end,i+9)];
  const dx=(v.x-u.x)*(1-f)+(vn.x-un.x)*f;
  const dy=(v.y-u.y)*(1-f)+(vn.y-un.y)*f;
  const dir=Math.atan2(dy/.55,dx);
  const rotation=Math.PI*(ease((t-19)/4)+ease((t-39)/4));
  const turn=ease((t-38)/1);
  // Align with the slip before reversing the last straight segment.
  const angle=dir+(Math.PI/2-dir)*turn+rotation;
  return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,angle,
    // Hoist clear of the finger piers and furl before the docking turn.
    canvas:ease((t-7)/4)*(1-ease((t-33)/4)),
    tied:t>=50||t===0,reversing:t>=43&&t<50};
}

// Each club sends one craft at a time after the last launch has cleared
// its basin. The eastern club waits for the westbound pass.
export const clubCraft=docks.flatMap(({club,piers,end})=>piers.flatMap((pier,i)=>
  [-1,1].map(side=>({club,x:pier+19*side,y:end-(club===2620?8:16),side,j:i*2+Number(side>0)}))));
export const clubPeriod=launchPeriod*8;
export function clubBoat(boat:typeof clubCraft[number],time:number){
  const {x,y,j,club}=boat;
  const release=club===2620?12:club===2912?23:46;
  const t=cycle(time-j*launchPeriod-release,clubPeriod);
  const turnY=x>3940?267:272;
  const across=club===2620?2676:club===2912?(x<3048?2932:3164):3870;
  const sign=Math.sign(across-x);
  const out=ease(t/4)*(1-ease((t-14)/4));
  const along=ease((t-5.5)/2.5)*(1-ease((t-10)/2.5));
  const angle=sign*Math.PI*(.5*ease((t-4)/1.5)-ease((t-8)/2)+.5*ease((t-12.5)/1.5));
  return {x:x+(across-x)*along,y:y+(turnY-y)*out+(272-turnY)*along,angle,tied:t>=18||t===0};
}

// Rendering and clearance checks must sample the same swell.
export function clubPose(boat:typeof clubCraft[number],time:number){
  const p=clubBoat(boat,time);
  const roll=time*1.7+boat.x;
  return {...p,x:p.x+.6*Math.sin(roll),y:p.y+Math.cos(roll),angle:p.angle+.034*Math.sin(roll)};
}

// Keep both boats inside the reserved 18 x 44 slip envelope. The outside
// paddler leads on the crossing and the pair close ranks at the mooring.
export function kayakPose(boat:ReturnType<typeof clubPose>,side:number,j:number,time:number){
  const phase=time*(side<0?4.7:5.1)+j*1.9+side;
  const underway=ease((boat.y-227)/23);
  const x=side*(4+underway*(1+.35*Math.sin(phase*.5)));
  const y=underway*(side*3.5+1.3*Math.sin(phase));
  const yaw=underway*.035*Math.cos(phase);
  return {x,y,yaw,phase,underway};
}
