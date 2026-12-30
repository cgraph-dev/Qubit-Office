import { coveSeats, fishingPier, resortLot, shades, shoreLoops } from './resortLayout';

const [centre,base,width,height]=resortLot;
const west=centre-width/2, north=base-height;
const [axis,entry,,tip]=fishingPier;
export const fishingGate=948;

// Walk along the foot of the row. Only the last few steps enter a
// lounger bay. Coordinates double once at the actor boundary.
function aisle(x:number,y:number,dining:boolean,lane:number,feet:number){
  const reach=dining?12:8;
  const seats=[-reach,reach].map(dx=>[2*(x+dx),2*(y+(dining?0:8))] as const);
  const paths=seats.map(([u,v])=>[lane,feet,u/2,feet,u/2,v/2]);
  return {seats,dining,paths};
}

export const resortAisles=[
  ...shades.map(({x,y,index})=>{
    const lane=shoreLoops[index<12?0:1][0];
    return aisle(west+x,north+y,index>=24,west+lane,north+y+20);
  }),
  ...coveSeats.map(([x,y])=>{
    if(x<4304)return aisle(x,y,false,4240,y+20);
    if(y===840)return aisle(x,y,false,x,entry);
    if(x<4464)return aisle(x,y,false,axis,fishingGate);
    if(x===4512)return aisle(x,y,false,4464,y+20);
    return aisle(x,y,false,4644,y+20);
  }),
];
export const resortSeats=resortAisles.flatMap(a=>a.seats);
// Both the stone diagonal and the lounger mat meet at this lattice point.
// A second rasterization of the last diagonal used to create stray cells.
export const coveJunction=[4644,948] as const;
export const coveRunner=[4464,entry,4464,896,4480,912,4480,944,4496,960,
  coveJunction[0],960,...coveJunction];
export const coveBranch=[4464,892,4520,892];
export const resortPaths=[
  ...resortAisles.flatMap(a=>a.paths),
  coveRunner,coveBranch,
  ...[-4,4].map(d=>[axis,entry,axis+d,entry,axis+d,tip,axis,tip]),
];

// In actor coordinates. The resort's venue button covers the entire
// parcel and rises to layer 2 on hover. Seat buttons follow it in DOM
// order on that layer, below the selectable residents on layer 3.
export const resortTargets=new Map<readonly [number,number],{half:number;above:number;below:number;layer:number}>();
for(const {seats,dining} of resortAisles)for(const seat of seats){
  resortTargets.set(seat,dining
    ? {half:8,above:8,below:8,layer:2}
    : {half:10,above:23,below:14,layer:2});
}
