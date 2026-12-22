import { track } from './streetTrack';

export const circle = {x:911, y:308, island:4};
// Flare the three entries for the swept rear corners of long vehicles.
// Merge into the road mask before the sidewalk curb is traced.
export const apron = 'M858 292 C880 292 895 284 895 269 H927 ' +
  'C927 282 950 310 974 310 V342 C869 342 905 324 858 324 Z';

type Pose = {x:number; y:number; angle:number};

// The west arm is traversed twice, once from the north and once to the
// east. Buses traverse the same circuit in reverse. All four movements
// keep the central island on the driver's left (positive screen Y is down).
export function circulate(lane:Pose[], reverse:boolean) {
  for(let i=1;i<lane.length;i++){
    const inside = (p:Pose) => p.x>=875 && p.x<=951 && p.y>=276 && p.y<=337;
    if(!inside(lane[i]) || inside(lane[i-1])) continue;
    const start=i-1;
    while(i<lane.length && inside(lane[i])) i++;
    if(i===lane.length) break;
    const a=lane[start], b=lane[i];
    const east = a.x<875 && b.x>951;
    const north = a.y<276 && b.x<875;
    if(!east && !north) continue;
    // Fit tangent cubic entries to the actual wheel positions, preserving
    // sample indices used by signals, scheduled stops and diversion logic.
    const curve = east
      ? reverse ? 'C891 300 896 295 911 295 C929 295 930 312'
                : 'C892 316 896 324 911 324 C927 324 937 329'
      : reverse ? 'C919 291 924 295 924 308 C924 315.18 918.18 321 911 321 C897 321 892 316'
                : 'C903 296 895 300';
    const path = track(`M${a.x} ${a.y} ${curve} ${b.x} ${b.y}`);
    path.push(b);
    for(let j=start+1;j<i;j++){
      const u=(j-start)*(path.length-1)/(i-start);
      const k=Math.floor(u), p=path[k], q=path[k+1];
      lane[j]={x:p.x+(q.x-p.x)*(u-k),y:p.y+(q.y-p.y)*(u-k),angle:0};
    }
    for(let j=start+1;j<i;j++){
      const p=lane[j-1],q=lane[j+1];
      lane[j].angle=Math.atan2(q.y-p.y,q.x-p.x)+(reverse?Math.PI:0);
    }
  }
  return lane;
}

// Flush truck aprons can be crossed by the rear wheels of long vehicles.
// The smaller disk inside the apron is reserved for planting.
export const entertainmentCircle = { x:2148, y:368, island:4 };
export const terminalCircle = { x:2800, y:368, island:4 };
export const trafficCircles = [circle, entertainmentCircle, terminalCircle];

// Deflect straight approaches gently before reaching the central disk.
// Keep the original indices, including all passenger and signal reservations.
export function deflectThroughTraffic(lane:Pose[], reverse:boolean) {
  for (const {x,y} of [entertainmentCircle,terminalCircle]) {
    const changed:number[]=[];
    for (let i=1;i<lane.length-1;i++) {
      const p=lane[i], d=Math.abs(p.x-x);
      if (d>=52 || Math.abs(p.y-y)>11 || Math.abs(Math.sin(p.angle))>.05) continue;
      // Only a through movement crosses the centre on this straight.
      // Turning vehicles already follow a tangent outside the island.
      const ahead=lane[i+Math.round((x-p.x)*Math.cos(p.angle)*(reverse?-1:1))];
      if(!ahead || Math.abs(ahead.x-x)>2 || Math.abs(ahead.y-y)>11) continue;
      const side=Math.sign(Math.cos(p.angle));
      if ((p.y-y)*side<=0) continue;
      changed.push(i);
    }
    for (const i of changed) {
      const p=lane[i], side=Math.sign(Math.cos(p.angle));
      const t=Math.max(0,(Math.abs(p.x-x)-18)/34);
      const blend=1-t*t*(3-2*t);
      p.y+=(y+side*12.75-p.y)*blend;
    }
    for (const i of changed) {
      const a=lane[i-1], b=lane[i+1];
      lane[i].angle=Math.atan2(b.y-a.y,b.x-a.x)+(reverse?Math.PI:0);
    }
  }
  return lane;
}

export function paintCircle(c:CanvasRenderingContext2D, site:typeof circle) {
  c.save();
  c.translate(site.x, site.y);
  c.setLineDash([]);
  for(const [radius,color] of [[6.5,'#262939'],[6,'#ffe9b2'],[5,'#a88060'],[site.island,'#274f47'],[3.2,'#629258']] as const){
    c.fillStyle=color;
    c.beginPath(); c.arc(0,0,radius,0,Math.PI*2); c.fill();
  }
  c.fillStyle='#ffcf70';
  for(let i=0;i<4;i++){
    c.fillRect(-.65,-2.8,1.3,1.3);
    c.rotate(Math.PI/2);
  }
  c.strokeStyle=c.fillStyle='#fff1cc';
  c.lineWidth=.85;
  for(let i=0;i<3;i++){
    c.beginPath(); c.arc(0,0,10,-.62,.36); c.stroke();
    c.save(); c.rotate(-.62);
    c.beginPath(); c.moveTo(10,-2.7); c.lineTo(8.4,.6); c.lineTo(11.6,.6); c.fill();
    c.restore(); c.rotate(Math.PI*2/3);
  }
  // Yield triangles on the inbound half of each arm.
  const entries = site===circle ? [0,Math.PI/2,Math.PI+.38] :
    site===terminalCircle ? [0,Math.PI/2,Math.PI] : [0,Math.PI/2,Math.PI,-Math.PI/2];
  for(const angle of entries){
    c.save();c.rotate(angle);
    for(const dy of [5,8,11]){
      c.beginPath();c.moveTo(-20,dy);c.lineTo(-17.5,dy-1.1);c.lineTo(-17.5,dy+1.1);c.fill();
    }
    c.restore();
  }
  c.restore();
}
