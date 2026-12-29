import { deltaBays, deltaBenches } from './reservePlan';
import { benchGeometry, harborBays, marinaBenches } from './soundPlan';

type Booking={bench:readonly [number,number];side:number};
type Guest={x:number;y:number;seated:boolean;reservation?:Booking;pause:number};
const exits=new Map<Booking["bench"],{side:number;clearance:number}>(marinaBenches.map((bench,i)=>{
  const [x,y,u,v]=harborBays[i];
  return [bench,{side:Math.sign(u-x)||1,clearance:2*Math.hypot(u-x,v-y)+24}] as const;
}));

// The garden bays already have separate standing cells. Stagger the
// merge onto the path without applying a second visual offset.
const garden=new Set<Booking['bench']>(deltaBenches);
deltaBenches.forEach((bench,i)=>{
  const {lane,y}=deltaBays[i];
  exits.set(bench,{side:1,clearance:2*(lane-y)+16});
});

// Preserve the two visible seat positions until the pair has cleared the
// narrow spur. On end-entry benches the person nearest the exit goes first.
export function marinaDeparture(){
  const origins=new WeakMap<Guest,Booking>();
  const waiting=new WeakMap<Guest,{leader:Guest;until:number;clearance:number}>();
  function prepare(people:Guest[],clock:number){
    const held=new Set<Guest>();
    for(const p of people){
      const spot=p.reservation;
      const exit=spot&&exits.get(spot.bench);
      if(p.seated&&spot&&exit){
        origins.set(p,spot);
        if(clock>=p.pause&&spot.side!==exit.side&&!waiting.has(p)){
          const leader=people.find(q=>q!==p&&q.seated&&q.reservation?.bench===spot.bench);
          if(leader)waiting.set(p,{leader,until:clock+4,clearance:exit.clearance});
        }
      }
      const gate=waiting.get(p),origin=origins.get(p);
      if(!gate||!origin)continue;
      const {leader,until}=gate;
      // A recall or reroute must never leave the second seat locked.
      // A tight turn at the point can bring the leader back alongside
      // the spur. Wait for clearance beyond the junction as well.
      if(clock<until&&people.includes(leader)&&Math.hypot(leader.x-origin.bench[0],leader.y-origin.bench[1])<gate.clearance){
        held.add(p);
      }else waiting.delete(p);
    }
    return held;
  }
  function offset(p:Guest){
    const spot=origins.get(p);
    if(!spot)return 0;
    const distance=Math.hypot(p.x-spot.bench[0],p.y-spot.bench[1]);
    if(distance>=40){origins.delete(p);return 0}
    if(garden.has(spot.bench))return 0;
    return spot.side*benchGeometry(spot.bench).offset*(1-distance/40);
  }
  return {prepare,offset};
}
