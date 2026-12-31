import {marinaNames} from '../../../../shared/residents';
import {crew} from './outdoorCrew';
import {clubCraft,clubPose,kayakPose} from './marinaTraffic';

type Boat=ReturnType<typeof clubPose>;
const people=new Map(crew.map(person=>[person.id,person]));
export const marinaSeats=clubCraft.flatMap(craft=>{
  const {club,j}=craft;
  return (club===2620?[-1,1]:[0]).map(side=>{
    const name=side?marinaNames.rental[j*2+Number(side>0)]:
      club===3800?marinaNames.rescue[j]:marinaNames.sailing[j];
    const person=people.get('resident/'+name)!;
    return {craft,side,person};
  });
});
export const marinaIds=new Set(marinaSeats.map(s=>s.person.id));
export type MarinaSeat=typeof marinaSeats[number];

// The head and vest straddle the seat origin. Apply the same two nested
// transforms as the canvas, then let the map project the resulting point.
export function seatPose(seat:MarinaSeat,boat:Boat,time:number){
  const {side,craft}=seat;
  if(!side)return {x:craft.club===3800?0:1,y:craft.club===3800?7:10,yaw:0,phase:0,underway:0,lean:0};
  const p=kayakPose(boat,side,craft.j,time);
  return {...p,lean:.7+Math.cos(p.phase)*.35};
}

export function registerMarinaResidents(time:number,active:ReadonlySet<string>,
    feet:Map<string,{x:number;y:number}>){
  for(const seat of marinaSeats){
    const {id}=seat.person;
    if(!active.has(id))continue;
    const boat=clubPose(seat.craft,time);
    const p=seatPose(seat,boat,time);
    const u=p.x-p.lean*Math.sin(p.yaw),v=p.y+p.lean*Math.cos(p.yaw);
    const cos=Math.cos(boat.angle),sin=Math.sin(boat.angle);
    feet.set(id,{x:2*(boat.x+cos*u-sin*v),y:2*(boat.y+sin*u+cos*v)});
  }
}
