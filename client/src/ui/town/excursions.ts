import {campApproach,campAisle,gateOffset} from './forestCamp';
import { shippingOffice } from './quayPlan';
import { annexPitch } from './expansion';
import { benchProp } from './yardBreak';
import { setback } from '../../art/town/forecourt';
import { zooDeckRise, boardwalkX, bridgeY, overlooks } from './zooPath';
import { camp, guardLane, yardPoint, eastThreshold } from './eastLots';
import type { Dir, Pose, HeldItem } from '../../art';

// Local waypoints in doubled map coordinates, relative to each entrance.
// Both directions use the same path so returning visitors meet the street grid.
const picnic = (x:number) => yardPoint('trailers',x,camp.patio);
const campWalk = (x:number) => yardPoint('trailers',x,camp.walk);
const paradeWalk = (x:number) => yardPoint('base',x,guardLane.crossing);
const trails: Record<string, [number, number][]> = {
  square: [
    [0, 0],
    [0, -25],
    [0, -52],
  ],
  zoo: [
    [0, 0],
    [0, -2*zooDeckRise],
    [106, -2*zooDeckRise],
  ],
  forest: campApproach.map(gateOffset),
  airport: [
    [0, 0],
    [0, -12],
    [24, -12],
  ],
  // Private paths use the same local coordinates as each painted courtyard.
  trailers: [
    [0, 0],
    picnic(74),
    picnic(91),
  ],
  base: [
    [0, 0],
    paradeWalk(74),
    paradeWalk(49),
  ],
  vice: [
    [0, 0],
    [0, -18],
    [44, -18],
  ],
  island: [
    [0, 0],
    [0, -51],
    [68, -51],
    [68, -88],
  ],
  cemetery: [
    [0, 0],
    [0, -62],
    [-40, -62],
  ],
  dungeon: [
    [0, 0],
    [0, -64],
    [-52, -64],
  ],
  port: [
    [0, 0],
    [0, -14],
    [24, -14],
  ],
};

type Routine = [Pose, HeldItem, Pose];
const routines: Record<string, Routine> = {
  tower: ['read', 'papers', 'raise_hand'],
  market: ['use', 'box', 'talk'],
  hall: ['read', 'papers', 'talk'],
  hotel: ['raise_hand', 'box', 'use'],
  police: ['talk', 'papers', 'read'],
  hospital: ['drink', 'water', 'stand'],
  theatre: ['raise_hand', 'papers', 'cheer'],
  station: ['read', 'papers', 'raise_hand'],
  cafe: ['drink', 'coffee', 'talk'],
  school: ['read', 'book', 'talk'],
  cinema: ['talk', 'popcorn', 'cheer'],
  vice: ['read', 'papers', 'talk'],
  island: ['drink', 'water', 'stretch'],
  base: ['read', 'papers', 'raise_hand'],
  trailers: ['drink', 'coffee', 'talk'],
  borough: ['talk', 'water', 'cheer'],
  redstreet: ['read', 'papers', 'stand'],
  cabaret: ['raise_hand', 'none', 'talk'],
  arcade: ['use', 'none', 'cheer'],
  alley: ['drink', 'water', 'talk'],
  exchange: ['read', 'laptop', 'raise_hand'],
  brokerage: ['read', 'papers', 'use'],
  bank: ['use', 'none', 'read'],
  tech: ['use', 'laptop', 'talk'],
  studio: ['raise_hand', 'none', 'talk'],
  restaurant: ['drink', 'coffee', 'talk'],
  suburb: ['use', 'box', 'raise_hand'],
  homes: ['read', 'book', 'stand'],
  castle: ['raise_hand', 'book', 'read'],
  cemetery: ['stand', 'book', 'read'],
  dungeon: ['read', 'book', 'raise_hand'],
  cave: ['stretch', 'none', 'raise_hand'],
  depot: ['use', 'box', 'stand'],
  prison: ['read', 'papers', 'stand'],
  fire: ['stretch', 'water', 'drink'],
  port: ['use', 'box', 'raise_hand'],
};
// Public errands stay on connected pavement. The offset is also used to
// place the actual street furniture so the actor and prop stay together.
const privatePaths = new Set(Object.keys(trails));
export function frontageStop(site: string) {
  if (!routines[site] || privatePaths.has(site)) return 0;
  // Keep the 22-unit bench outside the 26-unit steps, on the walking grid.
  if (site === 'suburb' || site === 'homes' || site === 'depot') return 40;
  if (site === 'fire') return -40;
  return [
    'cafe',
    'station',
    'tower',
    'theatre',
    'tech',
    'exchange',
    'alley',
    'school',
    'police',
    'hall',
    'castle',
  ].includes(site)
    ? -32
    : 32;
}
for (const site of Object.keys(routines)) {
  const dx = frontageStop(site);
  if (dx)
    trails[site] = [
      [0, 0],
      ...(setback(site) ? [[0, -setback(site)] as [number, number]] : []),
      [dx, -setback(site)],
    ];
}
export function hasExcursion(site: string) {
  return !!trails[site];
}
export function excursion(site: string, elapsed: number, remaining: number) {
  const path = walks.get(site);
  if (!path) return;
  // Share the 2.8 second approach across segments by distance, so adding
  // a bend around a planter never accelerates the long part of a path.
  const span = Math.min(elapsed,remaining);
  const fraction = span < 1e-9 ? 0 : Math.min(1,span/2.8);
  const at = fraction * path.length;
  const { x, y, dx, dy, end, distance } = path.segments.find(seg => seg.end >= at)!;
  const progress = 1 - (end - at) / distance;
  const back = remaining < elapsed;
  const moving = fraction < 1;
  let dir: Dir =
    Math.abs(dx) > Math.abs(dy) ? (dx > 0 !== back ? 'right' : 'left') : dy > 0 !== back ? 'down' : 'up';
  let pose: Pose = 'walk',
    held: HeldItem = 'none';
  if (!moving) {
    dir = site === 'forest' ? 'right' : 'up';
    const beat = Math.floor(elapsed * 1.25) % 4;
    const task = routines[site];
    if (task) {
      pose = beat < 3 ? task[0] : task[2];
      held = task[1];
      dir =
        site === 'island' || site === 'trailers'
          ? 'right'
          : site === 'base' || site === 'cemetery'
            ? 'left'
            : pose === 'use'
              ? 'up'
              : 'down';
    } else if (site === 'zoo') {
      pose = 'use';
    } else if (site === 'square') {
      pose = beat < 2 ? 'raise_hand' : 'stand';
    } else if (site === 'forest') {
      pose = beat < 2 ? 'drink' : 'stand';
      held = 'coffee';
    } else if (site === 'airport') {
      pose = beat < 3 ? 'read' : 'raise_hand';
      held = 'papers';
    } else pose = beat < 2 ? 'raise_hand' : 'cheer';
  }
  return { x: x + dx * progress, y: y + dy * progress, pose, held, dir };
}

// On large lots the street gate is not the building door. Walk the private
// drive in both directions. The Office roster only owns the time between them.
type Point = [number, number];
const approaches: Record<string, Point[]> = {
  island: [[0, 0], eastThreshold('island')],
  airport: [[0, 0], eastThreshold('airport')],
  borough: [[0, 0], eastThreshold('borough')],
  redstreet: [[0, 0], eastThreshold('redstreet')],
  trailers: [
    [0, 0],
    campWalk(camp.doors[1]),
    eastThreshold('trailers'),
  ],
  base: [[0, 0], eastThreshold('base')],
  vice: [[0, 0], eastThreshold('vice')],
  cemetery: [
    [0, 0],
    [0, -77],
  ],
  dungeon: [
    [0, 0],
    [0, -132],
  ],
  port: [
    [0, 0],
    [0, 2 * (shippingOffice.step - shippingOffice.gate)],
  ],
};
// From the activity, turn toward the door without retracing the entire
// walk to the kerb. On departure take the direct route back to the gate.
const turns: Record<string, Point[]> = {
  island: [
    [68, -51],
    [0, -51],
  ],
  airport: [[0, -12]],
  borough: [[0, 0]],
  redstreet: [[0, 0]],
  trailers: [
    picnic(74),
    campWalk(camp.doors[1]),
  ],
  base: [paradeWalk(74)],
  vice: [[0, -18]],
  cemetery: [[0, -62]],
  dungeon: [[0, -64]],
  port: [[0, -14]],
};
for (const site of Object.keys(trails)) {
  const d = setback(site);
  if (!d) continue;
  approaches[site] = [[0, 0], [0, -2*d]];
  turns[site] = [[0, -d]];
}
function drivePath(path: Point[]) {
  let length = 0;
  const segments = path.slice(1).map(([x, y], i) => {
    const [u, v] = path[i];
    const distance = Math.hypot(x - u, y - v);
    length += distance;
    const dir: Dir = x > u ? 'right' : x < u ? 'left' : y > v ? 'down' : 'up';
    return { x: u, y: v, dx: x - u, dy: y - v, dir, distance, end: length };
  });
  return { segments, length };
}
const walks = new Map(Object.entries(trails).map(([site, path]) => [site, drivePath(path)]));
const drives = new Map(Object.entries(approaches).map(([site, path]) => [site, drivePath(path)]));
const entrances = new Map(
  Object.entries(approaches).map(([site, path]) => [
    site,
    drivePath([trails[site].at(-1)!, ...turns[site], path.at(-1)!]),
  ]),
);
const walkingSpeed = 43;
export function outdoorDuration(site: string) {
  const turn = entrances.get(site);
  return turn ? 6.2 + turn.length / walkingSpeed : 9;
}
export function localVisit(site: string, elapsed: number) {
  const turn = entrances.get(site);
  if (!turn) return excursion(site, elapsed, 9 - elapsed);
  if (elapsed < 6.2) return excursion(site, elapsed, 3);
  return position(turn, elapsed - 6.2, false);
}
export function approachTime(site: string) {
  return (drives.get(site)?.length ?? 0) / walkingSpeed;
}
export function approach(site: string, elapsed: number, reverse = false) {
  const drive = drives.get(site);
  if (!drive) return;
  return position(drive, elapsed, reverse);
}
function position(drive: ReturnType<typeof drivePath>, elapsed: number, reverse: boolean) {
  const distance = elapsed * walkingSpeed;
  const at = Math.min(drive.length, Math.max(0, reverse ? drive.length - distance : distance));
  const seg = drive.segments.find((s) => s.end >= at)!;
  const f = 1 - (seg.end - at) / seg.distance;
  const dir: Dir = reverse
    ? seg.dir === 'right'
      ? 'left'
      : seg.dir === 'left'
        ? 'right'
        : seg.dir === 'down'
          ? 'up'
          : 'down'
    : seg.dir;
  return { x: seg.x + seg.dx * f, y: seg.y + seg.dy * f, pose: 'walk' as const, held: 'none' as const, dir };
}

// A second stop after the errand, before the door. The detour always starts
// and ends on the same path, so the room and return routes remain reversible.
type Pause = { via: Point[]; pose: Pose; held: HeldItem; seconds: number };
const yards: Record<string, Pause> = {
  dungeon: { via: [[52, -64]], pose: 'raise_hand', held: 'none', seconds: 5 },
  cemetery: { via: [[40, -62]], pose: 'raise_hand', held: 'none', seconds: 5 },
  island: {
    via: [
      [68, -51],
      [-63, -51],
      [-63, -82],
    ],
    pose: 'drink',
    held: 'water',
    seconds: 4,
  },
  base: {
    via: [
      paradeWalk(74),
      paradeWalk(84),
    ],
    pose: 'stretch',
    held: 'none',
    seconds: 3,
  },
  trailers: {
    via: [
      picnic(74),
      picnic(58),
    ],
    pose: 'raise_hand',
    held: 'coffee',
    seconds: 3,
  },
  vice: { via: [[-40, -18]], pose: 'talk', held: 'none', seconds: 3 },
  airport: { via: [[-44, -12]], pose: 'read', held: 'papers', seconds: 4 },
  port: { via: [[-43, -14]], pose: 'use', held: 'box', seconds: 3 },
  square: {
    via: [
      [0, -22],
      [46, -22],
    ],
    pose: 'talk',
    held: 'coffee',
    seconds: 4,
  },
  zoo: { via: [[-124, -2*zooDeckRise]], pose: 'raise_hand', held: 'none', seconds: 4 },
  forest: {
    via: campAisle.map(gateOffset),
    pose: 'sit',
    held: 'popcorn',
    seconds: 5,
  },
};
const promenades = new Map(
  Object.keys(trails).map((site) => {
    const task: Pause = yards[site] ?? {
      via: [[-frontageStop(site), -setback(site)]],
      pose: 'sit',
      held: benchProp(site) ?? routines[site][1],
      seconds: 3.4,
    };
    const drive = drivePath([trails[site].at(-1)!, ...task.via]);
    const walk = drive.length / walkingSpeed;
    return [site, { ...task, drive, walk, duration: walk * 2 + task.seconds }];
  }),
);
const openAir = new Set(['square', 'forest', 'zoo', 'cemetery']);
export function staysOutside(site: string) {
  return openAir.has(site);
}
// Pause at the west shrine, then return to the candle aisle.
const shrinePath = drivePath([[0, 0], [0, 80], [-44, 80], [-44, 35]]);
const flowerPath = drivePath([[0, 0], [0, 80], [44, 80], [44, 60]]);
const flowerWalk = flowerPath.length / walkingSpeed;
const flowerVisit = 2 * flowerWalk + 4;
const shrineWalk = shrinePath.length / walkingSpeed;
const shrineVisit = 2 * shrineWalk + 3;
const candlePath = drivePath([[0, 0], [0, 80], [0, 152]]);
const candleWalk = candlePath.length / walkingSpeed;
const candlePause = 4;
const candleVisit = shrineVisit + flowerVisit + candleWalk * 2 + candlePause;
function courtyardTime(site: string) {
  return (openAir.has(site) ? 9 : outdoorDuration(site)) + (promenades.get(site)?.duration ?? 0);
}
// Continue from the main zoo's feeding rail, across the pedestrian bridge.
// The paths are also edges in the redirect graph, including each short spur.
function westPoint(x: number, y: number): Point {
  return [(x - 184) * 2, (y - bridgeY)*2*annexPitch - 2*zooDeckRise];
}
const crossing = drivePath([[-124, -2*zooDeckRise], westPoint(boardwalkX, bridgeY)]);
const westSpine = drivePath([westPoint(boardwalkX, bridgeY), westPoint(boardwalkX, overlooks[3][1])]);
// The penguin shelf is north of the bridge. Return to the junction
// before continuing down the south spine, using the same timed walk.
const spineDistance=(y:number)=>Math.max(0,y-bridgeY)*2*annexPitch;
const stops = overlooks.map(([x, y]) => drivePath([
  ...(y<bridgeY?[westPoint(boardwalkX,bridgeY)]:[]),westPoint(boardwalkX,y),westPoint(x,y)
]));
const feeding = 4;
const westStart = 6.2 + promenades.get('zoo')!.walk + yards.zoo.seconds;
const westDuration = (crossing.length + westSpine.length + stops.reduce((n, d) => n + d.length, 0)) * 2 /
  walkingSpeed + feeding * stops.length;
// During a walk the room receives the visit age. A feeding stop uses
// seconds since arrival so the feeding rail and map agree on contact.
const feedTimes = stops.map((path, i) => {
  const prior = stops.slice(0, i).reduce((sum, p) => sum + 2 * p.length / walkingSpeed + feeding, 0);
  const approach = crossing.length + spineDistance(overlooks[i][1]) + path.length;
  return westStart + prior + approach / walkingSpeed;
});

export function passageAt(age: number) {
  let start = westStart;
  if (age < start || age >= start + westDuration) return;
  for (const [i, end] of [...feedTimes, westStart + westDuration].entries()) {
    if (age < end) return { index: i, progress: (age - start) / (end - start) };
    start = end + feeding;
    if (age < start) return;
  }
}

export function zooTour(age: number) {
  let t = age - westStart;
  if (t < 0 || t >= westDuration) return;
  const cross = crossing.length / walkingSpeed;
  if (t < cross) return { elapsed: age, feet: position(crossing,t,false) };
  t -= cross;
  for (const [index, path] of stops.entries()) {
    const start = spineDistance(overlooks[index][1]) / walkingSpeed;
    if (t < start) return { elapsed: age, feet: position(westSpine,t,false) };
    const walk = path.length / walkingSpeed;
    if (t < start + walk) return { elapsed: age, feet: position(path,t-start,false) };
    if (t < start + walk + feeding) {
      return { index, elapsed: t-start-walk, feet: { ...position(path,walk,false), pose:'raise_hand' as const, dir:'up' as const } };
    }
    if (t < start + walk * 2 + feeding) return { elapsed: age, feet: position(path,t-start-walk-feeding,true) };
    t -= walk * 2 + feeding;
  }
  t -= westSpine.length / walkingSpeed;
  if (t < westSpine.length / walkingSpeed) return { elapsed: age, feet: position(westSpine,t,true) };
  return { elapsed: age, feet: position(crossing,t-westSpine.length/walkingSpeed,true) };
}
export function visitLength(site: string) {
  return courtyardTime(site) + (site === 'cemetery' ? candleVisit : site === 'zoo' ? westDuration : 0);
}
export function seatDetour(site:string,elapsed:number){
  const path=promenades.get(site);
  return path?.pose==='sit' && elapsed>=6.2 && elapsed<6.2+path.duration;
}
export function gardenVisit(site: string, elapsed: number, skipBench=false) {
  if (site === 'zoo' && elapsed >= westStart) {
    const tour = zooTour(elapsed);
    if (tour) return tour.feet;
    elapsed -= westDuration;
  }
  if (site === 'cemetery' && elapsed >= courtyardTime(site)) {
    const age = elapsed - courtyardTime(site);
    if (age < shrineWalk) return position(shrinePath, age, false);
    if (age < shrineWalk + 3)
      return { x: -44, y: 35, dir: 'up' as const, pose: 'read' as const, held: 'book' as const };
    if (age < shrineVisit) return position(shrinePath, age - shrineWalk - 3, true);
    const flowers = age - shrineVisit;
    if (flowers < flowerWalk) return position(flowerPath, flowers, false);
    if (flowers < flowerWalk + 4)
      return {x:44, y:60, dir:'up' as const, pose:'raise_hand' as const, held:'none' as const};
    if (flowers < flowerVisit) return position(flowerPath, flowers - flowerWalk - 4, true);
    const t = flowers - flowerVisit;
    if (t < candleWalk) return position(candlePath, t, false);
    if (t > candleWalk + candlePause) return position(candlePath, t - candleWalk - candlePause, true);
    return { x: 0, y: 152, dir: 'down' as const, pose: 'raise_hand' as const, held: 'none' as const };
  }
  const path = promenades.get(site);
  const local = (time: number) =>
    openAir.has(site) ? excursion(site, time, 9 - time) : localVisit(site, time);
  if (!path || elapsed < 6.2) return local(elapsed);
  const t = elapsed - 6.2;
  if (t >= path.duration) return local(elapsed - path.duration);
  // Remain at the errand stop for this entire detour if the seat was
  // taken on arrival. Rejoining halfway would teleport onto the bench.
  if(skipBench && path.pose==='sit')return excursion(site,elapsed,3);
  if (t < path.walk) return position(path.drive, t, false);
  if (t > path.walk + path.seconds) return position(path.drive, t - path.walk - path.seconds, true);
  const [x, y] = path.via.at(-1)!;
  const dir: Dir =
    ['cemetery', 'dungeon', 'zoo'].includes(site) ? 'up' : site === 'island' || site === 'trailers' ? 'left' : 'down';
  const pauseAge = t - path.walk;
  const seated = path.pose === 'sit';
  let pose = path.pose;
  if (seated && pauseAge > 0.4 && pauseAge < path.seconds - 0.4) {
    if (path.held === 'water' || path.held === 'coffee') pose = 'drink';
    else if (path.held === 'popcorn') pose = 'wait';
    else if (path.held === 'laptop') pose = 'type';
    else pose = 'read';
  }
  return { x, y, dir, pose, held: path.held, seated, pauseAge };
}

// A yard's public route starts at (0,0), but a visitor may be partway
// along any of its walks. Only join points on the same painted segment.
// Build this tiny graph on a redirect, never in the animation loop.
export function returnToGate(site: string, elapsed: number, skipBench=false) {
  const here = gardenVisit(site, elapsed, skipBench);
  if (!here || Math.hypot(here.x, here.y) < 1e-6) return;
  const segments = [walks.get(site), promenades.get(site)?.drive, entrances.get(site), drives.get(site),
    ...(site === 'cemetery' ? [candlePath, shrinePath, flowerPath] : []), ...(site === 'zoo' ? [crossing, westSpine, ...stops] : [])]
    .flatMap((path) => path?.segments ?? []);
  const points: Point[] = [[here.x, here.y], [0, 0]];
  for (const {x,y,dx,dy} of segments) {
    for (const [u,v] of [[x,y],[x+dx,y+dy]]) {
      if (!points.some(([a,b]) => Math.hypot(a-u,b-v) < 1e-6)) points.push([u,v]);
    }
  }
  const lines = segments.map(({x,y,dx,dy,distance}) =>
    points.map(([u,v]) => Math.hypot(u-x,v-y) + Math.hypot(u-x-dx,v-y-dy) <= distance + 1e-6)
  );
  const remaining = new Set(points.keys());
  const cost = points.map(() => Infinity);
  const previous = points.map(() => -1);
  cost[0] = 0;
  while (remaining.size) {
    let i = -1;
    for (const next of remaining) if (i < 0 || cost[next] < cost[i]) i = next;
    if (i === 1 || !Number.isFinite(cost[i])) break;
    remaining.delete(i);
    const [x,y] = points[i];
    for (const next of remaining) {
      if (!lines.some(line => line[i] && line[next])) continue;
      const [u,v] = points[next];
      const via = cost[i] + Math.hypot(u-x,v-y);
      if (via < cost[next]) {
        cost[next] = via;
        previous[next] = i;
      }
    }
  }
  if (!Number.isFinite(cost[1])) return;
  const route: Point[] = [];
  for (let i=1; i!==-1; i=previous[i]) route.push(points[i]);
  const drive = drivePath(route.reverse());
  return {
    resumeAge: elapsed,
    duration: drive.length / walkingSpeed,
    at: (seconds: number, returning = false) => position(drive, seconds, returning),
  };
}
