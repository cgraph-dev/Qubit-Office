import { timetable, vehicleAt } from './journeys';
import { track } from './streetTrack';
import { drivingLine } from './driving';

type Pose = ReturnType<typeof vehicleAt>;
type Point = Pick<Pose,'x'|'y'|'angle'>;

// Service traffic runs against the public circuit. Replace only the interval
// between two common tangents. Stops and the clock on both sides stay fixed.
function connector() {
  const { lane, calls } = timetable(2);
  const start = lane.findIndex(p => p.x > 1240 && p.y >= 470 && p.y < 500 && Math.sin(p.angle) > .9);
  const end = lane.findIndex(p => p.x <= 1080 && p.x >= 1050 && Math.abs(p.y-535)<12 && Math.cos(p.angle)<-.9);
  const length = (end - start + lane.length) % lane.length;
  if (start < 0 || end < 0 || calls.some(call => (call.at-start+lane.length)%lane.length < length))
    throw Error('Relief street must join between platforms');
  const bend = drivingLine(track('M1024 535 H1232 Q1260 535 1260 507 V415'), 3, true, true).reverse();
  // Offset to the right of westbound traffic, preserving the original
  // service lane width through both tangent joins.
  const path = bend.map(({x,y,angle})=>({x:x-8*Math.sin(angle),y:y+8*Math.cos(angle),angle}));
  const nearest = (p:Point) => {
    let best=Infinity, index=0;
    for(const [i,q] of path.entries()) {
      const d=(p.x-q.x)**2+(p.y-q.y)**2;
      if(d<best){best=d;index=i;}
    }
    return index;
  };
  const a=nearest(lane[start]), b=nearest(lane[end]);
  const samples = Array.from({length},(_,i)=>{
    const u=a+(b-a)*i/length, k=Math.floor(u), p=path[k], q=path[k+1];
    return {x:p.x+(q.x-p.x)*(u-k),y:p.y+(q.y-p.y)*(u-k),angle:p.angle};
  });
  return {start,length,samples,lane};
}

// State belongs to a single map. Forecasting and rider drawing are read-only.
export function serviceDiversions(){
  const {start,length,samples,lane}=connector();
  const choices = new Map<number,boolean>();
  const offset = (index:number) => (index-start+lane.length)%lane.length;
  let closed=false;
  function update(now:number, active:boolean){
    let changed = closed !== active;
    closed=active;
    for(let id=0;id<timetable(2).count;id++){
      const d=offset(vehicleAt(2,now,id).index);
      if(d>=length){
        if(choices.delete(id)) changed=true;
      } else if(!choices.has(id)){
        // A newly opened map may already have a coach inside the junction.
        choices.set(id,closed && d<40);
        changed=true;
      }
    }
    return changed;
  }
  function point(index:number,id:number){
    const d=offset(index);
    return d<length && (choices.get(id) ?? closed) ? samples[d] : lane[index];
  }
  function pose(line:number,t:number,id:number){
    const p=vehicleAt(line,t,id);
    if(line!==2)return p;
    const at=point(p.index,id);
    return {...p,x:at.x*2,y:at.y*2,angle:at.angle};
  }
  return {update,pose,point};
}
