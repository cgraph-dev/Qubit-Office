import { fishingBay } from './geography';
import { model } from './harborFleet';

// Keep the full rider between the market tug and the tallest ferry.
// Measure distance on the water
// before projecting to screen, so the ski never reverses in place.
export const skiHull=[[-12,-5],[6,-5],[13,-2],[14,0],[13,2],[6,5],[-12,5]];
export const skiCentre={x:582,y:787};
export const lapTime=2*Math.PI/.43;
const radius=10/.55,straight=2*(50-radius),half=straight+Math.PI*radius;
export function skiAt(t:number){
  const u=((t%lapTime+lapTime)%lapTime)/lapTime*2*half+straight/2;
  const s=u%half,side=Math.floor(u/half)%2?-1:1;
  const turn=Math.max(0,s-straight)/radius;
  const x=Math.min(s,straight)-straight/2+radius*Math.sin(turn);
  const angle=(side===1?0:Math.PI)-turn;
  return {x:skiCentre.x+side*x,y:skiCentre.y+side*10*Math.cos(turn),angle,heading:Math.cos(angle)};
}

export function skiPose(t:number){
  const p=skiAt(t),at=model(p.angle);
  const level=p.y+.55*Math.sin(t*9);
  const [dx,dy]=at(-3,0,5);
  return {...p,level,riderX:p.x+dx,riderY:level+dy,at};
}

// Both foam trails leave the actual stern, then drift apart downstream.
export function wakePair(t:number,f:number){
  const p=skiAt(t-f*1.35),at=model(p.angle);
  return [-1,1].map(side=>{
    const [x,y]=at(-12,side*(3+f*6));
    return {x:p.x+x,y:p.y+y};
  });
}

// A droplet keeps its launch bearing while the ski banks away.
export function skiSpray(t:number,i:number){
  const age=(t*2+i/12)%1,side=i%2?1:-1;
  const launch=skiAt(t-age*.5);
  const [u,v]=model(launch.angle)(-12-5*age,side*(2+5*age),1+15*age*(1-age));
  return {x:launch.x+u,y:launch.y+v,age};
}

export const fishingSpot={x:fishingBay.west+6,y:(fishingBay.north+fishingBay.south)/2};
const smooth=(t:number)=>{
  const u=Math.max(0,Math.min(1,t));
  return u*u*(3-2*u);
};
export function castAt(t:number){
  const beat=(t%12+12)%12;
  const flight=smooth(beat/1.35),lift=smooth((beat-7)/1.6);
  const reach=flight*(1-lift);
  const nibble=Math.exp(-((beat-6.6)**2)*7);
  const angle=.98-.58*reach+.07*nibble;
  const tipX=-3-25*Math.cos(angle),tipY=-8-25*Math.sin(angle);
  const water=17+Math.sin(4*t)+nibble*2;
  const x=-19-16*reach;
  const y=-14+(water+14)*reach-53*flight*(1-flight);
  const release=smooth((beat-9.2)/1.25);
  const fishY=y+8+(water-y-8)*release;
  return {beat,tipX,tipY,x,y,water,nibble,reach,fishY,catchHeight:lift*(1-release)};
}
