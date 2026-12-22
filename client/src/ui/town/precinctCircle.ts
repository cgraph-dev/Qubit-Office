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
