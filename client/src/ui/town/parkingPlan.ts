import { sideApproaches,stadiumCentre } from './stadiumPlan';
// Plan units. The aisle runs parallel to the street, between two curb cuts.
// The rear path reaches a public walk without crossing the parked cars.
function court(left:number,road:number,side:1|-1,count:number,link:number){
  const right=left+count*20;
  const back=road+side*(road===272?80:96);
  const far=link<left?right+8:left-8;
  const walk=road+side*20;
  const route=road===-480
    ? [left-8,road-24,left-8,back,right+8,back,right+8,road-24]
    : road===272 ? [left,back,right,back]
    : road===-648 ? [link,back,3288,back,3288,-748]
    : [link,back,far,back,far,walk,link,walk];
  return {left,right,road,side,count,back,route};
}
export const ridgeParking=court(312,-480,-1,9,0);
export const campusParking=[
  ...([-1,1] as const).flatMap(side=>[
    ...sideApproaches.map(a=>court(a.left,stadiumCentre.y,side,a.count,a.street)),
  ]),
  court(3176,-648,-1,5,3144),court(3300,-648,-1,5,3424),
  court(4880,272,1,4,0),court(5040,272,1,6,0),court(5240,272,1,6,0),
];
// Keep pedestrians between the two parked rows until the marked
// driveway crossings. The only crossings of the ring remain its zebras.
export const northPassage=[3288,-748,3288,-668];
export const northFootway=[3144,-668,3424,-668];
export const carParks=[ridgeParking,...campusParking];
export type CarPark=typeof ridgeParking;
// Distances from the road centre, increasing towards the parked row.
// The shallower lake lots share their front kerb with the through road.
// Preserve a raised strip between the two driveway crossings.
export function parkingSection({road,back}:CarPark){
  const end=Math.abs(back-road)-7;
  const stalls=end-34;
  const lip=road===272?23:stalls-22;
  return {end,stalls,lip,centre:(lip+stalls)/2};
}
export function nearParking(x:number,y:number,width:number,height:number){
  return extraParking(x,y,width,height)||carParks.some(({left,right,road,side,back,route})=>
    x+width/2>=Math.min(left-12,route[0]) && x-width/2<=Math.max(right+12,route[0]) &&
    y>=Math.min(road+side*12,back)-7 && y-height<=Math.max(road+side*12,back)+7);
}

// Airport west forecourt and North Avenue. The extra footpaths join
// existing walks at both ends, including the terminal zebra at x=2992.
export const terminalParkingWalk=[2684,-740,2960,-740,2960,-748];
export const avenueParkingWalk=[1236,128,1236,12,1360,12,1360,128];
export const terminalHead=[2708,-731,208,92];
export const terminalRows=[
  {x:terminalHead[0]+(terminalHead[2]-200)/2,y:-730,n:10,side:1},
  {x:2824,y:-640,n:4,side:-1},
  {x:2716,y:-598,n:3,side:-1},
  {x:2716,y:-570,n:3,side:1},
];
export const avenueRows=[{x:1248,y:22,n:5,side:1}];
export function extraParking(x:number,y:number,width:number,height:number){
  const overlaps=(l:number,t:number,r:number,b:number)=>
    x+width/2>=l && x-width/2<=r && y>=t && y-height<=b;
  return overlaps(venueCurb.edge,venueCurb.turn-8,venueCurb.walk+9,venueCurb.south+8)||
    overlaps(venueCurb.walk,venueCurb.turn-8,venueCurb.returnWalk+8,venueCurb.north+8)||
    overlaps(2680,-748,2968,-648)||overlaps(2612,-710,2812,-526)||
    overlaps(1228,4,1370,136);
}

// Reverse into the end bay aligned with the outgoing driveway.
export function exitBay(lot:CarPark){
  return lot.side>0?lot.left+10:lot.right-10;
}

// Parked tyre centres and pickup kerbs in plan coordinates. A moving car
// owns the entire stall even when it is away from its charging point.
export const terminalBay={x:terminalRows[0].x+70,y:terminalRows[0].y+18};
export const avenueBay={x:avenueRows[0].x+90,y:avenueRows[0].y+18};
export const pickupStops=[{x:2652,y:-636,vertical:true},{x:1304,y:104,vertical:false}];
export const pickupWalks=[
  [2684,-660,2672,-660,2672,-612,2684,-612],
  [1296,128,1296,120,1340,120,1340,128],
];

// Flush lamps on the passenger edge, outside the swept wheel path.
export const pickupLights=pickupStops.flatMap(({x,y,vertical})=>
  [-15,0,15].map(offset=>({x:x+(vertical?12:offset),y:y+(vertical?offset:11),vertical})));

// Parallel parking on the east curb. Negative model ids leave a space open.
// Both groups feed the same shore walk, clear of the tram and bridge ramps.
export const venueCurb={road:2284,edge:2300,outer:2316,walk:2324,returnWalk:2344,turn:248,north:336,south:556};
export const venueParking=[
  {top:244,models:[-1,-1]},
  {top:404,models:[-1,-1,7]},
].map(({top,models})=>({
  top,bottom:top+models.length*40,
  stalls:models.map((model,i)=>({model,x:(venueCurb.edge+venueCurb.outer)/2,y:top+20+i*40})),
}));
export const venueParkingWalk=[2260,venueCurb.north,venueCurb.walk,venueCurb.north,venueCurb.walk,venueCurb.south];

// Return through the garden behind the first two bays. Crossing at the
// studio forecourt keeps walkers clear of its eastern side wall.
export const venueGardenWalk=[venueCurb.walk,venueCurb.north,venueCurb.walk,venueCurb.turn,
  venueCurb.returnWalk,venueCurb.turn,venueCurb.returnWalk,venueCurb.north,venueCurb.walk,venueCurb.north];

// Keep the lead stall clear for the swept front corner during reverse parking.
export const venueStops=venueParking.map(group=>group.stalls[1]);
