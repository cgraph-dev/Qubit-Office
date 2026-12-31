import {fleetNames} from '../../../../shared/residents';
import {fairway,highDecks} from './harborChannel';
import {fleetPose,sailings} from './harborFleet';
import {paintSkipper,skipper} from './skipper';

const captains=fleetNames.map((name,i)=>skipper(name,10120+i));
export const fleetIds=new Set(captains.map(person=>person.id));

export function registerFleetResidents(t:number,active:ReadonlySet<string>,feet:Map<string,{x:number;y:number}>){
  sailings.forEach((route,index)=>{
    const {id}=captains[index];
    if(!active.has(id))return;
    const {x,level,u,v}=fleetPose(route,t);
    feet.set(id,{x:2*(x+u*route.scale),y:2*(level+v*route.scale)});
  });
}

// Keep the camera following under a span without covering a pedestrian
// on the deck with an invisible boat button.
export function underDeck(x:number,y:number){
  return y/2>=fairway.approach && y/2<=fairway.south+14 &&
    highDecks.some(deck=>Math.abs(deck.x-x/2)<=deck.half+2);
}

export function paintFleetResident(c:CanvasRenderingContext2D,index:number,
    pose:ReturnType<typeof fleetPose>,time:number,active?:ReadonlySet<string>){
  paintSkipper(c,captains[index],active,pose.angle,pose.u,pose.v,time,.49);
}
