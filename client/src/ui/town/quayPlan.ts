import { cityScale } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';

// Harbor coordinates, before the twofold map projection.
export const shippingOffice = {
  x: 148, gate: 760, step: 732, sill: 729,
  half: cityScale.doorWidth / (2 * cityScale.plan),
  rise: cityScale.doorHeight / (cityScale.plan * groundPitch),
} as const;
export const freightLanes = [72, 240] as const;
export const freightHalfWidth = 16;

// The two public decks sit inside the loading fingers with a two-unit
// divider between the passenger boards and the moving crews.
export const quayWalks=[freightLanes[0]+freightHalfWidth+8,freightLanes[1]-freightHalfWidth-8] as const;
export const quayHeader=768;
export const quayEnd=832;
// The gap between customs and the east shed is the passenger entrance.
// Keep the full walking strip separate from crane hooks and both cart runs.
export const quayPassage={x:196,half:6,street:648,landing:756} as const;
export const quayEntrance=[shippingOffice.x,quayPassage.street,
  quayPassage.x,quayPassage.street,quayPassage.x,quayPassage.landing] as const;
// Keep the animated float and its shadow within the open berth.
export const berthMarkers=[[quayWalks[0]+22,800],[quayWalks[1]-30,804]] as const;

const freightStart=734, freightDistance=72;
export const freightEnd=freightStart+freightDistance;

export function freightAt(lane: number, clock: number) {
  const phase = (clock + (lane === 72 ? 7 : 0)) % 14;
  const fraction = Math.max(0, Math.min(1, (phase - 1) / 5, (13 - phase) / 5));
  const inward = lane < shippingOffice.x ? 1 : -1;
  // Ease shut only after the load has cleared the sill on either leg.
  const u = Math.min(1, Math.max(0, (fraction * freightDistance - 10) / 14));
  return {
    x: lane - inward * 4, workerX: lane + inward * 8,
    y: freightStart + fraction * freightDistance, loaded: phase < 7,
    moving: fraction > 0 && fraction < 1,
    lift: 1 - u * u * (3 - 2 * u),
  };
}

// Two rows of 26 × 14 containers clear of the cranes, gate and both crews.
export const cargoStacks = [
  [30, 732, 1], [92, 732, 0], [160, 732, 1], [258, 732, 0],
  [30, 747, 3], [92, 747, 2], [160, 747, 3], [258, 747, 1],
] as const;

export const cranes=[{x:14,dir:1},{x:300,dir:-1}] as const;
export const cab={left:-7.5,top:-24.5,width:14,height:8,base:711};

// Both canopy passes use full projected extents, including two units
// of sway around the cab and the overhanging trolley beam.
export function coversCrane(x:number,y:number,width:number,height:number){
  if(y<cab.base-38 || y-height>cab.base-10)return false;
  return cranes.some(site=>{
    const local=(x-site.x)*site.dir;
    return local+width/2>=-12 && local-width/2<=24;
  });
}
