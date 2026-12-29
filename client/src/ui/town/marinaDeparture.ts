import { benchGeometry, harborBays, marinaBenches } from './soundPlan';

type Booking={bench:readonly [number,number];side:number};
type Guest={x:number;y:number;seated:boolean;reservation?:Booking;pause:number};
const leadSide=new Map(marinaBenches.map((bench,i)=>{
  const [x,,u]=harborBays[i];
  return [bench,Math.sign(u-x)||1] as const;
}));

// Preserve the two visible seat positions until the pair has cleared the
// narrow spur. On end-entry benches the person nearest the exit goes first.
export function marinaDeparture(){
  const origins=new WeakMap<Guest,Booking>();
  const waiting=new WeakMap<Guest,{leader:Guest;until:number}>();
  function prepare(people:Guest[],clock:number){
    const held=new Set<Guest>();
    for(const p of people){
      const spot=p.reservation;
      if(p.seated&&spot&&leadSide.has(spot.bench)){
        origins.set(p,spot);
        if(clock>=p.pause&&spot.side!==leadSide.get(spot.bench)&&!waiting.has(p)){
          const leader=people.find(q=>q!==p&&q.seated&&q.reservation?.bench===spot.bench);
          if(leader)waiting.set(p,{leader,until:clock+2});
        }
      }
      const gate=waiting.get(p),origin=origins.get(p);
      if(!gate||!origin)continue;
      const {leader,until}=gate;
      // A recall or reroute must never leave the second seat locked.
      if(clock<until&&people.includes(leader)&&Math.hypot(leader.x-origin.bench[0],leader.y-origin.bench[1])<36){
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
    return spot.side*benchGeometry(spot.bench).offset*(1-distance/40);
  }
  return {prepare,offset};
}
