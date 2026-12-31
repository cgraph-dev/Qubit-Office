import {track} from './streetTrack';

// Plan units. Ferry-sized traffic stays offshore. Small craft pass below
// the four spans in a common fairway south of the berths and tea garden.
export const marinaSpans = [
  { left:2468, right:2552, walks:[2480,2540] },
  { left:2790, right:2826, walks:[2816] },
  { left:3272, right:3296, walks:[3284] },
  { left:3702, right:3738, walks:[3728] },
] as const;
export const docks = [
  { club:2620, piers:[2620,2732], end:232 },
  { club:2912, piers:[2884,2980,3116,3212], end:248 },
  { club:3800, piers:[3808,3932], end:240 },
] as const;
export const pierCenters = docks.flatMap(({piers}) => [...piers]);
// Side aisles wrap the buildings and meet on the seaward apron.
// Deck edges stay inside the gap between each pair of tied hulls.
export const clubDecks = [
  {kind:'rental', x:2676, face:212, half:14, aisle:20},
  {kind:'sailing', x:3048, face:232, half:25, aisle:32},
  {kind:'rescue', x:3872, face:216, half:17, aisle:24},
] as const;
export const quaySeats = [[2696,308],[3020,308],[3372,308],[3844,308]] as const;
// Leave a clear bay around each full-width timber seating deck.
export const quayFurniture = [[2570,2770],[2840,3240],[3328,3670],[3760,3970]]
  .flatMap(([left,right])=>Array.from({length:Math.ceil((right-left)/38)},(_,index)=>
    ({x:left+index*38,index,left,right})))
  .filter(({x})=>!quaySeats.some(([u])=>Math.abs(u-x)<50));

export const quayEntries=clubDecks.filter(g=>g.kind!=='sailing').map(g=>({...g,y:g.face+4}));
export const quayWalks = [
  ...quayEntries.map(({x,y,face})=>[x,y,x,face+12]),
  ...clubDecks.map(({x,face,aisle})=>
    [x-aisle,164,x-aisle,face+12,x+aisle,face+12,x+aisle,164]),
  ...quaySeats.flatMap(([x,y])=>[
    [x-24,328,x-24,y+12,x+24,y+12,x+24,328],
    [x,y,x,y+12],
  ]),
];
export const dockWalks = docks.flatMap(({piers,end}) => piers.map(x =>
  [x-4,164,x-4,end,x+4,end,x+4,164]));
export const fairway = [260,288] as const;
export const launchMarks=[
  ...marinaSpans.flatMap(({right})=>fairway.map((y,i)=>({x:right+7,y,red:i===1}))),
  ...[352,464].flatMap(y=>[{x:2382,y,red:true},{x:2442,y,red:false}]),
];
export const islandSeat = [3476,232] as const;

// Continue the western coastline into the inlet and back out again.
// The sea, map silhouette and paving clip all use this same contour.
export const inlet =
  'V298 Q2456 294 2476 294 H2560 C2620 294 2644 306 2704 306 ' +
  'H3060 Q3150 306 3240 300 T3440 302 Q3520 308 3630 303 ' +
  'T3900 300 Q3992 300 3992 238 Q3992 184 3920 184 H3800 ' +
  'C3732 184 3692 193 3632 193 Q3500 183 3380 194 ' +
  'Q3300 184 3170 184 H2910 C2820 184 2820 204 2730 192 ' +
  'Q2560 166 2560 232 H2476 Q2456 232 2456 226 ';

// The launch leaves the four bridges, circles the strait above the public
// footbridge and re-enters on its own lane. Tangent handles prevent a snap
// at the mouth. The first and last samples meet along the eastbound lane.
export const marinaMouth=2440;
const course=track(`M${marinaMouth} 266 H3928 C3939 266 3939 282 3928 282
  H2440 C2416 282 2396 302 2396 326 V496
  C2396 517 2428 517 2428 496 V278 Q2428 266 2440 266 Z`);
// Ease off the throttle before each tight turn. The club departure slots
// use the same integrated timetable, including the trip down the strait.
const passage=[0];
for(const [i,p] of course.entries()){
  const approach=Math.min(3928-p.x,496-p.y,Math.hypot(p.x-2440,p.y-266));
  const f=Math.max(0,Math.min(1,approach/32));
  const speed=16+24*f*f*(3-2*f);
  const next=course[(i+1)%course.length];
  passage.push(passage[i]+Math.hypot(next.x-p.x,next.y-p.y)/speed);
}
export const launchPeriod=passage[course.length];
export function marinaLaunch(t:number){
  const time=(t%launchPeriod+launchPeriod)%launchPeriod;
  let i=0,end=course.length;
  while(end-i>1){
    const mid=(i+end)>>1;
    if(passage[mid]<=time)i=mid;else end=mid;
  }
  const f=(time-passage[i])/(passage[i+1]-passage[i]);
  const sample=(offset:number)=>{
    const a=course[(i+offset+course.length)%course.length];
    const b=course[(i+offset+1+course.length)%course.length];
    return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
  };
  const p=sample(0),a=sample(-3),b=sample(3);
  return {...p,heading:Math.atan2((b.y-a.y)/.55,b.x-a.x)};
}

// A named point along a sailing is also useful to the atlas and bridge probes.
export function launchTime(x:number,y:number){
  let nearest=0,best=Infinity;
  for(const [i,p] of course.entries()){
    const d=(p.x-x)**2+(p.y-y)**2;
    if(d<best){nearest=i;best=d;}
  }
  return passage[nearest];
}
