import { midway } from '../../art/town/rides';
import { lakeBays, lakeSpurs } from './alpineCrossings';
import { fairAccess, bluffSeats, fountainSeats } from './hillPlan';
import { orchardBays, orchardSpurs, valleyGravel, valleyPaths, valleySeats } from './valley';
import { terraceSeats, meadowSeats } from './summitPlan';
import { alpineTrails } from './reservePlan';
import { cottagePaths } from './residential';
// Birdwatching bays sit outside the loop, clear of the carousel canopy.
export const creekBays=[[24,-84,-68],[148,-88,-76]] as const;
export const creekSeats=creekBays.map(([x,y])=>[x*2,y*2] as const);
export const creekLandings=[...creekBays,[20,-28,-44]] as const;
const seatLoops=creekLandings.map(([x,y,lane])=>[x,lane,x,y,x+4,y,x+4,lane]);
export const creekWalks=[
  [32,-44,32,-68,8,-68,8,-44,32,-44],

  // Follow the bank around the carousel and wheel. The south promenade
  // serves boarding, so no through trip needs to cross a moving ride.
  [112,-44,136,-76,148,-76,164,-92,180,-120,196,-124,236,-124,...fairAccess.slice(2),312,-120,340,-96],
  ...seatLoops,
];
// Same four-unit lattice as the streets. Art is half the simulation scale.
// Reservation order is stable. Keep viewing bays off the boarding lanes.
export const fairBays=[[244,-36],[328,-96],[404,-40],[416,-112],[276,-12]] as const;
const fairSeats=fairBays.map(([x,y])=>[2*x,2*y] as const);
// Visitors meet on the through walk. The short south spur belongs to
// the bench and must stay free when another visitor follows a fair link.
const wheelJunction=[276,-24] as const;
export const fairGate:[number,number]=[2*wheelJunction[0],2*wheelJunction[1]];
export const ridgePaths = [
  ...cottagePaths,
  ...alpineTrails,
  ...lakeSpurs,
  [536,-152,560,-180,596,-192,656,-180,708,-156,740,-128],
  [812,-84,844,-68,844,-12,808,-12],
  ...creekWalks,
  // Return from the high lookout without doubling back along cottage lane.
  [832, -148, 788, -140, 752, -132, 740, -128, 704, -116, 684, -96],
  ...orchardSpurs,
  // Join the cottage lane directly to the fairground walk. The viewing
  // seats are short spurs, clear of through traffic and the moving rides.
  [464, -12, 492, -12],
  [484, -12, 484, -4],
  [...wheelJunction,...fairBays[4]],
  [
    20, -44, 112, -44, 164, -48, 192, -40,
  ],
  [340, -96, 368, -108, 392, -120, 432, -136, 464, -148, 500, -152,
    536, -152, 572, -152, 632, -152, 660, -124, 684, -96, 744, -84, 800, -84, 812, -84, 832, -104, 832, -148,
  ],
  [464, 0, 464, -48, 444, -72, 444, -104, 464, -148],
  // Park extension north of the avenue. Both ends meet the ridge walk
  // and the east spur returns to the existing marked crossing at x=464.
  [192, -40, 200, -24, ...wheelJunction, midway.west, midway.walk, midway.east, midway.walk, 404, -32, 420, -36, 464, -48],
  [392,-112,416,-112],
  [392,-120,392,midway.walk],
  [192,-40,208,-48,208,-60],
  [420,-36,420,-56],
  [...wheelJunction,280,-36],
  [364,midway.walk,364,-40],
  [404, -32, ...fairBays[2]],
  [244, -24, 244, -36],
  [340,-96,328,-96],
  [664, 0, 664, -12, 652, -12, 652, -80, 684, -96],
  // A cross-lane between the village crop beds joins both sides of the ridge.
  [444, -104, 468, -104, 468, -108, 524, -108, 524, -112, 536, -112],
  [536, -152, 536, -112, 536, -80, 652, -80],
];

const orchardReservations=orchardBays.map(([x,y])=>[x*2,y*2] as const);
export const ridgeBenches = [
  ...lakeBays.map(([x,y])=>[2*x,2*y] as const),
  ...fountainSeats.map(([x,y])=>[2*x,2*y] as const),
  [40, -56],
  ...orchardReservations.slice(0,3),
  ...fairSeats.slice(0,4),
  [968, -8],
  fairSeats[4],
  ...creekSeats,
  ...orchardReservations.slice(3),
  ...valleySeats.map(([x,y])=>[2*x,2*y] as const),
  ...meadowSeats.map(([x,y])=>[2*x,2*y] as const),
  ...terraceSeats.map(([x,y])=>[2*x,2*y] as const),
  ...bluffSeats.map(([x,y])=>[2*x,2*y] as const),
] as const;

// Paint one approach per routing loop. The short cross strokes widen the
// gravel beneath the bench in the same pass as the surrounding trail.
export const ridgeBays=[...lakeBays,...creekLandings,...orchardBays,...fairBays];
export const ridgeFootpaths=[
  ...ridgePaths.filter(path=>
    (!valleyPaths.includes(path)||valleyGravel.includes(path)) &&
    !cottagePaths.includes(path)
  ).map(path=>{
    if(!seatLoops.includes(path))return path;
    const [x,lane,,seat]=path;
    return [x,lane,x,seat];
  }),
  ...ridgeBays.map(([x,y])=>[x-5,y,x+5,y]),
];
