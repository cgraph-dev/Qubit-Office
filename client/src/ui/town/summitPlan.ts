import { mountainBank, toeCurve } from './northernCoast';
import { ridgeParking } from './parkingPlan';

// Plan units. The southern saddle tucks underneath the existing snow line.
export const northRidge={x:1112,y:-1140,w:2280,h:1440};
export const summitShore=mountainBank+
  ' L2032 -1044 L2156 -900 Q2268 -744 2100 -632 '+
  'C2144 -560 2160 -320 1980 -292 Q1612 -208 1388 -268 '+
  'C1200 -268 1072 -254 896 -268 Q524 -324 332 -392 '+
  'C148 -384 84 -462 96 -570 '+toeCurve+'Z';
const basin='Q1028 -956 992 -1064 C938 -1184 1148 -1216 1212 -1156 C1272 -1100 1396 -1220 1440 -1092';
export const summitLake='M1192 -960 '+basin+' C1488 -976 1292 -900 1192 -960Z';
// Open at the bridge. Fill closes beneath the planks while the stroke
// follows both banks without painting a sill across the current.
export const outletBanks='M1276 -804 C1276 -880 1240 -886 1224 -928 '+
  'Q1216 -951 1192 -956 '+basin+
  ' C1474 -1010 1384 -951 1308 -941 C1286 -938 1275 -929 1286 -913 '+
  'C1307 -883 1324 -862 1324 -804';
const toLake=' C1300 -732 1200 -752 1264 -640 C1288 -598 1352 -598 1352 -552 C1352 -440 1480 -452 1600 -476 C1720 -500 1840 -472 1880 -376';
const downstream=toLake+' Q1900 -316 1948 -292';
export const valleyInlet='M1300 -804'+toLake;
export const lowerStream='M1300 -804'+downstream;
export const meltwater='M1240 -1000 C1244 -884 1300 -916 1300 -804'+downstream;
export const lodge={x:544,y:-824};
export const lodgeSteps=[lodge.x,lodge.y+8] as const;
export const summitHomes=Array.from({length:6},(_,i)=>({
  x:288+i*64,y:-712,lane:-688,district:'suburb' as const,
}));
// Render one gate and preserve both four-unit lanes for passing walkers.
export const cottageGates=summitHomes.map(({x,y,lane})=>[x,lane,x,y,x+4,y,x+4,lane]);
export const cottageLights=summitHomes.map(({x,y},i)=>[x+(i%2?24:-24),y+11] as const);
export const orchards=[260,492].map(left=>{
  const lane=summitHomes[0].lane;
  const front=lane+52;
  const roots=Array.from({length:5},(_,i)=>({
    x:left+18+i*27,y:front-8-(i%2)*3,
    scale:[.59,.53,.62,.56,.58][i],
  }));
  return {left,right:left+144,front,roots};
});
// Scale the complete sprite before painting. Roots below the fence can
// still send a tall crown across the garden, even outside the side hedges.
export function orchardScale(x:number,y:number,half:number,rise:number,scale:number){
  for(const {left,right,front} of orchards){
    if(y<front || x+half*scale<left-4 || x-half*scale>right+4)continue;
    const available=y-front-6;
    if(rise*scale>available){
      const fit=available/rise;
      return fit<.5?0:fit;
    }
  }
  return scale;
}
export const summitBridges=[
  [1240,-804,1360,-804],[1204,-640,1324,-640],
];
// Gate coordinates stay on the same lattice as the connecting mountain circuit.
// Dungeon height includes the two offering terraces below the portal.
export const mountainLots = {
  cave: [816,-904,184,124],
  dungeon: [1712,-784,132,174],
} satisfies Record<string, [number,number,number,number]>;
const [iceX,iceY]=mountainLots.cave, [vaultX,vaultY]=mountainLots.dungeon;
export const bluffGates=[224,672] as const;
const [westGate,eastGate]=bluffGates;
// Continue the stone walk behind the parked cars to both trail forks.
// The same traces must be painted on either side of the terrain cache seam.
export const bluffLinks=bluffGates.map((gate,i)=>{
  const x=ridgeParking.route[i?4:2];
  return [gate,ridgeParking.back,x,ridgeParking.back];
});
// The east landing is west of its summit gate. A direct spur avoids
// sending walkers around the parking aisle and back along the street.
export const bluffCut=[568,ridgeParking.back,568,-528];
export const parkingTrails=[...bluffLinks,bluffCut];
// Branch at two grid nodes above the meadow. Both approaches enter
// from the sides so walkers stay behind the rail, clear of the herd.
const meadowWest=[388,-944],meadowEast=[580,-972];
export const meadowDeck={left:448,right:544,lane:-924,back:-960,front:-908};
export const meadowSeats=[meadowDeck.left+24,meadowDeck.right-24].map(x=>[x,meadowDeck.lane-16] as const);
export const summitPaths=[
  ...parkingTrails,
  [westGate,-528,westGate,-688,eastGate,-688,eastGate,-528],
  [224,-688,164,-800,296,-888,...meadowWest,484,-1004,...meadowEast,672,-944,700,iceY,iceX,iceY,iceX+40,iceY,884,-872,884,-840,972,-808,1072,-772,
    1240,-804,1360,-804,1536,-876,1616,vaultY,vaultX,vaultY,vaultX+48,vaultY,1800,-756,1960,-640,1712,-608,
    1504,-612,1324,-640,1204,-640,1024,-604,832,-604,672,-688],
  [672,-688,856,-852,884,-840],
  [296,-888,316,-824,364,-788,544,-788,608,-804,636,-888,672,-944],
  [544,-788,...lodgeSteps,lodge.x+4,lodgeSteps[1],548,-788],
  [...meadowWest,412,meadowDeck.lane,meadowDeck.left,meadowDeck.lane,
    meadowDeck.right,meadowDeck.lane,568,meadowDeck.lane,...meadowEast],
  // Return along the deck on the inside of the lanterns. Each seat
  // retains its direct approach and a second exit to the through lane.
  ...meadowSeats.map(([x,y],i)=>{
    const aisle=x+(i? -12:12);
    return [x,meadowDeck.lane,x,y,aisle,y,aisle,meadowDeck.lane];
  }),
  [1536,-876,1504,-612],
  [1024,-604,1024,-448],
  ...cottageGates,
];

// Both ends of the lake terrace return to the circuit before the river.
export const terrace={left:1064,right:1184,lane:-912,back:-948,front:-896};
export const terraceSeats=[1092,1156].map(x=>[x,terrace.lane-16] as const);
summitPaths.push(
  [972,-808,972,-840,1032,-900,terrace.left,terrace.lane,terrace.right,terrace.lane,
    1204,-888,1204,-840,1240,-804],
  [terraceSeats[0][0],terrace.lane,...terraceSeats[0],...terraceSeats[1],terraceSeats[1][0],terrace.lane],
);

// Lift supports stand on the downhill verge, away from the walking cells.
export function liftBase(u:number){
  return [700+156*u,-644-148*u] as const;
}

// The planked porches are drawn by the village after the main path.
export const summitTrails=summitPaths.filter(path=>!cottageGates.includes(path));

// Rails extend two units outside the planking, lanterns eleven above
// it and the pier shadow seven below. Include clearance for the antialias edge.
const deckBounds=[meadowDeck,terrace].map(d=>({
  left:d.left-4,right:d.right+5,top:d.back-13,bottom:d.front+9,
}));
export function clearsLookouts(x:number,y:number,half:number,rise:number,drop:number){
  return deckBounds.every(d=>x+half<d.left || x-half>d.right ||
    y+drop<d.top || y-rise>d.bottom);
}

// Keep the entire tree outside the doorway sprite. The tallest of
// the four pines belongs on the outer shoulder, away from the lintel.
export function portalPines(x:number,foot:number,width:number){
  return [-1,1].flatMap(side=>[0,1,2,3].map(i=>{
    const k=[.59,.77,.94,.71][i];
    return {x:x+side*(width/2+14*k+2+i*11),y:foot-23-i*11,k};
  }));
}
