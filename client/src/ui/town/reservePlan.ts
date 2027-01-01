import { gardenBank, saltReturn, estateBank, resortBank } from './gardenCoast';
import { valleyPaths } from './valley';
import { beachPier, farmLanding, lagoonPier, lagoonFork } from './geography';
// Plan units, shared between the coast, navigation mesh and chart.
export const silverRange={x:1960,y:-242,w:884,h:572};
export const tidalGardens={x:1352,y:1336,w:2520,h:640};
// The fairway remains open from the marina and estate to the southern sea.
export { estateBank, resortBank, tideBridges } from './gardenCoast';
export const deltaShore=[
  // The farm is the inland neck of the western peninsula. Keep the
  // lighthouse inlet open and leave the central ferry basin clear.
  'M100 1336 C62 1198 160 1164 248 1176 C304 1181 321 1154 312 1100 C296 1004 364 981 412 970 C472 956 516 960 554 1004 C628 1090 726 1010 798 976 C854 949 934 955 1016 982 C1136 1072 1328 974 1444 1044 Q1600 1072 1740 1016 Q1780 980 1832 958 L2032 888 Q2172 928 2192 838 L2216 780 '+estateBank+gardenBank+'Z',
  // The market quay remains tied to the north bank. Its old land
  // connection to the farm now ends in two elevated approaches.
  'M750 816 H812 Q844 816 844 788 V764 H892 V788 Q892 816 924 816 H984 C983 845 915 849 870 849 C810 849 770 846 750 816Z',
  resortBank+' L2496 626 V856 L2744 970 Q2872 1048 2856 1164 Q2912 1260 2784 1340 L2692 1378 '+saltReturn+'Z',
];
// Three walk columns share a single timber surface. Leave at least one
// full lily radius between each palm and the outside of the rail.
export const marshSpans=[
  {x:388,from:1220,top:1244,bottom:1432,to:1472},
  {x:1972,from:1184,top:1236,bottom:1388,to:1480},
] as const;
export const marshRoutes=marshSpans.flatMap(({x,from,to})=>
  [-4,0,4].map(dx=>[x,from,x+dx,from,x+dx,to,x,to]));
// Keep the circling formation between the north path and the tall palms.
// The sign of the tangent turns the sprites with the flock on each bend.
export function marshGull(t:number,i:number){
  const phase=t*.22;
  const x=marshSpans[1].x+96+76*Math.cos(phase)+i*19;
  const y=1213+9*Math.sin(phase)+Math.abs(i-2)*4;
  return {x,y,heading:Math.atan2(9*Math.cos(phase),-76*Math.sin(phase))};
}
export const reedIslets=[[340,1348],[508,1284],[1924,1316],[2136,1292],[2192,1384]] as const;
export const lagoonCircuits=[
  {x:442,y:1358,rx:35,ry:20,speed:.34},
  {x:2036,y:1312,rx:43,ry:23,speed:-.28},
] as const;
function flockPhase(pool:number,bird:number,t:number){
  const {speed}=lagoonCircuits[pool];
  return speed*t+pool*2.1-Math.sign(speed)*bird*.64;
}
export function duckPosition(pool:number,bird:number,t:number){
  const {x,y,rx,ry,speed}=lagoonCircuits[pool];
  const phase=flockPhase(pool,bird,t);
  return {x:x+rx*Math.sin(phase),y:y+ry*Math.cos(phase),dir:Math.sign(speed*Math.cos(phase))||1};
}
// Sample behind the bird by arc length. A constant time offset would
// shorten the wake at the narrow end of each elliptical circuit.
export function wakePoint(pool:number,bird:number,t:number,distance:number){
  const {rx,ry,speed}=lagoonCircuits[pool];
  const phase=flockPhase(pool,bird,t);
  const rate=(p:number)=>Math.hypot(rx*Math.cos(p),ry*Math.sin(p));
  const mid=phase-Math.sign(speed)*distance/(2*rate(phase));
  const age=distance/(Math.abs(speed)*rate(mid));
  const p=phase-speed*age;
  const {x,y}=duckPosition(pool,bird,t-age);
  const k=Math.sign(speed)/rate(p);
  return {x,y,nx:ry*Math.sin(p)*k,ny:rx*Math.cos(p)*k};
}

export const lagoons=[
  'M284 1312 C284 1240 398 1284 450 1240 C542 1190 640 1256 580 1312 Q532 1340 578 1380 C606 1456 432 1396 366 1420 Q246 1434 284 1312Z',
  'M1856 1300 C1874 1176 1972 1292 2060 1244 C2180 1160 2316 1240 2228 1308 C2176 1356 2316 1400 2180 1432 Q2096 1444 2024 1392 C1952 1336 1836 1412 1856 1300Z',
];
// Both doorways have a short landing off a through path. Keep the
// rotor, entrance and chart anchored to the same mill coordinates.
export const farmMills=[[1352,1380],[972,1176]] as const;
// Include the full diagonal sweep of the outer canvas corner, not just
// the length of the spar. Fence posts extend five units below each plot.
export const millRotor={hub:43,span:30,sail:7};
export const millFields=[[1016,1154,104,32],[1136,1154,80,32],[1280,1260,152,36],[1280,1412,152,44]] as const;
// Keep the front of each counter one clear walking cell beyond its sill.
export const harvestAisle={west:972,east:1232,row:1236,through:1240};
export const farmStalls=Array.from({length:4},(_,i)=>[1036+i*44,harvestAisle.row-8] as const);
export const harvestWalks=[
  [1256,1068,1256,1092,harvestAisle.east,1116,harvestAisle.east,harvestAisle.through],
  [harvestAisle.west,harvestAisle.row,harvestAisle.east,harvestAisle.row],
  ...farmStalls.map(([x])=>[x,harvestAisle.row,x,harvestAisle.through]),
];
// The east mill has a clear central sweep between the two fruit rows.
export const orchardRows=[
  [1028,4,1136],[1140,3,1136],[1278,2,1358],[1402,2,1358],
] as const;
export const orchardTrees=orchardRows.flatMap(([left,count,y],row)=>
  Array.from({length:count},(_,i)=>({x:left+i*24,y,scale:.66,hue:row%2?'#ffcd57':'#ef6740'})));
const millLanterns=[[1006,1223],[1196,1223],[1244,1144],[1244,1192]];
export const millWalks=[
  [868,1192,972,1192,972,1240],
  [1248,1392,1464,1392],
  ...farmMills.map(([x,y],i)=>{
    const lane=i?1192:1392;
    return [x,lane,x,y+4,x+4,y+4,x+4,lane];
  }),
];
export const orchardLane={from:936,to:1064,y:1488};
export const farmLights=[
  [888,836],...millLanterns,
  ...[976,1004,1048,1120,1164].map(y=>[880,y]),
  ...[992,1024,1072,1116,1160].map(y=>[2028,y]),
  [896,1206],[956,1206],[1268,1380],[1436,1380],[936,1502],[1064,1502],
];
// Set the benches back from both bends. Each opening has two walk cells.
export const lagoonSeats=[[272,1204],[536,1452]] as const;
export const lagoonRails=lagoonSeats.flatMap(([x,y])=>[
  [x-44,x-18,y+3],[x+18,x+44,y+3],
]).concat([[2644,2662,1271],[2698,2716,1271]]);
// Each pair fans outward by 17 units plus the leaning crown and wind.
export const bayPalms=[[588,1144],[1512,1116],[2216,976]] as const;
export const bayPalmBounds={half:44,height:50};
// The district surface covers the delta until its southern edge.
// Carry the sidewalk across that overlap on the same axes as the trails.
export const gardenLandings=[2480,2768] as const;
export const gardenEdge=1060;
export const gardenLamps=gardenLandings.flatMap(x=>[x-14,x+14].map(u=>[u,gardenEdge+14]));
export const gardenBorders=[
  [2504,2560,1074],[2576,2620,1074],[2636,2692,1074],[2708,2744,1074],
] as const;
// Both sides of the fruit garden share the same two forks. The south
// spur meets the sloping bank trail exactly halfway along its last leg.
export const gardenWalks=[
  [gardenLandings[0],1160,2544,1160,2580,1124,2668,1124,2704,1160,gardenLandings[1],1160],
  [2544,1160,2580,1196,2668,1196,2704,1160],
  [2580,1196,2580,1296],
];
export const gardenCourt={x:2624,y:1160,half:44};
export const courtLights=[
  [2512,1146],[2512,1174],[2736,1146],[2736,1174],
  [2600,1110],[2648,1110],[2566,1252],[2594,1252],
];
export const lagoonLights=[...gardenLamps,...courtLights,[2664,1286],[2696,1286],[418,1008],[446,1008],[320,1211],[484,1458],[404,1458],[2056,1158],[2104,1158],[1956,1212],[1988,1212],[1956,1436],[1988,1436]];
// Keep the lookout off the through lane. The return column shares its pad.
export const channelSeat=[2296,1168] as const;
// Keep the reservation order stable when moving a seat off the trail.
// Both columns share one narrow gravel stem, even at a diagonal turn.
export const deltaBays=[
  ...lagoonSeats.map(([x,y])=>[x,y,y+20,4]),
  [900,1440,1472,4],[1344,1188,1216,4],[1392,1492,1520,4],
  [1920,1452,1480,4],[...channelSeat,1184,4],[2680,1292,1312,4],
  [444,1452,1472,4],[2080,1156,1184,4],
].map(([x,y,lane,offset])=>({
  x,y,lane,offset,
  route:[x-offset,lane,x-offset,y,x+offset,y,x+offset,lane,x,lane,x,y],
  stem:[x,lane-4,x,y+4],
}));
export const deltaSeats=deltaBays.map(({x,y})=>[x,y]);
export const deltaBenches=deltaSeats.map(([x,y])=>[x*2,y*2] as const);
export const bayStems=deltaBays.map(b=>b.stem);
export const bayRoutes=deltaBays.map(b=>b.route);
export const bayLights=deltaBays.slice(2,6).flatMap(({x,y})=>[x-17,x+17].map(u=>[u,y+1]));
export const villaGate={axis:2016,half:11,start:949,end:981};
export const villaBeds=[
  [1884,1960],[1986,2002],[2030,2068],[2092,2166],
] as const;
export const deltaFences=[...lagoonRails,...gardenBorders,
  [412,426,1455],[462,476,1455],[2036,2050,1159],[2110,2130,1159],
  [1960,1998,1027],[2034,2072,1027],[890,940,1180],[1280,1324,1380],[1380,1424,1380]] as const;

// Connect the protected riding strip to the farm walk at both ends.
// The east-west orchard crossing remains a walking transfer.
export const farmLane=[farmLanding[0],beachPier,farmLanding[0],1168] as const;
const [farmAxis,landing,,turn]=farmLane;
const bikeAxis=farmAxis-24;
export const farmRide=[farmAxis,landing+20,bikeAxis,landing+20,bikeAxis,turn,farmAxis,turn];
export const farmSections=[
  {x:bikeAxis,top:landing+32,bottom:1072},
  {x:bikeAxis,top:1104,bottom:turn-12},
];
export const farmApproach=[farmAxis,landing,farmAxis,1300];
export const produceWalk=[farmAxis,landing,farmAxis,768,756,768,756,764,988,764,988,768,farmLanding[1],768,farmLanding[1],farmRide[1],farmAxis,farmRide[1]];
export const deltaTrails=[
  ...gardenWalks,
  farmRide,
  ...millWalks,
  ...harvestWalks,
  ...marshRoutes,
  ...bayRoutes,
  [920,1472,orchardLane.from,orchardLane.y,orchardLane.to,orchardLane.y,1080,1472],
  // Two ways round the orchard from the lighthouse down to the lagoon.
  [lagoonPier[2],lagoonPier[3],lagoonPier[2],lagoonFork,368,1060,352,1140,360,1224],
  [508,1044,488,1116,520,1160,576,1184],
  [villaGate.axis,944,villaGate.axis,1184,1840,1184,1792,1240,1792,1352,1816,1440,1920,1480,2096,1480,2240,1492,2344,1424,2344,1280],
  [gardenLandings[0],1040,gardenLandings[0],1280,2344,1280],[gardenLandings[1],1040,gardenLandings[1],1256,2680,1312,2480,1280],
  [2016,1184,2344,1184],
  [1792,1352,1464,1352,1464,1216,1344,1216,1248,1240,928,1240,868,1300,868,1472,920,1472,1040,1472,1248,1472,1392,1520,1464,1480,1464,1352],
  [868,1352,656,1352,656,1216,576,1184,388,1220,360,1224,232,1224,184,1304,216,1416,304,1472,592,1472,656,1424,656,1352],
  [1248,1472,1248,1240],[1080,1472,1080,1452,1084,1452,1084,1472],
  [lagoonPier[2],lagoonFork,508,1044,664,1088,868,1088,1032,1088,1256,1068,1464,1144,1464,1216],
  [1464,1144,1632,1216,1840,1184],
  [2256,1044,2304,928,2288,824,2344,736,2456,736],
  [2016,1044,2256,1044,2344,1148,2344,1184,2344,1280],
  produceWalk,farmApproach,
];
// Bank tangents follow the 48-unit inlet at the trail bridge and the
// 21-unit outflow 30% along the first river curve. Only fills close the
// two openings. Strokes and reflections use the same shore coordinates.
const westBank='M1858 -367 C1871 -334 1876 -326 1852 -325 '+
  'C1826 -324 1809 -316 1808 -284 C1801 -208 1886 -258 1910 -254 '+
  'C1928 -251 1921 -234 1933.4 -219.6';
const eastBank='C1941 -243 1938 -266 1967 -255 '+
  'Q2024 -233 2080 -256 C2160 -306 2044 -374 1972 -332 '+
  'C1924 -304 1922 -325 1902 -385';
export const alpineBanks=westBank+' M1949.5 -233 '+eastBank;
export const alpineLake=westBank+' L1949.5 -233 '+eastBank+'Z';
// Match the upstream tangent and the downstream quadratic to keep both banks smooth.
const valleyBend=' C2006 -115 1980 -103 1980 -83 C1980 -62 1992 -53.2 2024 -48 Q2184 -22 2272 -76 C2324 -110 2404 -106 2400 -42 L2398 -12';
// Common cross-section from the lake to the last horizontal tangent.
// Each nested inlet contour continues the corresponding stroke at full width.
export const riverBands=[
  [34,'#485a45','#b98758'],[31,'#aaa47a','#ffe2a0'],
  [25,'#9ae6d3','#9ae6d3'],[21,'#388ea1','#3197af'],
] as const;
export function inletContour(width:number){
  const r=width/2;
  const y=-97.152;
  const west=`M2339 ${y+r} C2351 ${y+r} ${2359-r} -72 ${2361-r} -56 Q${2363-r} -42 ${2369-r} -16`;
  const east=`M2339 ${y-r} C${2368+r} ${y-r} ${2401+r} -89 ${2402+r} -46 Q${2403+r} -31 ${2406+r} -16`;
  return {west,east,area:west+` L${2406+r} -16 Q${2403+r} -31 ${2402+r} -46 C${2401+r} -89 ${2368+r} ${y-r} 2339 ${y-r} Z`};
}
// The full centreline reaches into the pool for flood fill and navigation.
// Split its painted edges at t=.3 and tuck the stroke under the lake fill.
export const alpineRiver='M1952 -286 C1872 -198 2072 -196 2028 -142'+valleyBend;
export const valleyOutflow='M1939 -229.2 L1941.452 -226.294 C1970.04 -192.12 2058.8 -179.8 2028 -142'+valleyBend;
// End both rails beyond the outer bank, including the oblique crossing.
export const valleyDecks=[
  [1832,-376,1928,-376],
  [1936,-192,2044,-192],
  [2112,-68,2112,-12],
] as const;
export const valleyApproach=[2092,136,2092,8,2112,-12,2112,-124];
export const alpineTrails=[
  ...valleyPaths,
  [...valleyApproach,2152,-196,2180,-288,2144,-368,2052,-384,1928,-376,1880,-376,1832,-376,1784,-352,1748,-252,1804,-192,1920,-192,2112,-192,2152,-196],
  [1804,-192,1776,-120,1852,-84,1920,-124,1920,-192],
];
