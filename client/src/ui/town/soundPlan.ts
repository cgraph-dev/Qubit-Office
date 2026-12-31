import { beaconBank, clubBank } from './gardenCoast';
// Plan coordinates. Retain the resort's existing boardwalk on the north side.
export const sailHarbor={x:3632,y:1332,w:1576,h:572};
export const headlands=[
  'M3040 1156 C3140 1096 3256 1144 3272 1212 Q3288 1268 3248 1320 '+clubBank+' Q2900 1558 2928 1420 Q2952 1352 2912 1280 Q2872 1180 3040 1156Z',
  'M3940 1176 C4076 1104 4252 1116 4312 1216 '+beaconBank+' Q3860 1212 3940 1176Z',
];
export const slipways=[3376,3520,3664,3808];
export const harborDecks=[[3220,1224,3964,1224]];
export const fingerWidth=20;
export const fingerEnd=1376;
// Each pier carries two adjacent navigation columns. Centre the planks
// between them and split the seaward rail around the full deck width.
export const fingers=slipways.map(x=>({x:x+2,left:x+2-fingerWidth/2,right:x+2+fingerWidth/2}));
// Short routes from the resort trail to both ends of the quay.
export const quayLinks=[3200,3984].map(x=>[x,1144,x,harborDecks[0][1]]);
// Keep the resort crossing on the centre of the gap between the quay
// gardens. Shift the last leg east of the lighthouse foundation.
export const beaconWalks=[
  [4060,1144,4060,1224,4060,1352,4068,1376,4068,1392,4068,1488],
  [4068,1488,4068,1512,4076,1524,4092,1528,4124,1528,4152,1520,
    4192,1496,4220,1472,4236,1444,4244,1412,4244,1392,4236,1372,4224,1360,4208,1360],
];
export const capeLights=[
  [4046,1166],[4074,1166],[4046,1300],[4074,1300],[4052,1374],
  [4054,1422],[4054,1510],[4136,1510],[4196,1474],[4228,1412],
  [4194,1320],[4136,1376],[4000,1368],[3952,1476],
];
export const capeBeds=[[4008,4040,1203],[4080,4112,1203],[4126,4158,1329]] as const;
export const harborApproaches=[
  ...beaconWalks,
  ...quayLinks,
  [3008,1080,3008,1224,3008,1352,3072,1456,3200,1464,3376,1464,3400,1464,3412,1468,3420,1476,3424,1488,3420,1500,3412,1508,3400,1512,3376,1512,3200,1496,3056,1496,2980,1420,3008,1352],
  [3008,1352,3200,1352,3200,1224,3008,1224],
  [3200,1224,3220,1224],[3964,1224,3984,1224,4144,1224,4144,1080],
  [3984,1224,3984,1392,3888,1472,3776,1472,3764,1472,3752,1476,3744,1484,3740,1496,3744,1508,3756,1516,3784,1516,3968,1488,4112,1488,4208,1416,4208,1272,4144,1224],
  [3984,1392,4208,1392],
  [3100,1352,3100,1340,3108,1340,3108,1352],
  [4028,1488,4028,1476,4036,1476,4036,1488],
];
// Through routes retain their original junctions. Short side walks lead
// to the seats, with a second lane so a visitor can leave a busy bay.
export const harborBays=[
  [2952,1420,2980,1420],[3160,1380,3160,1352],[3376,1488,3376,1512],
  [3784,1492,3784,1516],[4104,1364,4104,1392],[4236,1272,4208,1272],
] as const;
export const harborSeats=harborBays.map(([x,y])=>[x,y]);
// World-space bench identities are shared by rendering, picking and booking.
export const marinaBenches=harborSeats.map(([x,y])=>[x*2,y*2] as const);
const paired=new Set<readonly [number,number]>(marinaBenches);
export function benchGeometry(bench:readonly [number,number]){
  return paired.has(bench)?wide:standard;
}
const wide={half:19,offset:10},standard={half:15,offset:8};
export const harborSpurs=harborBays.map(([x,y,u,v])=>[u,v,x,y]);
export const harborReturns=harborBays.map(([x,y,u,v])=>{
  const dx=y===v?0:4,dy=x===u?0:4;
  return [x,y,x+dx,y+dy,u+dx,v+dy,u,v];
});
export const harborTrails=[
  ...harborSpurs,
  ...harborApproaches,...harborDecks,
  ...slipways.map(x=>[x,1224,x,fingerEnd-8,x+4,fingerEnd-8,x+4,1224]),
];

// Both ground caches meet here. Reserve the complete painted silhouette,
// including the clubhouse pennant, the fence returns and the beacon garden.
export const quayBeds=[3328,3504,3680,3856];
export const beaconWings=[[3976,3998],[4086,4112]] as const;
// Group the garden walk into two short planted courts. Keep the end
// posts clear of the north/south through route and the fork to the club.
export const clubBorders=[[2862,2912],[2936,2984]] as const;
export const beaconCourt=[[4006,4044],[4076,4116]] as const;
export const harborPlots=[
  ...capeLights.map(([x,y])=>[x-4,y-11,8,14]),
  ...capeBeds.map(([a,b,y])=>[a-6,y-38,b-a+12,42]),
  ...beaconCourt.map(([a,b])=>[a-6,1236,b-a+12,29]),
  ...clubBorders.map(([a,b])=>[a-5,1237,b-a+10,23]),
  [3021,1235,166,110],[3968,1405,160,73],
  ...quayBeds.map(x=>[x-60,1151,120,27]),
  ...harborBays.map(([x,y])=>[x-19,y-18,38,28]),
];
export function harborPlantBuffer(){
  const path=new Path2D();
  for(const [x,y,w,h] of harborPlots)path.rect(x,y,w,h);
  return path;
}

export const deckHalf=11;
export const deckEdge=harborDecks[0][1]+deckHalf;
export const berths=fingers.flatMap(({x},i)=>[-1,1].map(side=>{
  const y=1314+side*21;
  // Tie the bow and stern to existing rail uprights, away from the footway.
  const posts=[-1,1].map(end=>deckEdge+4+16*Math.round((y+end*17-deckEdge-4)/16));
  return {i,side,x:x+side*35,y,rail:x+side*fingerWidth/2,posts};
}));

// Fixtures share the pile pitch with jettyPosts. Keep one pitch
// between a rescue ring and the next line, even at a full marina.
export const pierFixtures=berths.map(({rail:x,side,posts})=>{
  const first=deckEdge+4;
  const last=first+16*Math.floor((fingerEnd-first)/16);
  const lampY=side<0?posts[1]+16:posts[0]-16;
  return {x,side,lamps:[first+16,lampY,last],ringY:side<0?last-16:first+48};
});
