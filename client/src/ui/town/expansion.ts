import { terminalSpan, terminalDepth, terminalGate, terminalY, terminalWalks, terminalCrossings, expressY, arrivalsCurve } from './terminalPlan';
import { arrivalSeats, plazaLinks, tennisSeats, tennisSeatPaths, fanSeats, capeLookout, channelDeck, airportBank, tennisGates, tennisGround, lakeRim, lakeShore, lakeZebras, shoreSeats, seaTerrace, rimGardens, lakeCourts, lakeGardens, lakeHomes, seaWalk, lakeWalks, stadiumRing, stadiumAccess, lakeDecks } from './stadiumPlan';
import { homeWalks } from './gardenStreets';
import { duneWalk, eastCape, eastTide, parkTurn, southRoad, southSeats, southShore, southWalks } from './southBeachPlan';
import { inlet, islandSeat, quaySeats } from './marinaPlan';
import { gardenGateWidth } from '../../art/town/gardenPaths';
import { boardwalkX, bridgeY, zooDeckRise, annexPitch, picnicOffset, overlooks } from './zooPath';
import { shopAxes, beachMats, terrace, resortLot, fishingPier, shopEntry, deckY, pierX, shopPassages, shoreLoops, shoreY, shops } from './resortLayout';
import { groundPitch } from '../../art/town/projection';
import type { Lot } from '../../world/town/catalog';

// Base map units. Each anchor is the public entrance, at bottom centre.
export const expanded: Record<string, Lot> = {
  farm: [1080, 1452, 304, 184],
  airport: [terminalGate, terminalY, terminalSpan, terminalDepth],
  castle: [2656, 580, 84, 124],
  cemetery: [2752, 580, 84, 112],
  garden: [2744, 1020, 496, 294],
  zoo: [3228, 596, 248, 192],
  school: [3416, 516, 96, 86],
  football: [3764, 672, 200, 136],
  court: [3556, 672, 164, 136],
  pool: [3980, 668, 200, 132],
  park: [4340, 612, 312, 192],
  beach: resortLot,
};
export const estate = [2496, 396, 448, 300] as const;
// Project the annex about the bridge, keeping its end clear of the south path.
export { annexPitch };
export const annexOffset = [expanded.zoo[0]-184, expanded.zoo[1]-zooDeckRise-bridgeY*annexPitch] as const;
const spine = annexOffset[0]+boardwalkX;
const deck = expanded.zoo[1]-zooDeckRise;
const picnicY = deck + picnicOffset;
const firstBoard = 4*Math.floor((annexOffset[1]+overlooks[0][1]*annexPitch)/4);
const fountainSeat = [3076,448] as const;
// The two paths around the fountain avoid the benches. The timber section
// below them is drawn by the zoo, so only its landings need stone.
export const zooLinks = [
  [spine,388,spine,416,spine,firstBoard],
  [spine,416,3052,416,3052,firstBoard,spine,firstBoard],
  [3052,460,fountainSeat[0],460,...fountainSeat],
  [spine,picnicY,expanded.zoo[0],picnicY],
  [3208,picnicY,3208,684],
  [spine,668,spine,684],
  [3344,deck,3360,deck],
] as const;
export const zooDecks = [
  [spine,firstBoard,spine,668],
  [spine,deck,3344,deck],
  [expanded.zoo[0],expanded.zoo[1],expanded.zoo[0],deck],
] as const;
export const campusCrossings = [2592, 2892, 3284, 3472, 3604, 3952, 4012] as const;

// Shared by the foot graph, crosswalk paint and lane divider breaks.
export const shuttleCrossings = [164,328] as const;
export const terminalApron = { left:2750, right:2850, radius:22 } as const;

// Ground units. The same spans drive the paint, crossing reservations and
// forecast checks. The shuttle loop has two lanes with no central refuge.
export const causeways = [2800,3712] as const;
export { terminalGate } from './terminalPlan';
export const promenadeX = 4092;
export const rescueWalk = 4072;
export const parkingRows = [92,156,216,280] as const;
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
  ...terminalCrossings.map(x=>crossing(x,expressY,false,8,12)),
  crossing(terminalGate,144,false,6,12),
  ...[532,636].map(y=>crossing(4118,y,true,18)),
  crossing(rescueWalk,368,false,18),
];

// The entrances and the agent grid use the same snapped foot positions.
export const beachGates=shops.map((u,i)=>({
  x:expanded.beach[0]-expanded.beach[2]/2+shopAxes[i],
  dx:2*(u-shopAxes[i]), // simulation pixels from walk node to door centre
  y:expanded.beach[1]-expanded.beach[3]+shopEntry.sill+2,
}));
const [beachCentre,beachBase,beachWidth,beachHeight]=expanded.beach;
const west=beachCentre-beachWidth/2, north=beachBase-beachHeight;
const promenade=north+deckY;
// Turn at the resort boundary, south of the shuttle return at y=680.
// The previous walk cut across the vehicle envelope at the bend.
const eastBoardwalk = west+beachWidth+8;
export const resortDeck = {left:west-8,right:eastBoardwalk,y:beachBase,pier:west+pierX};
const transferSeat = [4292,648] as const;
export const beachWalks=[
  ...beachMats.map(path=>path.map((n,i)=>n+(i%2?north:west))),
  [west+terrace.left,north+terrace.aisle,eastBoardwalk,north+terrace.aisle],
  [west+terrace.passage,north+terrace.aisle,west+terrace.passage,north+shoreY],
  // Return traffic stays one cell inside the edge stringers.
  ...shoreLoops.flatMap(([x,edge])=>[-4,4].map(d=>[
    west+x+d,promenade,west+x+d,north+shoreY+d,west+edge+(edge===0?-8:8),north+shoreY+d])),
  ...[-4,4].map(d=>[west+pierX+d,promenade,west+pierX+d,beachBase]),
  ...[-4,0,4].flatMap(d=>[
    [west-8,promenade+d,west+beachWidth+8,promenade+d],
    ...shopPassages.map(x=>[west+x+d,north-12,west+x+d,promenade]),
  ]),
  // Narrow to a single threshold for the door animation's final step.
  ...beachGates.flatMap(({x,y})=>[
    [x,y,x,promenade],...[-4,4].map(d=>[x+d,promenade,x+d,y+4,x,y+4]),
  ]),
  // Pass waiting passengers on the landward side of the tram roof.
  [west-8,north+shoreY,west-4,north+shoreY,west-4,beachBase-4,
    west+pierX,beachBase-4,west+pierX,beachBase],
  [west+pierX,promenade,west+pierX,beachBase],
  ...shoreLoops.map(([x,edge])=>[west+x,promenade,west+x,north+shoreY,
    west+edge+(edge===0?-8:8),north+shoreY]),
];
// Keep the teaching garden and café at the HQ corridor scale. The broad
// promenades around them use a different width and get passing lanes.
export const studySeats = [[3388,628],[3440,628]] as const;
export const squareCentres=[1410,1518] as const;
export const campusTables=[479,518].flatMap(y=>[3713,3739,3773,3799].map(x=>[x,y] as const));
export const cafeSeats = [[3676,448],[3832,448]] as const;
// South-facing service counters in the blocks between the existing paths.
export const campusFronts = [
  {room:'school',x:studySeats[0][0],y:566,half:17,height:38,walk:576},
  {room:'nursery',x:studySeats[1][0],y:566,half:17,height:35,walk:576},
  {room:'cafe',x:3756,y:452,half:48,height:52,walk:460},
] as const;
export const campusWalks = [
  ...homeWalks,
  ...campusFronts.map(({x,y,walk})=>[x,4*Math.floor(y/4+1),x,walk]),
  [3360,516,3472,516],
  ...[-4,0,4].flatMap(d=>[
    [3416+d,516,3416+d,684],
    [3160,684+d,4092,684+d],
  ]),
  ...[576,604,644].map(y=>[3360,y,3464,y]),
  ...studySeats.map(([x,y])=>[x,y,x,644]),
  [3652,460,3696,460,3696,416,3816,416,3816,460,3852,460],
  [3696,460,3696,504,3816,504,3816,460],
  [3696,460,3816,460],
  [3756,460,3756,532],
  ...cafeSeats.map(([x,y])=>[x,y,x,460]),
  ...(['court','football','pool','park'] as const).flatMap(id=>{
    const [x,y]=expanded[id];
    return id==='park'?[[x,y,x,636]]:[-4,0,4].map(d=>[x+d,y,x+d,684]);
  }),
];
// Carry the projected gate width out to the public sidewalk.
export const gardenEntries = (['farm','garden'] as const).map(id=>{
  const [x,y,width]=expanded[id];
  return {x,y,width:width*gardenGateWidth/384,end:id==='farm'?1472:1040};
});
// Connect both stadium gates to the airport bus loop and park.
export { stadiumRing, northConcourse } from './stadiumPlan';
export const lakeRoad='M4532 112Q4532 64 4580 64H4640C4752 64 4720 272 4880 272H5480C5664 272 5608 88 5780 88Q5868 88 5868 176'+parkTurn+'H4856Q4532 784 4532 340';
const circuitCentre = 'M4060 64H4112Q4132 64 4132 44V40Q4132 16 4156 16H4496Q4532 16 4532 52V324Q4532 364 4492 364H4160Q4128 364 4128 396 '+stadiumRing+' '+lakeRoad;
// The return overlaps the west stem to weld the asphalt, but only one
// dash sequence should occupy that shared stretch.
const stadiumThroughRoads=circuitCentre+'V260 '+southRoad;
export const circuitDividers=circuitCentre+' '+southRoad+' '+stadiumAccess;
export const stadiumCircuit=stadiumThroughRoads+' '+stadiumAccess;
// End both the paving and the asphalt on the host road centreline.
// A round cap here projects past the opposite curb of the narrow express lane.
export function strokeStadiumRoads(c:CanvasRenderingContext2D){
  c.stroke(new Path2D(stadiumThroughRoads));
  c.save();
  c.lineCap='butt';
  c.stroke(new Path2D(stadiumAccess));
  c.restore();
}
// The two entry paths run between tennis and the shore. Keep the deck
// anchors on land on both sides of the tidal channel.
export const lookoutGates=[4184,4440] as const;
export { channelDeck };
export const lookoutWalk=[
  lookoutGates[0],40,lookoutGates[0],-32,4144,-72,4144,-120,4180,-172,
  channelDeck.west,channelDeck.y,channelDeck.east,channelDeck.y,
  4456,-172,4484,-124,4472,-72,lookoutGates[1],-36,lookoutGates[1],40,
];
const stadiumSeats=[[5072,748],[5328,748],...tennisSeats] as const;
export const stadiumWalks = [
  ...stadiumSeats.filter(([,y])=>y===748).map(([x,y])=>[x,y,x,740]),
  ...tennisSeatPaths,...plazaLinks,
  [4100,332,4508,332,4508,40,4160,40,4160,332],
  [4428,332,4428,400],
  [4160,400,4160,332],
  [4376,40,4376,332],
  [4160,tennisGround.aisle,4508,tennisGround.aisle],
  ...tennisGates,
  lakeRim,
  ...lakeWalks,
  seaWalk,seaTerrace.walk,seaTerrace.centre,...capeLookout.paths,
  ...seaTerrace.paths,
  ...lakeZebras.map(x=>[x,seaWalk[seaWalk.indexOf(x)+1],x,352]),
  ...lakeHomes.map(({x,y,lane})=>[x,y,x,lane]),
];
export const coveWalks = [
  [4144,804,4464,804,4464,872,4304,872,4304,804],
  [4240,804,4240,948,4144,948],
  fishingPier,
];
export const avenues = [
  duneWalk,
  ...southWalks,
  ...stadiumWalks,
  ...coveWalks,
  [2260, 148, 2260, 132, 2480, 132, 2480, 388, 2720, 388, 2720, 392, 2880, 392, 2880, 388, promenadeX, 388, promenadeX, 684, 3008, 684, 3008, 704, 2480, 704, 2480, 388],
  [2260, 556, 2480, 556],
  [2540, 164, 2540, 328],
  // Campus side streets stop at the public concourse, clear of the runway.
  [3472, 388, 3472, 532, 3464, 532, 3464, 684],
  [3652, 388, 3652, 532, 3644, 532, 3644, 684],
  [rescueWalk, 388, rescueWalk, 332, 4100, 332, 4100, 92],
  ...parkingRows.map(y=>[4100,y,4088,y]),
  [3228, 620, 3360, 620],
  [3228, 660, 3360, 660],
  [3852, 388, 3852, 532],
  ...terminalWalks,
  ...campusCrossings.map(x => [x, 328, x, 388]),
  [2952, 388, 2952, 704],
  ...shuttleCrossings.map(y=>[2480,y,4012,y]),
  [4012,164,4012,328],
  // Boarding patios open onto the north side of the airport loop.
  ...[2856,2560,3320,3432,3572,3916].map(x=>[x-12,328,x-12,348,x+12,348,x+12,328]),
  [3500,164,3500,244,3476,244,3476,232,3500,232],
  [2816, 164, 2816, 328],
  [3728, 164, 3728, 328],
  [2456,736,2480,736],
  [2480, 704, 2480, 1040, 3008, 1040, 3008, 704],
  ...gardenEntries.map(({x,y,end})=>[x,y,x,end]),
  [3360, 388, 3360, 684],
  [3228, 596, 3228, 684],
  // Three sports parcels face the beach promenade. The new park opens
  // onto the stadium transfer loop and the rescue crossing.
  [3872,532,3872,684],
  [3360, 532, 4160, 532, 4160, 636, 4520, 636, 4520, 400, 4160, 400, 4160, 532],
  [promenadeX, 684, promenadeX, 636, 4160, 636],
  [...transferSeat,transferSeat[0],636],
  [4312,636,4312,648,4336,648,4336,636],
  [3008, 1040, 3008, 1080, eastBoardwalk, beachBase, eastBoardwalk, north-4, promenadeX, north-4, promenadeX, 684],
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
  [2612,448,2704,448],
  [2656,388,2656,448],
  ...readingSeats.map(([x,y])=>[x,y,x,448]),
  [2480,556,2612,556],
  [2800,556,2952,556],
  [expanded.cemetery[0],580,expanded.cemetery[0],636],
  [2612,636,2800,636],
  ...estateCourts.map(({left,right,aisle})=>[left,aisle,right,aisle]),
  ...estateSeats.map(([x,y])=>[x,y,x,y+12]),
  [2612,388,2612,704],
  [2800,392,2800,704],
  [2704,448,2704,672,2800,672],
  [2612,580,2800,580],
  [2704,448,2800,448],
  [2612,672,2704,672],
  [2704,672,2704,704],
];
export const publicSeats = [
  ...southSeats,
  ...stadiumSeats,
  ...rimGardens.flatMap(g=>g.seats),
  ...lakeGardens.flatMap(g=>g.seats),
  ...lakeCourts.map(g=>g.seat),
  ...seaTerrace.seats,...capeLookout.seats,
  islandSeat,
  ...quaySeats,
  ...estateSeats,
  ...readingSeats,
  ...studySeats,
  ...cafeSeats,
  fountainSeat,
  transferSeat,
  ...lakeDecks.flatMap(d=>d.seats),
  ...fanSeats,
  ...arrivalSeats,
  ...shoreSeats,
] as const;
// Two low-speed accesses use the vacant stalls. Keep the platform on the
// south side and turn into the existing bus loop on dry land.
// The two returns share the southern aisle with the airport access road.
// Keep the pedestrian spine on the same axis through both crossings.
export const transferGate=2188;
export const transferRows=[60,98] as const;
export const transferBays=[2116,2144,2205,2233] as const;
export const transferLoop='M2158 113Q2158 98 2143 98H2128Q2116 98 2116 86V72Q2116 60 2128 60H2248Q2260 60 2260 72V86Q2260 98 2248 98';
export const terminalAccess = [
  transferLoop,
  'M2158 165V113Q2158 98 2173 98H2298',
  'M2219 165V98',
] as const;
// The return leg joins the first parking aisle before the nose of bay one.
export const terminalParking = 'M4036 358V86Q4036 64 4058 64Q4080 64 4080 78Q4080 92 4066 92H4036';

// Both directions of the express follow the painted lanes. The timetable
// reverses this loop, so the upper loading bay serves the park shelter.
const viaduct = "M2312 88 H2496 Q2520 88 2520 112 V332 Q2520 358 2546 358 ";
const shuttleReturn = " H2530 Q2500 378 2500 348 V130 Q2500 108 2478 108 H2312 Q2298 108 2298 98 Q2298 88 2312 88";
export const shuttleRoad = viaduct + "H4048 Q4066 358 4066 368 Q4066 378 4048 378" + shuttleReturn;
const outward='H4092 Q4128 358 4128 394 V616';
const inward='V390 Q4108 378 4096 378 H4048';
const loadingLoop='V644 Q4128 660 4148 660 H4352 Q4368 660 4368 670 Q4368 680 4352 680 H4148 Q4108 680 4108 644 V616';
export const farmRoad='M4128 616 '+loadingLoop;
export const beachRescue='M4048 358 '+outward+' M4108 616 '+inward;
export const terminalExpress = viaduct + "H2776 Q2800 358 2800 334 V144 "+arrivalsCurve+" V334 Q3712 358 3736 358 "+outward+' '+loadingLoop+' '+inward+shuttleReturn;

// World coordinates. Keep the surf line at 3/4 depth while bounding the
// size of furniture independently of the size of the surrounding resort.
export function shoreActivity([x,y,w,h]:readonly number[]) {
  const scale=Math.min(1.2,w/384,h*groundPitch/224);
  const height=224*scale/groundPitch;
  return [x,y-h/4+height/4,384*scale,height] as const;
}

export const districtCoast = airportBank + lakeShore + eastCape + eastTide + southShore + 'L4154 838 H3016 V1032 Q3016 1060 2988 1060 H2492 Q2456 1060 2456 1024 ' + inlet;
export const districtShore =
  'M2460 112 Q2421 26 2417 -46 Q2409 -190 2444 -312 C2512 -476 2392 -592 2520 -884 Q2472 -1216 2540 -1340 ' + districtCoast + 'Z';

export const airportLink = 'M2520 144H4036 M2800 144V358 M3712 144V358 M2800 144'+arrivalsCurve;

// First plank, last plank and centre of each public footbridge.
export const footbridges = [[2296,2466,132],[2342,2466,556]] as const;
export const resortSides = [[3008,984],[eastBoardwalk,north+16]] as const;
