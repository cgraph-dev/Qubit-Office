// Track distances stay in metres. Only the site projection is compressed.
export const stadiumScale=.42;
export const stadiumCentre={x:3296,y:-348};
export const headlandNorth=2084; // Includes the higher western peaks.
export const stadiumGate=-92;
export const ringSouth=-48;
export const stadiumCrosswalks=[3144,3424];
export const stadiumRing='M3080 -648H3512Q3744 -648 3744 -416V-280Q3744 -48 3512 -48H3080Q2848 -48 2848 -280V-416Q2848 -648 3080 -648';
// The two side courts on each approach use the straight part of the
// ring. Walks start on the rear return and finish on the inner concourse.
export const sideApproaches=[
  {left:2712,count:5,street:2684,ring:2848,inner:2888},
  {left:3776,count:4,street:3880,ring:3744,inner:3704},
].map(a=>({...a,walk:a.left+(a.street<a.left?a.count*20+8:-8)}));
export const sideCrossings=sideApproaches.flatMap(({ring,walk,inner})=>
  [-1,1].map(side=>{
    const y=stadiumCentre.y+side*52;
    return {x:ring,y,vertical:true,link:[walk,y,inner,y]};
  }));
export const sideLanterns=sideCrossings.flatMap(({x,y,link})=>
  [-14,20].map(d=>[x+22*Math.sign(link[2]-x),y+d] as const));
export const sidePaths=sideCrossings.map(c=>c.link);
export const stadiumAccess='M2612 -348H2848 M3744 -348H3948';
export const northConcourse=[
  3080,-608,3512,-608,3584,-596,3652,-556,3692,-488,3704,-416,
  3704,-280,3692,-208,3652,-144,3584,-104,3512,stadiumGate,
  3080,stadiumGate,3008,-104,2940,-144,2900,-208,2888,-280,
  2888,-416,2900,-488,2940,-556,3008,-596,3080,-608,
];
export const gateWalk=[3280,stadiumGate,3280,-112,3312,-112,3312,stadiumGate];
// Waiting bays sit outside the ring. The through walk and both marked
// crossings stay open when spectators occupy all four places.
export const fanWalk=24;
export const fanSeats=stadiumCrosswalks.map((x,i)=>[x+(i?-56:56),fanWalk-20] as const);
export const fanPaths=benchPaths(fanSeats,fanWalk);
// Continue each zebra across the forecourt to the marina walk. Leave
// the central transit axis between the two inner gardens.
export const plazaLinks=stadiumCrosswalks.map(x=>[x,fanWalk,x,108]);
export const plazaGardens=stadiumCrosswalks.flatMap((x,i)=>{
  const left=i?3308:3016,right=i?3544:3260;
  return [[left,x-20],[x+20,right]];
});
export const plazaLights=plazaGardens.flatMap(([l,r])=>[l+4,r-4].map(x=>[x,61] as const));
// Recessed waiting areas between the express lane and pedestrian spine.
export const arrivalSeats=[3072,3208,3360,3496].map(x=>[x,-768] as const);
export const arrivalPaths=benchPaths(arrivalSeats,-748);
export const stadiumTrails=[
  northConcourse,...sidePaths,
  [2520,-468,2684,-468],
  [3144,-748,3144,-608], [3424,-748,3424,-608],
  [2684,-748,2684,-104,2764,-72,2872,24,2992,24],
  [3880,-748,3880,-104,3800,-72,3688,24,3568,24],
  [2872,24,3688,24],
  ...stadiumCrosswalks.map(x=>[x,24,x,stadiumGate]),
  gateWalk,...fanPaths,...arrivalPaths,
];

// Beach promenade and lake retain their own entrance and pier axis.
export const lakeGate = 352;
// Two courts share the west block. The third sits beyond the public
// north-south passage. Keep the entire fence inside its own grass verge.
export const tennisCentres=[4220,4316,4440];
export const tennisGround={half:42,north:88,south:280,aisle:304};
export const tennisGates=tennisCentres.map(x=>[x,tennisGround.aisle,x,tennisGround.south]);
export const tennisSeats=[4188,4268,4344,4464].map(x=>[x,320] as const);
export const tennisSeatPaths=benchPaths(tennisSeats,332);
export const sportsSeats=[...tennisSeats,...fanSeats];
// Tuck a lantern nearer the bench at the west passage and east gate.
export const sportsLanterns=[...sportsSeats,...arrivalSeats].flatMap(([x,y])=>[-1,1].map(d=>{
  const edge=x+14*d;
  const narrow=Math.abs(edge-4160)<18 || tennisCentres.some(u=>Math.abs(u-edge)<13);
  return [x+(narrow?10:14)*d,y] as const;
}));
export const tennisLights=tennisCentres.flatMap(x=>[-1,1].flatMap(d=>
  [126,242].map(y=>[x+d*(tennisGround.half-3),y] as const)));

export const lakeAxis = 5200;
export const lakeCrossings=[lakeAxis-208,lakeAxis+208];
// The two residential axes also place cottages and piers. Only the road
// crossings include the direct connection from the timber bridge to the sea.
export const lakeZebras=[lakeCrossings[0],lakeAxis,lakeCrossings[1]];
export const lakeFrontage=[4856,lakeGate,4856,292,lakeCrossings[1],292];
export const shoreSeats=[5464,5536].map(x=>[x,324] as const);
export const shoreSpurs=benchPaths(shoreSeats,lakeGate);
export const shoreLights=shoreSeats.flatMap(([x,y])=>[-14,14].map(dx=>[x+dx,y] as const));
export const lakeEnds=[4532,5868];
export const eastLimit=5984;
export const lakeReturns=[4752,5648].map(x=>[x,308,x,552]);
// Keep a full sidewalk between each row of homes and its public garden.
export const lakeGardens=lakeCrossings.map(gate=>{
  const side=Math.sign(gate-lakeAxis),turn=gate+side*196,aisle=672;
  // Keep lamps across the path from the cottage hedges. Use the same
  // anchors for the narrow outer planting bed and its entrance lantern.
  const verge=turn+side*22;
  const lights=[402,486,608,672].map(y=>[gate-side*21,y] as const);
  lights.push([verge,586]);
  return {gate,side,turn,aisle,verge,lights,
    seats:[64,132].map(d=>[gate+side*d,aisle-12] as const)};
});
export const lakeRim=[4508,192,4592,192,4592,300,4640,476,4736,652,4856,740,5544,740,5664,652,5760,476,5812,300,5812,192];
// The ends meet the middle of the sloping rim segments. Snap only the
// walking node to the four-unit grid. Both paths use the same stone bond.
export const lakeCourts=lakeReturns.map(([lane],i)=>{
  const side=Math.sign(lane-lakeAxis);
  const mid=lane+68*side;
  const [x,y,u,v]=lakeRim.slice(i?-6:4,i?-2:8);
  const aisle=(y+v)/2;
  const mouth=4*Math.round((x+u)/8);
  const seat=[mid,aisle-16] as const;
  return {lane,side,mid,aisle,mouth,seat,walk:[lane,aisle,mouth,aisle]};
});
// Turn the lake diagonals at the garden corners. Keep the four inner
// edges on the navigation grid so paving and routing describe one loop.
const returnY=244;
export const gateGarden={
  walk:[4592,192,4592,148,4656,148,4656,returnY],
  seats:[[4600,132],[4636,132]],
  lamps:[[4576,130],[4660,130],[4616,276],[4672,296]],
};
// The east road turns later than the tennis bend. Keep its terrace
// lower and use the stepped lake rim as the second entrance.
export const eastGarden={
  walk:[5744,returnY,5744,168,5812,168,5812,192],
  seats:[[5760,152],[5796,152]],
  lamps:[[5738,150],[5818,150],[5788,276],[5732,296]],
};
export const rimGardens=[gateGarden,eastGarden];
export const rimApproach=[
  gateGarden.walk[0],returnY,gateGarden.walk[4],returnY,
  4720,296,4752,308,4856,lakeGate,5544,lakeGate,5648,308,5680,296,
  eastGarden.walk[0],returnY,eastGarden.walk[4],returnY,
];
// Both residential walks continue onto timber. Keep the bench spurs
// separate from the through aisle and the water behind the end rail.
export const lakeDecks=lakeCrossings.map(gate=>{
  const dir=Math.sign(lakeAxis-gate),y=552;
  const at=(d:number)=>gate+dir*d;
  const seats=[64,100].map(d=>[at(d),y-16] as const);
  return {gate,dir,y,seats,start:14,end:120,lights:[48,84,120],
    paths:[[gate,y,at(112),y],...seats.map(([x,v])=>[x,y,x,v])]};
});
export const lakeDeckPaths=lakeDecks.flatMap(d=>d.paths);
export const lakeSpine=[lakeAxis,lakeGate,lakeAxis,740];
export const lakeWalks = [
  lakeSpine,...lakeDeckPaths,...shoreSpurs,
  ...rimGardens.flatMap(({walk,seats})=>[
    walk,...seats.map(([x,y])=>[x,y,x,walk[3]]),
  ]),
  ...lakeGardens.flatMap(({gate,turn,aisle,seats})=>[
    [turn,552,turn,aisle,gate,aisle],
    ...seats.map(([x,y])=>[x,y,x,aisle]),
  ]),
  ...lakeReturns,
  ...lakeCourts.flatMap(({walk,seat,aisle})=>[walk,[...seat,seat[0],aisle]]),
  rimApproach,
  ...lakeCrossings.map(x=>[x,lakeGate,x,740]),
  [4736,652,4752,552,4992,552],
  [5408,552,5648,552,5664,652],
];
export const lakeOutline = 'M5044 520 C5064 416 5116 376 5176 440 Q5200 468 5232 424 C5296 360 5344 432 5356 532 C5368 612 5316 688 5260 652 Q5208 616 5160 668 C5100 714 5020 636 5044 520Z';

// Follow the road bends around the cove. The seaward walk returns
// across the east zebra to meet the inner loop.
export const channelDeck={west:4216,east:4424,y:-172};
export const channelSpan=[channelDeck.west,channelDeck.y,channelDeck.east,channelDeck.y];

// Match the saddle's outgoing tangent and the first bend of the lake bank.
// Leave a planted shoulder outside the airport road and both bridge ramps.
export const airportStart='M2540 -1340 ';
export const airportBank=
  'C2685 -1515 2860 -1392 3060 -1440 C3185 -1470 3260 -1464 3392 -1464 '+
  'C3676 -1464 3904 -1460 3944 -1200 C3976 -992 3900 -846 4050 -774 '+
  'C4200 -702 4196 -640 4160 -548 C4124 -456 4152 -410 4164 -344 '+
  'C4176 -278 4224 -314 4252 -244 C4292 -144 4208 -152 4228 -84 '+
  'Q4240 -44 4280 -48 C4336 -53.6 4368 -6 4400 -80 '+
  'C4432 -154 4344 -196 4416 -268 C4464 -316 4524 -276 4564 -184 ';

// The sea walk and eastern cape share the same high-water contour.
// Opposing handles at each knot keep the shallow shelf tangent to land.
export const lakeShoreStart='M4564 -184 ';
export const lakeShore =
  'C4600 -101.2 4680 -136 4740 -76 C4810 -6 4820 110 4952 88 '+
  'C5060 70 5100 148 5180 124 C5280 94 5400 124 5484 68 '+
  'C5592 -4 5744 -116 5856 12 ';
export const seaWalk=[
  4472,-72,4568,-44,4660,-36,4720,32,4784,144,4892,184,
  4992,196,5104,212,5200,204,5304,216,5408,188,5460,176,
  5512,152,5624,36,5692,8,5756,8,5816,20,5868,60,5904,120,5912,160,5912,192,5812,192,
];
// Keep the lookout on the existing coastal loop, with an entrance
// from each crossing and seating spurs clear of the through path.
const here=(x:number)=>seaWalk[seaWalk.indexOf(x)+1];
const west=5104,east=5304,level=172;
// Include each half of a bench in the walking grid. A single spur to
// its centre made a valid side reservation end in the middle.
function benchPaths(seats:readonly (readonly [number,number])[],row:number){
  return seats.flatMap(([x,y])=>[-4,0,4].map(dx=>[x+dx,row,x+dx,y]));
}
const terraceSeats=[-52,52].map(d=>[lakeAxis+d,level-16] as const);
export const seaTerrace={
  west,east,level,
  centre:[lakeAxis,level,lakeAxis,here(lakeAxis)],
  walk:[west,here(west),west,level,east,level,east,here(east)],
  seats:terraceSeats,paths:benchPaths(terraceSeats,level),
  lights:[lakeAxis-86,lakeAxis,lakeAxis+86].map(x=>[x,level-16] as const),
};

// A level section of the promenade forms the front of the north lookout.
// Keep the two outside seat approaches on the straight part of the walk.
const ledgeWest=5692,ledgeEast=5756,aisle=here(ledgeWest);
const ledgeSeats=[ledgeWest+8,ledgeEast-8].map(x=>[x,aisle-16] as const);
export const capeLookout={
  left:ledgeWest-10,right:ledgeEast+10,back:aisle-28,aisle,
  seats:ledgeSeats,
  paths:benchPaths(ledgeSeats,aisle),
  lamps:[ledgeWest-6,(ledgeWest+ledgeEast)/2,ledgeEast+6].map(x=>[x,aisle-16]),
};
// Survey the seaward verge on the broad sections, switching to the
// landward verge where the coast narrows at the two headlands.
export const promenadeLights=[
  [4508,-84],[4592,-62],[4672,-54],[4740,20],[4798,123],
  [4876,157],[4952,170],[5040,182],[5360,178],[5452,156],
  [5520,113],[5572,60],[5628,8],
  [5816,1],[5836,74],[5922,112],[5931,164],
];
export const promenadeBeds=lakeCrossings.map(gate=>{
  const side=Math.sign(gate-lakeAxis);
  return {x:gate+side*70,y:230,side};
});
// Taper the shelter belt to the space between the inner curb and walk.
export const promenadeGroves=[
  [5508,178,5544,207],[5544,148,5574,177],[5574,118,5604,148],
  [5604,88,5634,118],[5634,66,5664,89],[5664,47,5694,72],
  [5694,36,5756,59],[5756,42,5792,61],
] as const;
export function reservedPromenade(x:number,y:number,w:number,h:number){
  if(shoreSeats.some(([u,v])=>Math.abs(x-u)<w+34 && y>v-24 && y-h<lakeGate))return true;
  const {left,right,back,aisle}=capeLookout;
  if(x+w>left-4 && x-w<right+4 && y>back-8 && y-h<aisle+16)return true;
  if(promenadeGroves.some(([l,t,r,b])=>x+w>l && x-w<r && y>t && y-h<b))return true;
  if(promenadeBeds.some(p=>Math.abs(p.x-x)<w+46 && y>p.y-17 && y-h<p.y+9))return true;
  return promenadeLights.some(([u,v])=>Math.abs(u-x)<w+5 && y>v-13 && y-h<v+4);
}

// Round the long promenade bends inside the pavement. Keep the terrace,
// zebras and the short final return pinned to their navigation nodes.
export const seaPaving=seaWalk.reduce((path,x,i)=>{
  if(i%2)return path;
  const y=seaWalk[i+1];
  if(i===0)return 'M'+x+' '+y;
  if(i>=seaWalk.length-6 || lakeZebras.includes(x) || x===west || x===east || x===ledgeWest || x===ledgeEast)return path+' L'+x+' '+y;
  const trim=(j:number)=>{
    const dx=seaWalk[j]-x,dy=seaWalk[j+1]-y;
    const k=Math.min(.38,24/Math.hypot(dx,dy));
    return (x+dx*k).toFixed(3)+' '+(y+dy*k).toFixed(3);
  };
  return path+' L'+trim(i-2)+' Q'+x+' '+y+' '+trim(i+2);
},'');

export const lakeHomes=lakeCrossings.flatMap((gate,index)=>[52,120,188].map((offset,i)=>({
  x:gate+(index?offset:-offset),y:524,lane:552,district:i%2?'homes' as const:'suburb' as const,
})));
