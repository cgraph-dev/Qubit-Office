import { inlet, islandSeat, quaySeats } from './marinaPlan';
import { gardenGateWidth } from '../../art/town/gardenPaths';
import { boardwalkX, bridgeY, zooDeckRise } from './zooPath';
import { shopEntry, deckY, pierX, shopPassages, shoreLoops, shoreY, shops } from './resortLayout';
import { groundPitch } from '../../art/town/projection';
import type { Lot } from '../../world/town/catalog';

// Base map units. Each anchor is the public entrance, at bottom centre.
export const expanded: Record<string, Lot> = {
  farm: [4344, 604, 304, 184],
  airport: [3284, 128, 1480, 328],
  castle: [2748, 512, 84, 98],
  cemetery: [2660, 580, 81, 80],
  dungeon: [2748, 672, 80, 148],
  garden: [2744, 1020, 496, 294],
  zoo: [3228, 596, 248, 192],
  school: [3416, 516, 96, 86],
  football: [3556, 672, 156, 126],
  court: [3560, 524, 160, 128],
  pool: [3968, 520, 208, 108],
  park: [3876, 680, 416, 144],
  beach: [3576, 1080, 1120, 384],
};
export const estate = [2496, 396, 448, 300] as const;
// Project the annex about the bridge, keeping its end clear of the south path.
export const annexPitch = .85;
export const annexOffset = [expanded.zoo[0]-184, expanded.zoo[1]-zooDeckRise-bridgeY*annexPitch] as const;
const spine = annexOffset[0]+boardwalkX;
const deck = expanded.zoo[1]-zooDeckRise;
// The two paths around the fountain avoid the benches. The timber section
// below them is drawn by the zoo, so only its landings need stone.
export const zooLinks = [
  [spine,388,spine,416,3000,416,3000,480,spine,480,spine,516],
  [spine,416,3052,416,3052,480,spine,480],
  [spine,668,spine,684],
  [3344,deck,3360,deck],
] as const;
export const zooDecks = [
  [spine,516,spine,668],
  [spine,deck,3344,deck],
  [expanded.zoo[0],expanded.zoo[1],expanded.zoo[0],deck],
] as const;
export const campusCrossings = [2592, 2892, 3284, 3464, 3604, 3952, 4012] as const;

// Shared by the foot graph, crosswalk paint and lane divider breaks.
export const shuttleCrossings = [164,328] as const;
export const terminalApron = { left:2750, right:2850, radius:22 } as const;

// Ground units. The same spans drive the paint, crossing reservations and
// forecast checks. The shuttle loop has two lanes with no central refuge.
export const causeways = [2800,3712] as const;
export const terminalGate = 3284;
export const rescueWalk = 4100;
// Paint in road coordinates. The bars run parallel to traffic and repeat
// across the full pedestrian journey, including both lanes of the shuttle.
function crossing(x:number,y:number,verticalRoad:boolean,reach:number,width=14){
  const count=reach>=16 ? 12 : Math.round(reach);
  const step=2*reach/count;
  const thickness=step>=3 ? 1.6 : 1;
  const stripes=Array.from({length:count},(_,i)=>{
    const d=(i+.5)*step-reach-thickness/2;
    return verticalRoad ? [x+d,y-width/2,thickness,width] as const
      : [x-width/2,y+d,width,thickness] as const;
  });
  return {x,y,verticalRoad,reach,stripes};
}
export const resortCrossings = [
  ...campusCrossings.map(x=>crossing(x,368,false,18)),
  ...shuttleCrossings.map(y=>crossing(2510,y,true,18)),
  ...causeways.flatMap(x=>shuttleCrossings.map(y=>crossing(x,y,true,6,12))),
  crossing(terminalGate,144,false,6,12),
  ...[532,636].map(y=>crossing(4118,y,true,8)),
  crossing(rescueWalk,358,false,7),
];

// The entrances and the agent grid use the same snapped foot positions.
export const beachGates=shops.map(u=>({
  x:expanded.beach[0]-expanded.beach[2]/2+4*Math.round(u/4),
  dx:2*(u-4*Math.round(u/4)), // simulation pixels from walk node to door centre
  y:expanded.beach[1]-expanded.beach[3]+shopEntry.sill+2,
}));
const [beachCentre,beachBase,beachWidth,beachHeight]=expanded.beach;
const west=beachCentre-beachWidth/2, north=beachBase-beachHeight;
const promenade=north+deckY;
export const beachWalks=[
  ...[-4,0,4].flatMap(d=>[
    [west-8,promenade+d,west+beachWidth+8,promenade+d],
    ...shopPassages.map(x=>[west+x+d,north-12,west+x+d,promenade]),
  ]),
  ...beachGates.map(({x,y})=>[x,y,x,promenade]),
  [west+pierX,promenade,west+pierX,beachBase],
  ...shoreLoops.map(([x,edge])=>[west+x,promenade,west+x,north+shoreY,
    west+edge+(edge===0?-8:8),north+shoreY]),
];
// Keep the teaching garden and café at the HQ corridor scale. The broad
// promenades around them use a different width and get passing lanes.
export const studySeats = [[3388,628],[3440,628]] as const;
export const cafeSeats = [[3676,448],[3832,448]] as const;
// South-facing service counters in the blocks between the existing paths.
export const campusFronts = [
  {room:'school',x:studySeats[0][0],y:566,half:17,height:38,walk:576},
  {room:'nursery',x:studySeats[1][0],y:566,half:17,height:35,walk:576},
  {room:'cafe',x:3756,y:452,half:48,height:52,walk:460},
] as const;
export const campusWalks = [
  ...campusFronts.map(({x,y,walk})=>[x,4*Math.floor(y/4+1),x,walk]),
  [3360,516,3472,516],
  [3416,516,3416,684],
  ...[576,604,644].map(y=>[3360,y,3464,y]),
  ...studySeats.map(([x,y])=>[x,y,x,644]),
  [3652,460,3696,460,3696,416,3816,416,3816,460,3852,460],
  [3696,460,3696,504,3816,504,3816,460],
  [3696,460,3816,460],
  [3756,460,3756,532],
  ...cafeSeats.map(([x,y])=>[x,y,x,460]),
  ...(['court','football','pool','park'] as const).map(id=>{
    const [x,y]=expanded[id];
    return [x,y,x,id==='court'||id==='pool'?532:684];
  }),
];
// Carry the projected gate width out to the public sidewalk.
export const gardenEntries = (['farm','garden'] as const).map(id=>{
  const [x,y,width]=expanded[id];
  return {x,y,width:width*gardenGateWidth/384,end:id==='farm'?636:1040};
});
export const avenues = [
  [2260, 148, 2260, 132, 2480, 132, 2480, 388, 2720, 388, 2720, 392, 2880, 392, 2880, 388, 4100, 388, 4100, 684, 3008, 684, 3008, 704, 2480, 704, 2480, 388],
  [2260, 556, 2480, 556],
  [2540, 164, 2540, 328],
  // Campus side streets stop at the public concourse, clear of the runway.
  [3472, 388, 3472, 532, 3464, 532, 3464, 684],
  [3652, 388, 3652, 532, 3644, 532, 3644, 684],
  [rescueWalk, 388, rescueWalk, 92],
  ...[92,156,216,280].map(y=>[4100,y,4088,y]),
  [3228, 620, 3360, 620],
  [3228, 660, 3360, 660],
  [3852, 388, 3852, 532],
  [terminalGate, 128, terminalGate, 328],
  ...campusCrossings.map(x => [x, 328, x, 388]),
  [2952, 388, 2952, 704],
  ...shuttleCrossings.map(y=>[2480,y,4012,y]),
  [4012,164,4012,328],
  // Boarding patios open onto the north side of the airport loop.
  ...[2856,2560,3320,3432,3572,3916].map(x=>[x-12,328,x-12,348,x+12,348,x+12,328]),
  [3228,164,3228,176,3252,176,3252,164],
  [3500,164,3500,244,3476,244,3476,232,3500,232],
  [2816, 164, 2816, 328],
  [3728, 164, 3728, 328],
  [2480, 704, 2480, 1040, 3008, 1040, 3008, 704],
  ...gardenEntries.map(({x,y,end})=>[x,y,x,end]),
  [3360, 388, 3360, 684],
  [3228, 596, 3228, 684],
  // The park and pool share a gateway to the rural loop. Neither path
  // crosses the livestock pens. Only the short gate spur enters the farm.
  [3360, 532, 4160, 532, 4160, 636, 4520, 636, 4520, 400, 4160, 400, 4160, 532],
  [4100, 684, 4100, 636, 4160, 636],
  [4312,636,4312,648,4336,648,4336,636],
  [3008, 1040, 3008, 1080, 4144, 1080, 4144, 684, 4100, 684],
];

// Like HQ's corridor, seats occupy a side bay, with a clear lane in front.
// Coordinates are in landscape units, with two walking cells per HQ tile.
export const estateCourts = [
  {left:2480, right:2612, seat:2556, aisle:476},
  {left:2480, right:2612, seat:2556, aisle:620},
  {left:2800, right:2952, seat:2872, aisle:476},
  {left:2800, right:2952, seat:2872, aisle:620},
] as const;
export const estateSeats = estateCourts.map(({seat,aisle})=>[seat,aisle-12] as const);
export const readingSeats = [[2640,436],[2676,436]] as const;
export const estateWalks = [
  [2612,448,2704,448,2704,476],
  [2656,388,2656,448],
  ...readingSeats.map(([x,y])=>[x,y,x,448]),
  [2612,636,2704,636],
  ...estateCourts.map(({left,right,aisle})=>[left,aisle,right,aisle]),
  ...estateSeats.map(([x,y])=>[x,y,x,y+12]),
  [2612,388,2612,704],
  [2800,392,2800,704],
  [2612,476,2704,476,2704,672,2800,672],
  [2612,580,2704,580],
  [2704,512,2800,512],
  [2704,672,2704,704],
];
export const publicSeats = [
  islandSeat,
  ...quaySeats,
  ...estateSeats,
  ...readingSeats,
  ...studySeats,
  ...cafeSeats,
] as const;
// Two low-speed accesses use the vacant stalls. Keep the platform on the
// south side and turn into the existing bus loop on dry land.
export const terminalAccess = [
  'M2158 165V113Q2158 98 2173 98H2298',
  'M2219 165V98',
] as const;
export const terminalParking = 'M4036 358V86Q4036 64 4058 64H4068Q4080 64 4080 78V92';

// Single access for rescue crews, outside the park fence. The turning
// head fits in the wider shore south of the eastern retaining wall.
export const beachRescue = 'M4048 358H4100Q4118 358 4118 376V624Q4118 636 4122 644Q4134 656 4125 665Q4116 674 4116 655Q4116 647 4118 624';

// Separate inbound and outbound lanes on the airport viaduct.
const viaduct = "M2312 88 H2496 Q2520 88 2520 112 V332 Q2520 358 2546 358 ";
const shuttleReturn = " H4048 Q4066 358 4066 368 Q4066 378 4048 378 H2530 Q2500 378 2500 348 V130 Q2500 108 2478 108 H2312 Q2298 108 2298 98 Q2298 88 2312 88";
export const shuttleRoad = viaduct + shuttleReturn;
const loadingLoop='V630 Q4118 660 4152 660 H4352 Q4368 660 4368 670 Q4368 680 4352 680 H4156 Q4118 680 4118 630';
export const farmRoad='M4118 618 '+loadingLoop;
const farmTurn=' H4100 Q4118 358 4118 376 '+loadingLoop+' V376 Q4118 358 4100 358 H4048';
// The express uses the existing rescue approach, then turns in a farm loading bay.
export const terminalExpress = viaduct + "H2776 Q2800 358 2800 334 V168 Q2800 144 2824 144 H3688 Q3712 144 3712 168 V334 Q3712 358 3736 358" + farmTurn + shuttleReturn;

// World coordinates. Keep the surf line at 3/4 depth while bounding the
// size of furniture independently of the size of the surrounding resort.
export function shoreActivity([x,y,w,h]:readonly number[]) {
  const scale=Math.min(1.2,w/384,h*groundPitch/224);
  const height=224*scale/groundPitch;
  return [x,y-h/4+height/4,384*scale,height] as const;
}

export const districtShore =
  'M2460 112 Q2460 -236 2600 -236 C2830 -216 3000 -292 3212 -248 S3680 -200 3860 -244 Q4130 -292 4130 142 V346 Q4130 406 4220 382 C4452 326 4572 334 4572 476 Q4580 728 4380 706 Q4260 710 4154 704 L4154 838 H3016 V1032 Q3016 1060 2988 1060 H2492 Q2456 1060 2456 1024 ' + inlet + 'Z';

export const airportLink = 'M2520 144H4036 M2800 144V358 M3712 144V358';

// First plank, last plank and centre of each public footbridge.
export const footbridges = [[2296,2466,132],[2302,2466,556]] as const;
export const resortSides = [[3008,984],[4144,712]] as const;
