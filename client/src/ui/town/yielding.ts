import { deckDepth, onBridgeApproach } from './bridgeTraffic';
import { hillAvenue, hillCrossings } from './hillPlan';
import { stationCrossing, stationWarning } from './railSchedule';
import { resortCrossings } from './expansion';
import { reroute, type StreetPoint } from './diversions';
import { crossings, verticalCrossings } from './geography';

type Point = { x: number; y: number };
type Pedestrian = Point & { route: number[] };
// Move at most one cell per substep so each crossing and gate is checked.
// Footfall phase belongs to distance travelled, including short steps at a turn.
const strides = new WeakMap<Pedestrian, number>();
export const travelDistance = (p:Pedestrian) => strides.get(p) ?? 0;
export const strideFrame = (p:Pedestrian) => Math.floor(travelDistance(p) / 2.2);

// Charge elapsed time to each edge separately. A slow frame can leave a
// protected lane, walk across a junction and reach another lane.
export function advanceBikeTrip(p:Pedestrian,dt:number,
  lane:(x:number,y:number,u:number,v:number)=>number|undefined,hold?:(p:Pedestrian)=>boolean){
  let remaining=Math.min(.25,Math.max(0,dt));
  let facing:ReturnType<typeof walkStep>='down';
  while(p.route.length){
    const [u,v]=p.route;
    const distance=Math.hypot(u-p.x,v-p.y);
    const speed=lane(p.x,p.y,u,v)===undefined?96:96*1.6;
    const step=Math.min(distance,speed*remaining);
    const before=p.route.length;
    facing=walkStep(p,step,hold);
    if(p.route.length===before)break;
    remaining-=step/speed;
    if(remaining<=1e-8||!p.route.length||hold?.(p)||entersCrossing(p))break;
  }
  return facing;
}
export function advanceWalker(p: Pedestrian, dt: number, controlled = false, hold?: (p: Pedestrian) => boolean) {
  // Match the city clock's 250 ms ceiling. A slow display can span several
  // cells, but traffic granted permission only for the original next cell.
  const budget = Math.min(0.25, Math.max(0, dt)) * (controlled ? 96 : 39);
  const slices = Math.max(1, Math.ceil(budget / 8));
  const step = budget / slices;
  const originalLength = p.route.length;
  let facing: ReturnType<typeof walkStep> = walkStep(p, step, hold);
  for (let i = 1; i < slices && p.route.length; i++) {
    if (hold?.(p) || (p.route.length !== originalLength && entersCrossing(p))) break;
    facing = walkStep(p, step, hold);
  }
  return facing;
}

function entersCrossing(p: Pedestrian) {
  const [x, y] = p.route;
  return byCell.get(bucket(x, y))?.some(i =>
    occupies(zebras[i], x, y) && !occupies(zebras[i], p.x, p.y));
}

function walkStep(p: Pedestrian, step: number, hold?: (p: Pedestrian) => boolean) {
  const dx = p.route[0] - p.x,
    dy = p.route[1] - p.y;
  const facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy < 0 ? 'up' : 'down';
  if (!step) return facing;
  const distance = Math.hypot(dx, dy);
  const straight = p.route.length >= 4 && (dx === 0
    ? p.route[2] === p.x && (p.route[3] - p.route[1]) * dy > 0
    : dy === 0 && p.route[3] === p.y && (p.route[2] - p.route[0]) * dx > 0);
  // Ease into a turn. On straight runs, spend the remaining fraction
  // immediately instead of accelerating on the following frame.
  let moved = !straight && distance > step && distance < 1.75 * step ? distance / 2 : Math.min(step, distance);
  if (distance <= step + 1e-8) {
    p.x = p.route.shift()!;
    p.y = p.route.shift()!;
    if (straight && distance + 1e-8 < step && !hold?.(p)) {
      const [x, y] = p.route;
      const entering = entersCrossing(p);
      // Leave new crossing requests for the traffic pass. Never consume a
      // second waypoint within a single substep.
      const next = Math.hypot(x - p.x, y - p.y);
      if (!entering && step - distance < next) {
        const part = (step - distance) / next;
        p.x += (x - p.x) * part;
        p.y += (y - p.y) * part;
        moved = step;
      }
    }
  } else {
    p.x += (dx * moved) / distance;
    p.y += (dy * moved) / distance;
  }
  strides.set(p, (strides.get(p) ?? 0) + moved);
  return facing;
}

export const zebras = [
  ...crossings.map(([x, y]) => ({ x, y, verticalRoad: false, reach: 13 })),
  ...verticalCrossings.map(([x, y]) => ({ x, y, verticalRoad: true, reach: 13 })),
  ...resortCrossings,
  ...hillCrossings.map(([x,y,u,v])=>({x:(x+u)/2,y:(y+v)/2,verticalRoad:y===v,reach:13})),
];

// Only the pedestrian reservation extends over T1. Keep the vehicle stop
// line and the painted zebra centred on the street.
const stationIndex=zebras.findIndex(z=>!z.verticalRoad && z.x===stationCrossing.x && z.y===328);
const stationZebra=zebras[stationIndex];
// An 18-unit half span can require 44 plan units between the two safe
// walking cells. Include the quarter-second forecast rounding margin.
const forecastSteps=zebras.map((z,i)=>i===stationIndex ? 13 :
  Math.max(8,Math.ceil(4*(2*z.reach+8)*2/39+.5)));
function inStationPassage(x:number,y:number) {
  return Math.abs(x-2*stationCrossing.x)<=10 &&
    y>stationCrossing.north*2 && y<stationCrossing.south*2;
}

// Passing lanes affect only the drawn foot anchor. Reservations and route
// endpoints stay on the original spine. Merge before turning on the sidewalk.
const northSouth = new Map<number, typeof zebras>();
const eastWest = new Map<number, typeof zebras>();
for (const z of zebras) {
  if (z===stationZebra) continue;
  const index=z.verticalRoad ? eastWest : northSouth;
  const key=2*(z.verticalRoad ? z.y : z.x);
  const line=index.get(key) ?? [];
  line.push(z);
  index.set(key,line);
}

export function crossingOffset(p:Pedestrian) {
  if(p.route[0]!==p.x)return 0;
  const direction=Math.sign(p.y-p.route[1]);
  if(inStationPassage(p.x,p.y)){
    const edge=Math.min(p.y-2*stationCrossing.north,2*stationCrossing.south-p.y);
    return direction*7*Math.min(1,edge/14);
  }
  return passingLane(northSouth.get(p.x),p.y,direction*9);
}

function passingLane(line:typeof zebras | undefined, along:number, offset:number) {
  if(line)for(const z of line){
    const edge=2*z.reach+12-Math.abs(along-2*(z.verticalRoad ? z.x : z.y));
    if(edge>0)return offset*Math.min(1,edge/16);
  }
  return 0;
}

// Sort on the same foot position that we paint. The narrower causeways
// have shorter approaches but still use a twelve-unit wide zebra.
export function crossingDepth(p:Pedestrian) {
  if(p.y<0){
    const projected=deckDepth(p.x,p.y);
    if(projected!==p.y)return projected;
  }
  if(p.route[1]!==p.y)return p.y;
  return p.y+passingLane(eastWest.get(p.y),p.x,Math.sign(p.route[0]-p.x)*10);
}

// Coordinates in the street simulation are half the walking sprite coordinates.
function occupies(z: (typeof zebras)[number], x: number, y: number) {
  if(z===stationZebra)return inStationPassage(x,y);
  const dx = Math.abs(x / 2 - z.x),
    dy = Math.abs(y / 2 - z.y);
  return z.verticalRoad ? dx <= z.reach && dy <= 5 : dx <= 5 && dy <= z.reach;
}

// Grid in sprite units. Index every bucket touched by the zebra rectangle,
// so checking both feet and next waypoint also covers bucket boundaries.
const byCell = new Map<number, number[]>();
const bucket = (x: number,y: number) => Math.floor(x/64) + 1024*Math.floor(y/64);
zebras.forEach(({x,y,reach},i) => {
  const north=zebras[i]===stationZebra ? stationCrossing.north : y-reach;
  for (let u=Math.floor((2*x-2*reach)/64);u<=Math.floor((2*x+2*reach)/64);u++)
    for (let v=Math.floor(2*north/64);v<=Math.floor((2*y+2*reach)/64);v++) {
      const key=bucket(u*64,v*64);
      const list=byCell.get(key) ?? [];
      list.push(i);
      byCell.set(key,list);
    }
});

const cruise = 24;
const stop = 24;
const following = 42;

export function traffic<T extends Point>(
  lines: T[][],
  counts: readonly number[],
  reverseNorth: T[],
  eastBypass?: T[],
  waterfront?: T[],
) {
  // Cache stop positions on the actual curved, offset lanes. A loop can pass
  // the same zebra twice, once in each direction.
  function lane(points: T[], reverse: boolean) {
    const stops: { index: number; zebra: number }[] = [];
    for (let k = 0; k < points.length; k++) {
      const p = points[k],
        q = points[(k + 1) % points.length];
      // Open routes wrap the simulation clock, not the physical road.
      if (k === points.length - 1 && Math.hypot(q.x - p.x, q.y - p.y) > 32) continue;
      for (const [zebra, z] of zebras.entries()) {
        const a = z.verticalRoad ? p.y - z.y : p.x - z.x;
        const b = z.verticalRoad ? q.y - z.y : q.x - z.x;
        if ((a < 0) === (b < 0)) continue;
        // A diversion resamples a longer path into the original timetable.
        // Test the actual intersection, even between widely spaced samples.
        const u = a / (a - b);
        const lateral = z.verticalRoad ? p.x + u * (q.x - p.x) - z.x : p.y + u * (q.y - p.y) - z.y;
        if (Math.abs(lateral) > Math.max(12, z.reach)) continue;
        stops.push({ index: reverse ? points.length - 1 - k : k, zebra });
      }
    }
    // Bound blocks of real lane samples, including detours. Reject whole
    // blocks only when no point can fall within the service tolerance.
    const blocks = [];
    for (let k = 0; k < points.length; k += 16) {
      let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
      for (let i=k; i<Math.min(k+16,points.length); i++) {
        const {x,y} = points[i];
        left = Math.min(left,x); right = Math.max(right,x);
        top = Math.min(top,y); bottom = Math.max(bottom,y);
      }
      blocks.push({left:left-7,right:right+7,top:top-7,bottom:bottom+7});
    }
    return { stops, length: points.length, points, reverse, blocks };
  }
  const quay = waterfront && lane(waterfront, false);
  // Pick a route on the shared straight, before the front axle begins to turn.
  const decision = waterfront?.findIndex(p => p.x > 1010 && p.y >= 470) ?? -1;
  const bypass = eastBypass && lane(eastBypass, false);
  const routes = counts.map((_, i) => lane(lines[i], false));
  const fleets = counts.map((count, i) => {
    const forward = routes[i];
    const reverse = i === 3 ? lane(reverseNorth, true) : forward;
    return Array.from({ length: count }, (_, j) => ({
      lane: j % 2 ? reverse : forward,
      position: (forward.length * j) / count,
      speed: cruise,
      distance: 0,
      target: cruise,
      gap: forward.length,
    }));
  });
  type Road = ReturnType<typeof lane>;
  const originals = new Set([...routes,...fleets.flat().map(car=>car.lane)]);
  if(quay)originals.add(quay);
  if(bypass)originals.add(bypass);
  const source=new WeakMap<Road,Road>();
  let changes=new Map<Road,Road>();
  function planClosures(closed:StreetPoint[]) {
    const next=new Map<Road,Road>();
    for(const road of originals){
      const path=reroute(road.points,closed,[],road.reverse);
      if(!path)return;
      if(path!==road.points){
        const replacement=lane(path,road.reverse);
        source.set(replacement,road);
        next.set(road,replacement);
      }
    }
    return ()=>{
      changes=next;
      served.clear();
      for(const i of baseSignals)served.add(i);
      for(const replacement of next.values())for(const stop of replacement.stops)served.add(stop.zebra);
    };
  }
  const served = new Set<number>();
  for (const route of new Set(fleets.flat().map((car) => car.lane))) {
    for (const s of route.stops) served.add(s.zebra);
  }
  for (const s of bypass?.stops ?? []) served.add(s.zebra);
  for (const s of quay?.stops ?? []) served.add(s.zebra);
  const baseSignals=[...served];
  const requests = new Set<number>(),
    occupied = new Set<number>(),
    clearing = new Set<number>();
  const waiting = new Set<Pedestrian>();
  function phase(index: number) {
    if (!requests.has(index)) return 'drive';
    return clearing.has(index) ? 'clear' : 'walk';
  }

  // The westbound boulevard crosses the returning civic lane just before
  // its turn. Reserve that conflict alone, so the rest of the loop can drain.
  const bend: number[] = [];
  for (const [k, p] of (lines[1] ?? []).entries()) {
    const distance = Math.hypot(p.x - 728, p.y - 301);
    if (distance > 10) continue;
    const last = bend.at(-1);
    if (last === undefined || k - last > 30) bend.push(k);
    else {
      const q = lines[1][last];
      if (distance < Math.hypot(q.x - 728, q.y - 301)) bend[bend.length - 1] = k;
    }
  }
  type Car = (typeof fleets)[number][number];
  function reserveBend(cars: Car[]) {
    if (bend.length !== 2) return;
    const approaches = cars
      .flatMap((car) =>
        bend.map((k, arm) => {
          const n = car.lane.length;
          const distance = ((k - car.position + n + 40) % n) - 40;
          return { car, arm, distance };
        }),
      )
      .filter((a) => a.distance < 72)
      .sort((a, b) => a.distance - b.distance);
    // A stopped queue beyond the turn must leave the junction open.
    // Once committed, retain priority until the rear clears the other arm.
    const clearance = 32;
    const canEnter = ({car, distance}: (typeof approaches)[number]) =>
      distance < clearance || car.gap >= distance + following + clearance;
    const owner = approaches.find(canEnter);
    for (const a of approaches) {
      if (a.distance >= clearance && (a.arm !== owner?.arm || !canEnter(a))) {
        a.car.target = Math.min(a.car.target, (a.distance - clearance) * 2);
      }
    }
  }

  // Both eastern circuits start at the same seam. Compare distance from
  // the seam before the fork and distance to it on the common return.
  function forkGap(car: Car, cars: Car[], fork: number, merge: number, yielding: typeof bypass) {
    let gap = car.lane.length;
    const remaining = car.lane.length - car.position;
    for (const other of cars) {
      if (car === other) continue;
      const ahead = other.position - car.position;
      const otherRemaining = other.lane.length - other.position;
      gap = Math.min(gap, remaining + other.position);
      if ((car.lane === other.lane || car.position < fork) && ahead > 0) gap = Math.min(gap, ahead);
      if (car.lane !== other.lane && remaining < merge + 85 && otherRemaining < merge + 85) {
        const lead = remaining - otherRemaining;
        // Hold the later arrival before the turn until the first has merged.
        if (lead > 0 || (lead === 0 && car.lane === yielding)) {
          gap = Math.min(gap, Math.max(remaining - merge + following, lead));
        }
      }
    }
    return gap;
  }

  // Project nearby scheduled services onto this approach. Look up the
  // tangent at the bus, not at the follower, so a curve does not hide a
  // stopped service or turn an oncoming service into a stationary obstacle.
  type Service = Point & { angle?: number; stationHold?: boolean };
  // At both ends of the avenue a clockwise local lane crosses the highway.
  // Reserve the junction before entry and release only after the rear clears.
  function hillSpeed(car:Car, local:boolean) {
    const pose=(v:Car)=>{
      const k=Math.floor(v.position);
      return v.lane.points[v.lane.reverse?v.lane.length-1-k:k];
    };
    const p=pose(car);
    if(Math.abs(p.y-hillAvenue)>92)return cruise;
    for(const x of [34,770]){
      const approach=(v:Car,q:Point,loop:boolean)=>loop ?
        (hillAvenue-q.y)*(x===34?-1:1) : (q.x-x)*(v.lane.reverse?-1:1);
      const d=approach(car,p,local);
      if(d<30 || d>52 || Math.abs(p.x-x)>52)continue;
      for(const other of fleets[local?3:5]){
        const q=pose(other);
        if(Math.abs(q.x-x)>98 || Math.abs(q.y-hillAvenue)>34)continue;
        const gap=approach(other,q,!local);
        if(gap>=-29 && gap<(local?94:30))return Math.max(0,2*(d-31));
      }
    }
    return cruise;
  }
  function serviceGap(car: Car, services: readonly Service[]) {
    const { points, reverse, length } = car.lane;
    const start = reverse ? length - 1 - Math.floor(car.position) : Math.floor(car.position);
    const origin = points[start];
    let gap = Infinity;
    for (const bus of services) {
      if (bus.angle === undefined) continue;
      const x = bus.x / 2, y = bus.y / 2;
      if (Math.abs(origin.x - x) > 130 || Math.abs(origin.y - y) > 130) continue;
      let nearest = 7 * 7;
      let ahead = 0;
      const dir = reverse ? -1 : 1;
      let index = start;
      for (let d = 0; d <= 120;) {
        const block = car.lane.blocks[index >> 4];
        const count = reverse ? (index & 15) + 1 : Math.min(16 - (index & 15), length - index);
        if (x >= block.left && x <= block.right && y >= block.top && y <= block.bottom) {
          for (let n=0; n<count && d+n<=120; n++) {
            const i = index + n * dir;
            const p = points[i];
            const distance = (x - p.x) ** 2 + (y - p.y) ** 2;
            if (distance >= nearest) continue;
            const q = points[(i + dir + length) % length];
            if (Math.cos(Math.atan2(q.y - p.y, q.x - p.x) - bus.angle) < 0.75) continue;
            nearest = distance;
            ahead = d+n;
          }
        }
        d += count;
        index += count * dir;
        if (index < 0) index = length-1;
        else if (index === length) index = 0;
      }
      if (ahead > 0) gap = Math.min(gap, ahead - car.position % 1);
    }
    return gap;
  }

  let elapsed = 0;
  function advance(
    dt: number,
    walkers: Pedestrian[],
    transit: readonly Service[] = [],
    forecast?: (seconds: number) => readonly Point[],
    emergency = false,
    stationClosed = stationWarning(elapsed+dt),
  ): Set<Pedestrian> {
    // Substep braking and stop-line checks during slow frames.
    while (dt > 0.05) {
      advance(0.05, walkers, transit, forecast, emergency, stationClosed);
      dt -= 0.05;
    }
    elapsed += dt;
    requests.clear();
    // Reserve the existing stop line. Actual pedestrian permission still
    // depends on the train warning and the scheduled traffic forecast.
    if (transit.some(v=>v.stationHold)) requests.add(stationIndex);
    occupied.clear();
    clearing.clear();
    waiting.clear();
    for (const p of walkers) {
      const here = byCell.get(bucket(p.x,p.y));
      if (here) for (const i of here) {
        if (!occupies(zebras[i],p.x,p.y)) continue;
        occupied.add(i);
        requests.add(i);
      }
      if (!p.route.length) continue;
      const next = byCell.get(bucket(p.route[0],p.route[1]));
      if (next) for (const i of next)
        if (occupies(zebras[i],p.route[0],p.route[1])) {
          if(stationClosed && zebras[i]===stationZebra && !inStationPassage(p.x,p.y))waiting.add(p);
          else requests.add(i);
        }
    }
    // Timetabled vehicles and riders share a clock. Reserve a walker's
    // full crossing interval, including starts from nearby bus stops.
    let horizon=0;
    for(const i of requests)horizon=Math.max(horizon,forecastSteps[i]);
    for (let step = 0; step <= horizon && requests.size > clearing.size; step++) {
      const poses = step ? forecast?.(step * 0.25) : transit;
      if (!poses) break;
      for (const i of requests) {
        const z = zebras[i];
        if(step>forecastSteps[i])continue;
        if (
          poses.some((p) => {
            const dx = Math.abs(p.x / 2 - z.x),
              dy = Math.abs(p.y / 2 - z.y);
            const span = Math.max(12,z.reach);
            return z.verticalRoad ? dx <= span && dy <= 24 : dy <= span && dx <= 24;
          })
        )
          clearing.add(i);
      }
    }
    const divert =
      transit.some((p) => p.x > 4296 && p.y > 700 && p.y < 1216) ||
      [...requests].some((i) => zebras[i].x === 2260 && zebras[i].y === 368);
    for (const [i, cars] of fleets.entries()) {
      for (const [j, car] of cars.entries()) {
        if (i === 2 && quay && decision >= 0 && car.position <= decision) {
          // Keep the fire approach free during dispatch. Once committed, finish
          // the turn even when the call clears or a second call comes in.
          const chosen=emergency ? routes[i] : quay;
          if(!source.has(car.lane))car.lane=chosen;
        }
        const original=source.get(car.lane)??car.lane;
        const desired=changes.get(original)??original;
        if(desired!==car.lane){
          const u=Math.floor(car.position), k=original.reverse?original.length-1-u:u;
          if(car.lane.points[k]===desired.points[k])car.lane=desired;
        }
        const { length, stops } = car.lane;
        const leader = cars[(j + (i === 3 ? 2 : 1)) % cars.length];
        const ambientGap =
          i === 4 && bypass
            ? forkGap(car, cars, 120, 425, bypass)
            : i === 2 && quay ? forkGap(car, cars, decision + 36, 605, quay)
            : leader === car
              ? length
              : (leader.position - car.position + length) % length;
        const gap = Math.min(ambientGap, serviceGap(car, transit));
        car.gap = gap;
        car.target = Math.max(0, Math.min(cruise, (gap - following) * 2));
        if(fleets[5] && (i===3 || i===5))car.target=Math.min(car.target,hillSpeed(car,i===5));
        for (const { index, zebra } of stops) {
          const distance = (index - car.position + length) % length;
          // Do not join the tail of a queue across a zebra. Even without
          // a request, leave space to clear it before passing the stop line.
          const blockedExit = distance >= stop && distance < stop + cruise &&
            gap >= distance && gap < distance + following + stop;
          if (!requests.has(zebra) && !blockedExit) continue;
          if (distance >= stop && length - distance >= stop) {
            car.target = Math.min(car.target, (distance - stop) * 2);
          } else if (occupied.has(zebra) && distance >= 19 && distance < stop) {
            car.target = 0;
          } else {
            clearing.add(zebra);
          }
        }
      }
      if (i === 1) reserveBend(cars);
      for (const car of cars) {
        car.speed = Math.min(car.target, car.speed + dt * 30);
        car.distance += dt * car.speed;
        car.position += dt * car.speed;
        if (car.position >= car.lane.length) {
          car.position -= car.lane.length;
          if (i === 4 && bypass) car.lane = divert ? bypass : routes[i];
        }
      }
    }
    for (const p of walkers) {
      if (!p.route.length) continue;
      for (const i of clearing) {
        const z = zebras[i];
        if (!occupies(z, p.x, p.y) && occupies(z, p.route[0], p.route[1])) waiting.add(p);
      }
    }
    return waiting;
  }
  return { planClosures, advance, fleets, phase, served, get elapsed() { return elapsed; } };
}

// Reserve the next few directed steps, including bends. Opposing walkers
// can pass, and identical departures use stable roster order to break ties.
export function queueWalkers<T extends Pedestrian>(walkers: Iterable<T>, controlled?: T) {
  const held = new Set<T>();
  const steps = new Map<string, { walker: T; distance: number }>();
  for (const walker of walkers) {
    const { route, x, y } = walker;
    if (!route.length) continue;
    let distance = Math.hypot(route[0] - x, route[1] - y);
    const deck=onBridgeApproach(x,y);
    // A fast visitor can travel 24 units during the longest update.
    // Leave room for that stride plus one standing character.
    const verticalDeck=deck && route[0]===x;
    const lookahead=deck&&walker===controlled?48:verticalDeck?40:32;
    if(deck && distance>0 && distance<=8 && (x===route[0]||y===route[1])){
      const fromX=route[0]-8*Math.sign(route[0]-x);
      const fromY=route[1]-8*Math.sign(route[1]-y);
      const key=fromX+','+fromY+'>'+route[0]+','+route[1];
      const first=steps.get(key);
      // Negative progress puts an actual occupant before a future request,
      // regardless of the order in which the two walkers were enumerated.
      if(first && first.distance<=distance-8){
        held.add(walker);
        continue;
      }
      if(first)held.add(first.walker);
      steps.set(key,{walker,distance:distance-8});
    }
    for (let i = 0; i + 3 < route.length && distance < lookahead; i += 2) {
      const key = route[i] + ',' + route[i + 1] + '>' + route[i + 2] + ',' + route[i + 3];
      const first = steps.get(key);
      if (first && first.distance <= distance) {
        held.add(walker);
        break;
      }
      if (first) held.add(first.walker);
      steps.set(key, { walker, distance });
      distance += Math.hypot(route[i + 2] - route[i], route[i + 3] - route[i + 1]);
    }
  }
  // Once admitted, clear both alignments before joining a sidewalk queue.
  for(const p of held)if(inStationPassage(p.x,p.y))held.delete(p);
  return held;
}

// Reserve the last stretch of a single-user path before walkers reach
// its gate. Recompute from the current roster, so cancelled trips and
// agents recalled to work release their place on the next frame.
export function queueEntrances<T extends Pedestrian & { destination: string }>(
  walkers: Iterable<T>,
  occupied: ReadonlySet<string>,
  shared: readonly string[],
  held: Set<T>,
) {
  const arrivals = new Map<string, { person: T; distance: number }[]>();
  for (const person of walkers) {
    const { destination, route, x, y } = person;
    if (!destination || shared.includes(destination) || route.length > 24) continue;
    const distance = route.length ? Math.hypot(route[0] - x, route[1] - y) + 4 * (route.length - 2) : 0;
    const group = arrivals.get(destination) ?? [];
    group.push({ person, distance });
    arrivals.set(destination, group);
  }
  for (const [site, group] of arrivals) holdLine(group, occupied.has(site) ? 24 : 0, held);
}

function holdLine<T extends Pedestrian>(
  group: { person: T; distance: number }[],
  stop: number,
  held: Set<T>,
  approach = 24,
) {
  group.sort((a, b) => a.distance - b.distance);
  for (const { person, distance } of group) {
    // The final northbound step is on the platform, clear of the rails.
    const onLanding=person.y===2*stationCrossing.north+8 && person.x===2*stationCrossing.x &&
      person.route[1]===2*stationCrossing.north;
    // Nobody stops in the middle of a crossing to wait for a seat.
    if (distance > 0 && distance <= stop && (onLanding || !zebras.some((z) => occupies(z, person.x, person.y))))
      held.add(person);
    stop = Math.max(approach, Math.min(distance, stop) + 22);
  }
}

// A shelter has two shared seats and standing space at either end.
// Collect by physical location, including passengers on different services.
// Keep overflow on its actual approach instead of drawing a pile at the pole.
export function queuePlatforms<T extends Pedestrian & { seated: boolean; curbOffset?: number }>(
  arrivals: ReadonlyMap<T, readonly [number, number]>,
  held: Set<T>,
) {
  const places = new Map<T, number>();
  const groups = new Map<string, { standing: T[]; line: { person: T; distance: number }[] }>();
  for (const [person, [x, y]] of arrivals) {
    const key = x + ',' + y;
    const queue = groups.get(key) ?? { standing: [], line: [] };
    groups.set(key, queue);
    const { route } = person;
    if (!route.length) {
      if (!person.seated) queue.standing.push(person);
      continue;
    }
    const distance = Math.hypot(route[0] - person.x, route[1] - person.y) + 4 * (route.length - 2);
    queue.line.push({ person, distance });
  }
  // Leave the last stretch for one arrival at a time. Include the 16-unit
  // promenade turn, the timetable offset and a full sprite of clearance.
  for (const q of groups.values()) {
    // Keep a passenger at the same end when their neighbour boards first.
    const [first, second] = q.standing;
    const preferred = first?.curbOffset ?? 19;
    if (first) places.set(first, preferred);
    if (second) places.set(second, preferred === 19 ? -32 : 19);
    holdLine(q.line, q.standing.length >= 2 ? 56 : 0, held, 56);
  }
  return places;
}
