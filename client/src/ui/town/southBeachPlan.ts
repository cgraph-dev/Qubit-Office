import { planMetres } from '../../art/town/cityScale';
import { fishingLights, coveJunction, resortAisles } from './resortAccess';
import { beaconJoin } from './gardenCoast';
import { lowlandBank, mountainToe, mountainBank, saddleBank } from './northernCoast';
import {track} from './streetTrack';
import {airportStart,airportBank,lakeAxis,lakeCrossings,lakeShore,lakeShoreStart} from './stadiumPlan';

export const pierAxis=lakeAxis;
export const volleyCourts=[4904,5104,5296,5496];
export const volleyLayout={y:1308,scaleX:.54,originX:110,originY:94,boardX:28,boardY:14,fanX:26};
// Net, sand, lamps and night exposure share the regulation court footprint.
export const volleySize={w:planMetres(8),h:planMetres(16)};
export const volleyBanks=[-1,1].map(side=>({x:side*(volleySize.w/2+3),y:-34}));
export const volleySessions=volleyCourts.map((x,i)=>({
  x,pace:[1,.94,1.04,.98][i],offset:[0,19.31,50.77,85.62][i],
}));
export const rescuePosts=[4768,5004,5396,5632];
// Approach each lounger from its foot. Four-unit coordinates keep the
// rendered cushions, hit targets and walking grid in the same position.
export const loungerRows=rescuePosts.map((post,i)=>{
  // Move both inner mats one walk cell away from the net. Keep
  // cushions and the shared return route aligned with each new mat.
  const centre=post;
  const lane=post+(i===0?56:i===3?-56:-52);
  const rows=[1276,1328,1380].flatMap(y=>{
    const beds=[centre-32,centre,centre+32].filter(x=>
      y+52<surfY(x)&&volleyCourts.every(cx=>Math.abs(cx-x)>60));
    if(!beds.length)return [];
    // The final inner row shares the ten-unit runner to the racks.
    // Leave four units of sand beyond the cushions before its edge.
    const feet=y+(y===1380 && (i===1 || i===2)?24:20);
    const seats=beds.flatMap(x=>[x-8,x+8].map(u=>[u,y+8] as const));
    const end=lane<centre?beds[beds.length-1]+8:beds[0]-8;
    return [{beds,y,feet,end,seats}];
  });
  const bottom=rows[rows.length-1].feet;
  const paths=[[lane,1184,lane,bottom],...rows.flatMap(({feet,end,seats})=>[
    [lane,feet,end,feet],...seats.map(([u,v])=>[u,feet,u,v]),
  ])];
  return {lane,bottom,rows,paths};
});
export const sunbeds=loungerRows.flatMap(({lane,rows})=>rows.flatMap(({beds,y})=>
  beds.map(x=>({x,y,canopyLimit:Math.min(15,Math.abs(x-lane)-6)}))));
export const loungerSeats=loungerRows.flatMap(g=>g.rows.flatMap(r=>r.seats.map(([x,y])=>[2*x,2*y] as const)));
export const pierEnd=1640;
// The final jetty plank meets the landing without a transverse rail.
export const lookout={top:pierEnd-30,bottom:pierEnd+14,half:48,opening:16};
export const lookoutSeats=[-1,1].map(side=>[pierAxis+side*32,pierEnd-16] as const);
export const lookoutLamps=[-1,1].flatMap(side=>[lookout.top,lookout.bottom].map(y=>
  [pierAxis+side*lookout.half,y] as const));
export const surfWest=4560, surfEast=5840;
export const southBeach = { x:pierAxis, y:1176, w:surfEast-surfWest+40, h:848 };
export const beachTurns=[4848,5552];
// The sand returns under the centre of the parkway. Position crowns in
// the normal direction, so the downhill sweep cannot cut their fronds.
export const parkBend={east:5868,top:340,west:5544,bottom:784};
const {east,top,west,bottom}=parkBend;
export const parkTurn=`V${top}Q${east} ${bottom} ${west} ${bottom}`;
export function dunePoint(t:number,r:number){
  const dx=(east-west)*t,dy=(bottom-top)*(1-t);
  const k=r/Math.hypot(dx,dy);
  return {x:east-t*dx+k*dy,y:bottom-(1-t)*dy+k*dx};
}
// A narrow seaward sidewalk joins the lookout zebra to the market.
// Keep samples on the pedestrian lattice without changing the road curve.
const snap=(n:number)=>4*Math.round(n/4);
// Keep the curb smooth at close zoom. Only route nodes are quantised.
export const dunePaving=[5896,192,...Array.from({length:57},(_,i)=>{
  const {x,y}=dunePoint(i/64,28);
  return [x,y];
}).flat(),
  // Ease off the parkway parallel before turning towards the market.
  5620,808,5618,812,5616,820,5616,912,5616,924,5617,930,
  5620,936,5636,964,5639,971,5640,978,5640,1016];
export const duneWalk=dunePaving.map(snap);
export const duneLights=[
  [5908,224],[5908,308],
  ...[.055,.15,.25,.36,.49,.61,.73,.84].map(t=>{
    const {x,y}=dunePoint(t,40);
    return [Math.round(x),Math.round(y)];
  }),
  [5628,866],[5636,942],[5652,992],
];
export const dunePalms=[
  {x:east+52,y:260,h:22},{x:east+54,y:338,h:24},
  ...[.09,.195,.303,.415,.535,.66,.78].map((t,i)=>({...dunePoint(t,i===0?53:60),h:i===0?22:29+i%3*3})),
];
// The beach narrows at the headland. Start past the pinch and keep
// both the lounger feet and the canopy inside the dry sand.
export const duneShades=[.48,.566,.652,.738,.824].map(t=>{
  const p=dunePoint(t,121);
  return {x:snap(p.x),y:snap(p.y)};
});
// Enter between crowns at sampled sidewalk nodes. The middle two
// parasols share a fork, with a separate approach to each footrest.
const entrance=(sample:number)=>duneWalk.slice(2+2*sample,4+2*sample);
const fork=[...entrance(36),5796,776,5824,804];
const duneEntries=[
  [...entrance(29),5864,712],
  fork, fork.slice(-2),
  [...entrance(44),5732,808,5716,844],
  [...entrance(52),5656,860],
];
export const duneAisles=duneShades.map(({x,y},i)=>{
  const approach=duneEntries[i];
  const lane=approach[approach.length-2],feet=y+24;
  const seats=[x-8,x+8].map(u=>[2*u,2*(y+8)] as const);
  const trail=[...approach];
  if(trail.at(-1)!==feet)trail.push(lane,feet);
  trail.push(x+Math.sign(x-lane)*8,feet);
  return {trail,seats,mat:approach.length>2,paths:[trail,...seats.map(([u,v])=>[u/2,feet,u/2,v/2])]};
});
export const duneSeats=duneAisles.flatMap(g=>g.seats);

// Join the foot of each group on dry sand. The middle pair already
// share a path along the fork, so enter the third row from its east end.
const toes=duneAisles.map(a=>a.trail.slice(-2));
export const duneLoop=[
  ...toes[0],5900,772,5892,792,5876,808,...toes[1],
  5824,808,5824,852,...toes[2],5776,864,5768,880,5764,888,...toes[3],
  5728,904,5708,912,...toes[4],5616,912,
];
export const duneDeck={x:5696,top:924,half:32,front:952,entry:912};
export const duneBenches=[-16,16].map(dx=>[duneDeck.x+dx,duneDeck.front-8] as const);
// Leave the deck between the benches, then turn inland before the palms.
export const duneReturnWalk=[duneDeck.x,duneDeck.top+4,duneDeck.x,972,5672,996,5672,1016,5640,1016];
export const duneLandingPaths=[
  duneReturnWalk,
  [duneDeck.x,duneDeck.entry,duneDeck.x,duneDeck.top+4],
  [duneDeck.x-20,duneDeck.top+4,duneDeck.x+20,duneDeck.top+4],
  ...duneBenches.flatMap(seat=>benchSpurs(seat,duneDeck.top+4)),
];
// Shelter the narrow strip between the parkway and its seaward walk.
// Step the planting out with the two converging curbs.
export const duneVerge=[
  [5590,834,5590,875],[5590,890,5590,927],[5592,940,5604,970],
] as const;
export const duneLanterns=[
  [5911,786],[5889,825],[5840,846],[5801,877],[5783,899],[5750,917],
  ...[-1,1].map(d=>[duneDeck.x+d*(duneDeck.half-2),duneDeck.front-2]),
];
// The headland and beach share a vertical tangent at the crossing.
export const eastCape='C5904 66.857 5952 78 5952 156 ';
export const eastTide='C5952 228 5954 300 5954 374 C5954 484 5952 570 5952 636 ';
// Follow the shore inland with a widening strip of sand. Finish under
// the paved return so a straight closing edge never reaches the sea.
export const capeStart='M5856 12 ';
export const capeBank=track(capeStart+eastCape).map(({x,y,angle})=>{
  const t=Math.max(0,Math.min(1,(y-72)/84));
  const width=18*t*t*(3-2*t);
  return {x:x-width*Math.sin(angle),y:y+width*Math.cos(angle),width};
});
// Tuck the tail of the bank below the stone apron, tapering the
// planted strip before it reaches the outer curb.
const apron=track('M5934 156 Q5934 196 5912 196');
const bankEdge=[...capeBank,...apron.map(({x,y})=>({x,y,width:18}))];
export const capeTufts=bankEdge.filter(p=>p.width>=4 && (p.y<156||p.x>=5933));
export const duneReturn=' V196 H5912 '+
  bankEdge.slice().reverse().map(({x,y})=>'L'+x.toFixed(2)+' '+y.toFixed(2)).join(' ')+'Z';
export const palmFeet=dunePalms.map(({x,y,h},i)=>{
  // Lean the two narrowest palms toward the sea so their roots stay dry.
  const lean=i<3||i%2?1:-1;
  return {x:x-lean*5*h/36,y:y+35*h/36,h,lean};
});
export const southRoad='M4848 784V916Q4848 968 4900 968H5500Q5552 968 5552 916V784';
export const crossings=[lakeCrossings[0],pierAxis,lakeCrossings[1]];
export const sandGates=[4760,...crossings,5640];
export const marketSites=sandGates.slice(1).map((right,i)=>(right+sandGates[i])/2);
// Keep the taller planting in the wide strip between the two walks.
export const parkRoads=[parkBend.bottom,968] as const;
export const parkLanterns=parkRoads.flatMap(y=>crossings.flatMap(x=>
  [-1,1].map(side=>[x+side*19,y+(side<0?-22:27)] as const)));
export const parkWalks=[848,924] as const;
export const parkGardens=crossings.slice(1).map((right,i)=>({
  left:crossings[i]+22,right:right-22,
  rear:parkBend.bottom+29,front:parkWalks[0]-18,
  top:parkWalks[0]+18,bottom:parkWalks[1]-18,
}));
// Low banks shelter the market flanks. Keep an open approach between
// each pair, in line with the east-west timber aisle.
export const duneBeds=[
  [4591,1054,34],[4660,1113,36],[4688,1168,32],
  [5763,1115,32],[5724,1162,36],[5784,972,51],[5806,1038,38],
] as const;
export const marketPalms=[
  [4572,1040,38,1],[4615,1036,34,-1],[4686,1085,32,1],[4645,1102,34,-1],
  [4706,1156,38,1],[5706,1080,38,-1],[5742,1102,46,1],[5708,1146,40,1],
] as const;
export const marketAisle=1112;
export const marketWalk=[sandGates[0],marketAisle,sandGates[sandGates.length-1],marketAisle];
// Shared by the pier rail openings, deck renderer and pedestrian graph.
// The aisle runs between consecutive piles at y=1426 and y=1442.
export const surfLanding={aisle:1432,half:136,rear:1406,front:1442};
// A three-cell landing approach separates a seated pair from through traffic.
function benchSpurs([x,y]:readonly [number,number],aisle:number){
  return [-4,0,4].map(dx=>[x+dx,aisle,x+dx,y]);
}
export const surfBays=[-1,1].map(side=>{
  const at=(d:number)=>pierAxis+side*d;
  const {aisle,half}=surfLanding;
  const seat=[at(80),aisle-16] as const;
  const racks=[at(48),at(112)];
  const mat=loungerRows[side<0?1:2];
  // Stay inland around the western pocket of wet sand. On the eastern
  // return keep the full mat width outside the end of the board rack.
  const bend=at(half+(side<0?16:12));
  const link=[mat.lane,mat.bottom,bend,mat.bottom,bend,aisle,at(half),aisle];
  return {side,seat,racks,light:[at(24),aisle-14] as const,link,
    paths:[link,[pierAxis,aisle,at(half),aisle],
      [pierAxis,aisle+4,at(half-8),aisle+4,at(half-8),aisle],
      ...benchSpurs(seat,aisle)]};
});
// Approach chairs from the sides of each parasol. Adjacent tables share
// one approach, so no route threads through the table or a seated guest.
export const cafeTables=marketSites.map(x=>[-48,0,48].map(dx=>({x:x+dx,y:1144})));
export const cafeSeats=cafeTables.flat().flatMap(({x,y})=>
  [-12,12].map(dx=>[2*(x+dx),2*y] as const));
export const cafeFacing=new Map<readonly [number,number],'left'|'right'>(
  cafeSeats.map((seat,i)=>[seat,i%2?'left':'right']));
export const singleFacing=new Map<readonly [number,number],'left'|'right'|'down'>(cafeFacing);
for(const seat of [...loungerSeats,...duneSeats])singleFacing.set(seat,'down');
for(const {seats,dining} of resortAisles){
  singleFacing.set(seats[0],dining?'right':'down');
  singleFacing.set(seats[1],dining?'left':'down');
}
// The gaps between café tables carry through traffic. Keep each planter
// on the same axis as its table, away from both exits.
export const promenadeY=1184;
export const promenadeEdge=14;
export const marketExits=marketSites.map(x=>[-1,1].map(side=>({
  x:x+side*24, width:14, start:1164, end:promenadeY-promenadeEdge,
})));
// The trading aisle and café share a flush timber landing. Turn at
// the outer chair approach before entering the parasol footprint.
export const cafeAisle=cafeTables[0][0].y-12;
export const marketLanding={top:marketAisle-8,bottom:cafeAisle+8};
export const cafePaths=marketSites.flatMap((x,i)=>[-1,1].flatMap((d,j)=>{
  const y=cafeTables[i][0].y,inner=marketExits[i][j].x,outer=x+d*68;
  const gate=sandGates[i+j];
  const landing=[-4,0,4].map(dy=>[gate,cafeAisle+dy,outer,cafeAisle+dy]);
  return [...landing,[inner,marketAisle,inner,promenadeY],[x+d*12,y,x+d*36,y],
    [outer,marketAisle,outer,y,x+d*60,y]];
}));
export const marketHedges=marketSites.flatMap((centre,i)=>[-1,1].flatMap(d=>{
  const gate=sandGates[d<0?i:i+1];
  const x=(gate-d*15+centre+d*76)/2;
  return [[1058,marketLanding.top-9],[marketLanding.bottom+10,1160]].map(([start,end])=>({x,start,end,gate,centre}));
}));
// A flush landing at the north baseline keeps guests off the playing
// surface. Enter between the benches, then turn behind the seat backs.
export const courtLandings=volleyCourts.map(court=>{
  const x=court+4,top=1200,y=1220,aisle=1204,half=26;
  const seats=[-12,12].map(dx=>[x+dx,y] as const);
  const lights=[-1,1].map(d=>[x+d*(half-1),y+3] as const);
  const paths=seats.map(([u,v])=>[x,promenadeY,x,aisle,u,aisle,u,v]);
  // Passing lanes stop behind the seat backs, clear of the scoreboard.
  for(const d of [-4,4])paths.push([x+d,promenadeY,x+d,aisle]);
  // Each half of a bench has a separate approach from the rear aisle.
  for(const [u,v] of seats)for(const d of [-4,4])paths.push([u+d,aisle,u+d,v]);
  return {court,x,top,half,seats,lights,paths};
});
export const courtSeats=courtLandings.flatMap(b=>b.seats.map(([x,y])=>[2*x,2*y] as const));
// Allow passing along the full width of the promenade and the timber
// trading aisle. The drawing already includes these shoulders.
export const marketEntry=1016;
export const entrySeats=marketSites.map(x=>[x,marketEntry+16] as const);
export const entryLanterns=entrySeats.flatMap(([x,y])=>[-15,15].map(dx=>[x+dx,y] as const));
export const coveApproach=[4464,804,4520,804,...coveJunction,4704,marketEntry,sandGates[0],marketEntry];
export const outerLamps=[
  ...fishingLights,
  [4477,880],[4491,930],[4504,948],[4560,975],[4624,975],
  [5708,978],[5686,1007],
  ...[sandGates[0],sandGates.at(-1)!].flatMap(x=>
    [-1,1].map(d=>[x+Math.sign(x-pierAxis)*18,marketAisle+d*14])),
];
export const marketPassing=[-4,4].flatMap(d=>[
  // Keep the outside lanes inside the painted width of all six zebras.
  // Stop at the lake walk so no route threads through the planting beds.
  ...crossings.map(x=>[x+d,740,x+d,marketEntry]),
  coveApproach.map((n,i)=>n+(i%2?d:0)),
  // The parkway sidewalk is narrower than the plaza. Keep both passing
  // lanes inside the eight-unit half-width and centred on the last bend.
  [5616+d,912,5616+d,924,5620+d,936,5636+d,964,5640+d,972,5640+d,marketEntry],
  ...parkWalks.map(y=>[crossings[0],y+d,crossings[2],y+d]),
  [sandGates[0],marketEntry+d,sandGates.at(-1)!,marketEntry+d],
  ...[marketAisle,promenadeY].map(y=>[sandGates[0],y+d,sandGates.at(-1)!,y+d]),
  ...sandGates.map(x=>[x+d,marketEntry,x+d,promenadeY]),
]);
// Route on the timber itself. Keeping these paths in deckPaths avoids
// painting a stone sidewalk down the pier and into the sea.
export const pierWalks=[
  ...[-4,0,4].map(dx=>[pierAxis+dx,promenadeY,pierAxis+dx,pierEnd]),
  ...[pierEnd-4,pierEnd].map(y=>[pierAxis-36,y,pierAxis+36,y]),
  ...lookoutSeats.flatMap(seat=>benchSpurs(seat,pierEnd-4)),
];
// Decks and beach approaches own their surfaces and lighting.
export const deckPaths=[duneLoop,...duneLandingPaths,...pierWalks,...marketPassing,...entrySeats.flatMap(b=>benchSpurs(b,marketEntry)),...duneAisles.flatMap(g=>g.paths),...loungerRows.flatMap(g=>g.paths),...surfBays.flatMap(b=>b.paths),...cafePaths,...courtLandings.flatMap(b=>b.paths)];
export const southSeats=[
  ...entrySeats,
  ...duneBenches,
  ...lookoutSeats,
  ...surfBays.map(b=>b.seat),
] as const;
export const southWalks=[
  [...coveApproach,sandGates.at(-1)!,marketEntry],
  [4760,1016,4760,1184,5640,1184,5640,1016],
  ...crossings.map(x=>[x,740,x,1184]),
  ...parkWalks.map(y=>[crossings[0],y,crossings[2],y]),
  marketWalk,
  ...deckPaths,
];
export function surfY(x:number){
  const u=(x-pierAxis)/660;
  return 1488-382*u**4+32*Math.sin(x/90)+12*Math.cos(x/37)+5*Math.sin(x/14);
}
export const surfPoints=Array.from({length:1+(surfEast-surfWest)/4},(_,i)=>{
  const x=surfWest+i*4;
  return [x,surfY(x)] as const;
});
// Shared inland edge of the sand and the marina tile.
export const bluffReturn=' Q4552 1040 4464 970 Q4380 960 4320 1012 Q4230 1072 4148 1044 ';
// The outer beach turns from vertical into the sampled southern strand.
// Match both end tangents so the wet sand and the foam curve together.
const eastSlope=(surfY(surfEast-4)-surfY(surfEast))/4;
const southernTurn='C5952 804 5880 '+(surfY(surfEast)-40*eastSlope)+' '+surfEast+' '+surfY(surfEast)+' '+
  surfPoints.slice(0,-1).reverse().map(([x,y])=>'L'+x+' '+y.toFixed(2)).join(' ');
export const southShore=southernTurn+bluffReturn;
export const beachLine='M5952 156 '+eastTide+southernTurn;
export const sandEdge=capeStart+eastCape+eastTide+southernTurn;
export const beachSand=sandEdge+bluffReturn+
    ' V752 Q4250 686 4448 724 C4620 728 4700 1004 4856 1030'+
    ' Q5280 1018 5480 981 C5572 944 5592 816 5544 784'+
    ` Q${parkBend.east} ${parkBend.bottom} ${parkBend.east} ${parkBend.top}`+duneReturn;
export const pierTop=1198;
export const lookoutPiles=Array.from({length:7},(_,i)=>pierAxis-lookout.half+i*lookout.half/3);
export const pierOutline=`M${pierAxis-lookout.opening} ${pierTop} H${pierAxis+lookout.opening} V${lookout.top} H${pierAxis+lookout.half} V${lookout.bottom} H${pierAxis-lookout.half} V${lookout.top} H${pierAxis-lookout.opening} Z`;
// The mainland paints west to east. The tide approaches the same bank
// from the east, so reverse the control points as well as the endpoints.
const tip=[surfWest,surfY(surfWest)],crest=[4480,1080];
// Meet the lighthouse cape halfway along its quadratic. Its reversed
// tangent is (6,-34). Keep the closing run inside the wooded parcel.
const join=beaconJoin,bend=[4536,1081],rise=[4342,1214],fall=[4430,1079];
export const duneMargins=track('M'+tip.join(' ')+bluffReturn)
  .map(({x,y,angle})=>{
    const setback=x<4300?Math.min(x-4164,4240-x):Math.min(x-4500,1086-y);
    return {x,y,angle,width:Math.min(1,setback/12)};
  }).filter(p=>p.width>0);
const xy=(p:number[])=>p.join(' ');
export const beachBank='M'+xy(join)+' C'+[rise,fall,crest].map(xy).join(' ')+
  ' Q'+xy(bend)+' '+xy(tip);
const returnBank=' Q'+xy(bend)+' '+xy(crest)+' C'+[fall,rise,join].map(xy).join(' ');
// Follow increasing distance round the headland. Average over a few
// metres so small changes of tangent don't fold the outer foam line.
// Work back from the cape joint so the dune, pier and driftwood retain
// their original phase. Include the joint only once, on the beach side.
const strand=track(beachLine+returnBank).filter((_,i)=>i%3===0);
// Anchor each bank independently at its downstream knot. This keeps all
// existing wave phases and seeded rock positions stable further east.
function bankPoints(path:string,end:{x:number;y:number}){
  const bank=track(path);
  const last=bank.at(-1)!;
  const length=bank.length-1+Math.hypot(last.x-end.x,last.y-end.y);
  const count=Math.round(length/3);
  bank.push({...end,angle:0});
  return Array.from({length:count},(_,i)=>{
    const d=i*length/count,j=Math.floor(d);
    const a=bank[j],b=bank[j+1];
    return {x:a.x+(b.x-a.x)*(d-j),y:a.y+(b.y-a.y)*(d-j)};
  });
}
const capePoints=bankPoints(lakeShoreStart+lakeShore+eastCape,strand[0]);
const runwayPoints=bankPoints(airportStart+airportBank,capePoints[0]);
const saddlePoints=bankPoints(saddleBank,runwayPoints[0]);
const ridgePoints=bankPoints(mountainBank,saddlePoints[0]);
const toePoints=bankPoints(mountainToe,ridgePoints[0]);
const northPoints=[...bankPoints(lowlandBank,toePoints[0]),...toePoints,
  ...ridgePoints,...saddlePoints,...runwayPoints,...capePoints];
const northSteps=northPoints.length;
const coastline=[...northPoints,...strand].map(({x,y},i,line)=>{
  const a=line[Math.max(0,i-5)],b=line[Math.min(line.length-1,i+5)];
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
  const step=i-northSteps;
  const exposure=step<0?i/32:(x-4340)/80;
  return {x,y,nx:dy/len,ny:-dx/len,fade:Math.max(0,Math.min(1,exposure)),step};
});
// In concave coves outward normals converge. Restrict the outer wash
// before it can double back on itself, easing over the adjacent samples.
export const tideLine=coastline.map((p,i)=>{
  let spread=1;
  if(p.step<0)for(let j=Math.max(1,i-9);j<=Math.min(i+9,northSteps-1);j++){
    const a=coastline[j-1],b=coastline[j+1];
    const turn=(a.nx*b.ny-a.ny*b.nx);
    if(turn>=0)continue;
    const radius=Math.hypot(b.x-a.x,b.y-a.y)/Math.hypot(b.nx-a.nx,b.ny-a.ny);
    spread=Math.min(spread,.78*radius/31+Math.abs(i-j)/12);
  }
  return {...p,spread};
});
// Only the sandy strand hosts shells, the rocky spit and deck approaches.
export const waveLine=tideLine.slice(northSteps);
export const northTide=tideLine.slice(0,northSteps+1);

// Reserve the whole tuft (blades and shadow) against walking surfaces.
// Use projected distance, including the round ends at the fork.
const duneRoutes=[dunePaving,duneLoop,duneReturnWalk,...duneAisles.map(a=>a.trail)];
export function duneGrassFits(x:number,y:number){
  if([...dunePalms,...duneShades].some(p=>Math.hypot(p.x-x,p.y-y)<50))return false;
  if(Math.abs(x-duneDeck.x)<duneDeck.half+20 && y>=duneDeck.entry-10 && y<duneDeck.front+16)return false;
  if(duneLanterns.some(([u,v])=>Math.hypot(u-x,v-y)<20))return false;
  if(duneLights.some(([u,v])=>Math.hypot(u-x,v-y)<24))return false;
  for(const path of duneRoutes){
    for(let i=2;i<path.length;i+=2){
      const u=path[i-2],v=path[i-1],dx=path[i]-u,dy=path[i+1]-v;
      const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)));
      if(Math.hypot(x-u-t*dx,y-v-t*dy)<(path===dunePaving?33:26))return false;
    }
  }
  return true;
}
