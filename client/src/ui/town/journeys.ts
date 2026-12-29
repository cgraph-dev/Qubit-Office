import { airportStop } from './terminalPlan';
import { hallPlatform, labPlatform } from './commercialPlan';
import { venueStop } from './entertainmentBlock';
import { terminalExpress } from './expansion';
import { gangway, landings, sailing, voyage, project, shuttle } from './yacht';
import { railDoors } from './rollingStock';
import { railLines, railCalls, trainAt } from './railSchedule';
import { drivingLine } from './driving';
import { east, quayStops, vehicleRoutes, west } from './geography';
import { traceStreet } from './pavement';
import { throughTramAt, throughTramCalls, throughTramPeriod, throughTramStops, throughTramTravel } from './throughTram';

export const services = ['bus', 'taxi', 'sedan', 'hatch'] as const;
export type Service = (typeof services)[number];
export const busSeats = 4;
export type Journey = {
  line: number;
  from: number;
  to: number;
  service: Service | 'tram' | 'rail' | 'yacht';
  destination: string;
  // A connector uses the same passenger record as its feeder. The next
  // vehicle is reserved only after the actual walk to its platform.
  next?: Journey;
  afterVisit?: Journey;
  departure?: number;
  arrival?: number;
  vehicle?: number;
  seat?: number;
  boardOffset?: number;
};

// Run against the one-way ambient fleets in the free lane. Join the two
// halves of the waterfront at ground level, bypassing their turning bays.
type Stop = readonly [number, number, string];
export const lines: { path: string; stops: Stop[] }[] = [
  {
    path: west + ' H558 ' + east.slice('M558 537 '.length) + ' H510',
    stops: [
      [160, 352, 'station'], [168, 472, 'depot'], [460, 600, 'port'],
      ...quayStops,
      [792, 444, 'exchange'], [604, 516, 'market'], [448, 516, 'restaurant'],
    ],
  },
  {
    path: vehicleRoutes[1].slice(0, -1),
    stops: [
      [420, 224, 'theatre'], [568, 120, 'suburb'], [704, 284, 'hotel'], hallPlatform,
      labPlatform, [852, 288, 'hospital'], [996, 304, 'police'],
    ],
  },
  {
    path: 'M1284 396 H1584 Q1608 396 1608 372 V189 Q1608 165 1584 165 H1348 Q1324 165 1324 189 ' +
      'V286 Q1324 316 1312 328 L1284 356 Q1260 380 1260 410 V565 Q1260 605 1220 605 ' +
      'H1004 Q982 605 998 582 L1018 560 Q1034 535 1052 535 H1116 Q1136 535 1136 555 ' +
      'V585 Q1136 605 1156 605 H1220 Q1260 605 1260 565 V420 Q1260 396 1284 396',
    stops: [[1144, 624, 'prison'], [984, 556, 'bank'], [1380, 416, 'homes'], [1516, 416, 'market'], [1584, 236, 'trailers'], [1360, 212, 'cave']],
  },
  {
    path: 'M1632 368 Q1608 368 1608 344 V189 Q1608 165 1632 165 H1976 Q2000 165 2000 189 V344 Q2000 368 1976 368 H1632',
    stops: [[1756, 140, 'trailers'], [1920, 140, 'studio'], [1932, 352, 'base'], [1680, 344, 'homes']],
  },
  {
    path: 'M1632 368 H2256 Q2284 368 2284 396 V534 Q2284 600 2218 600 H1740 Q1730 600 1710 598 H1648 Q1608 598 1608 560 V392 Q1608 368 1632 368',
    stops: [
      [1728, 576, 'borough'], [1868, 576, 'island'], venueStop('cabaret'),
      venueStop('alley'), venueStop('studio'), venueStop('cinema'),
      [1932, 352, 'base'], [1680, 344, 'trailers'],
    ],
  },
  {
    path: terminalExpress,
    stops: [
      [2324,132,'cinema'], [2480,260,'cemetery'], [2856, 348,'castle'],
      [2560, 348,'garden'], [3320, 348,'zoo'], [3432, 348,'school'],
      [3572, 348,'football'], [3916, 348,'pool'], [4324,648,'park'], [...airportStop,'airport'],
    ],
  },
];
// Keep the through-tram line distinct from the yacht connector, which uses
// the first slot after the scheduled rail lines.
export const throughTramLine = lines.length + railLines.length + 1;
const dwell = 2;
const speed = 36;
function schedule({ path, stops }: (typeof lines)[number]) {
  const points: { x: number; y: number; angle: number }[] = [];
  traceStreet(path, (x, y) => {
    const prev = points.at(-1);
    if (prev && Math.hypot(x - prev.x, y - prev.y) < 0.95) return;
    if (prev) prev.angle = Math.atan2(y - prev.y, x - prev.x);
    points.push({ x, y, angle: 0 });
  });
  points[points.length - 1].angle = points[0].angle;
  const lane = drivingLine(points, path === lines[1].path ? 1 : 0, true, path === terminalExpress).reverse();
  const calls = stops.map(([x, y], stop) => {
    let best = Infinity, at = 0;
    lane.forEach((p, i) => {
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < best) { best = d; at = i; }
    });
    return { stop, at, departure: 0, duration: 0, length: 0 };
  }).sort((a, b) => a.at - b.at);
  let period = 0;
  calls.forEach((call, i) => {
    call.length = (calls[(i + 1) % calls.length].at - call.at + lane.length) % lane.length;
    call.departure = period;
    call.duration = call.length / speed + 1;
    period += call.duration + dwell;
  });
  const count = Math.ceil(period / 24);
  return { lane, calls, period, count, interval: period / count };
}
const schedules = new Map<number, ReturnType<typeof schedule>>();
export function timetable(line: number) {
  if (!schedules.has(line)) schedules.set(line, schedule(lines[line]));
  return schedules.get(line)!;
}

function nearbyStops(x: number, y: number) {
  return lines.flatMap(({stops}, line) => stops.map(([u, v], from) => ({
    line, from, distance: Math.hypot(x - u * 2, y - v * 2),
  }))).sort((a,b) => a.distance - b.distance);
}

export function planRide(x: number, y: number, service: Service, seed: number): Journey {
  const {line, from} = nearbyStops(x,y)[0];
  return fromStop(line, from, service, seed);
}

function fromStop(line: number, from: number, service: Service, seed: number): Journey {
  const { calls } = timetable(line);
  const start = calls.findIndex((call) => call.stop === from);
  const to = calls[(start + 1 + (seed >>> 0) % Math.min(3, calls.length - 1)) % calls.length].stop;
  return { line, from, to, service, destination: lines[line].stops[to][2] };
}
export function platform(j: Journey, arrival = false) {
  if (j.service === 'yacht') {
    const [x,y] = landings[arrival ? j.to : j.from];
    return [2*x, 2*y] as const;
  }
  if (j.line === throughTramLine) {
    const [x, y] = throughTramStops[arrival ? j.to : j.from];
    return [2 * x, 2 * y] as const;
  }
  const [x, y] = (lines[j.line] ?? railLines[j.line - lines.length]).stops[arrival ? j.to : j.from];
  return [2 * x, 2 * y] as const;
}
type Directions = (x: number, y: number, tx: number, ty: number) => number[];

// An empty path means success only at the requested endpoint. A partial
// route must never put someone on a vehicle or inside a remote building.
export function connectedWalk(find: Directions, x: number, y: number, tx: number, ty: number) {
  if (x === tx && y === ty) return [];
  const path = find(x, y, tx, ty);
  return path.at(-2) === tx && path.at(-1) === ty ? path : undefined;
}

export function reachableRide(
  x: number, y: number, service: Service, seed: number,
  lots: Record<string, readonly number[]>, find: Directions,
) {
  // A platform across a river can look closer than the one on this bank.
  // Compare walking distance and stop as soon as the lower bound loses.
  let best: { plan: Journey; route: number[] } | undefined;
  for (const { line, from, distance } of nearbyStops(x, y).slice(0, 4)) {
    if (best && distance >= best.route.length * 8) break;
    const plan = fromStop(line, from, service, seed);
    const route = connectedWalk(find, x, y, ...platform(plan));
    if (!route || (best && route.length >= best.route.length)) continue;
    const door = lots[plan.destination];
    if (!door || !connectedWalk(find, ...platform(plan, true), door[0], door[1])) continue;
    best = { plan, route };
  }
  return best;
}

// Use the boat when crossing the channel. The bridge remains the fallback
// if either pier is unreachable or the visitor is already on that shore.
export function islandTrip(x: number, y: number, destination: string,
  lots: Record<string, readonly number[]>, find: Directions) {
  const from = x >= 2 * 1816 && x < 2 * 2324 && y >= 2 * 760 ? 1 : 0;
  if ((destination === 'island') === !!from || !lots[destination]) return;
  const plan: Journey = { line: lines.length + railLines.length, from, to: 1-from, service: 'yacht', destination };
  const route = connectedWalk(find, x, y, ...platform(plan));
  if (route && onward(plan, lots, find).destination) return { plan, route };
}

export function railFor(j: Journey) {
  return railLines[j.line - lines.length];
}

export function ridingPose(j: Journey, now: number) {
  if (j.service === 'yacht') {
    const boat = shuttle(now);
    const [x,y] = project(boat, j.seat ? -21 : 18, 0, 7);
    return { x: 2*x, y: 2*(y + Math.sin(now*2.7)*.55), angle: boat.angle };
  }
  if (j.line === throughTramLine) {
    const tram = throughTramAt(now);
    return { x: 2 * tram.x, y: 2 * tram.y, angle: tram.angle };
  }
  const rail = railFor(j);
  if (!rail) return vehicleAt(j.line, now, j.vehicle!);
  const { index, dir } = trainAt(j.line - lines.length, now);
  return { x: 2 * (rail.origin + index), y: 2 * rail.y, angle: dir === 1 ? 0 : Math.PI };
}

// Select an interchange on the actual first line. Private rides and explicit
// single rides keep their requested destination. A broken route falls back
// to the original direct booking without reserving any additional vehicle.
export function connectRide(first: Journey, seed: number,
  lots: Record<string, readonly number[]>, find: Directions): Journey {
  if (first.service !== 'bus' || first.line >= lines.length) return first;
  const stops = lines[first.line].stops;
  const origin = stops[first.from][2];
  const options: Journey[] = [];
  for (const [index, rail] of railLines.entries()) {
    const to = stops.findIndex(s => s[2] === rail.stops[0][2]);
    if (to < 0 || first.from === to) continue;
    const next: Journey = { line: lines.length + index, from: 0, to: 1,
      service: index === 0 ? 'tram' : 'rail', destination: rail.stops[1][2] };
    // Retain the origin, never an old seat, vehicle, or departure time.
    next.afterVisit = {
      line: next.line, service: next.service, from: 1, to: 0, destination: stops[to][2],
      next: { line: first.line, service: 'bus', from: to, to: first.from, destination: origin },
    };
    if (next.destination !== origin) options.push({ ...first, to, destination: stops[to][2], next });
  }
  const station = stops.findIndex(s => s[2] === throughTramStops[0][2]);
  if (station >= 0) {
    const to = 1 + ((seed >>> 0) % (throughTramStops.length - 1));
    const next: Journey = {
      line: throughTramLine, from: 0, to,
      service: 'tram', destination: throughTramStops[to][2],
    };
    next.afterVisit = {
      line: throughTramLine, service: 'tram', from: to, to: 0,
      destination: stops[station][2],
    };
    const door = lots[next.destination];
    const feederPlatform = platform({ ...first, to: station }, true);
    if (door && connectedWalk(find, ...feederPlatform, ...platform(next))
      && connectedWalk(find, ...platform(next, true), door[0], door[1])) {
      options.push({ ...first, to: station, destination: stops[station][2], next });
    }
  }
  for (const [line, other] of lines.entries()) {
    if (line === first.line) continue;
    for (const [to, stop] of stops.entries()) {
      if (to === first.from) continue;
      const from = other.stops.findIndex(s => s[2] === stop[2]);
      if (from < 0) continue;
      const next = fromStop(line, from, 'bus', seed);
      if (next.destination !== origin && !stops.some(s => s[2] === next.destination))
        options.push({ ...first, to, destination: stop[2], next });
    }
  }
  for (let i=0; i<options.length; i++) {
    const candidate = options[((seed >>> 0) + i) % options.length];
    const next = candidate.next!;
    const door = lots[next.destination];
    if (door && connectedWalk(find, ...platform(candidate, true), ...platform(next))
      && connectedWalk(find, ...platform(next, true), door[0], door[1])) return candidate;
  }
  return first;
}

// Only commit to a return after checking the current platform access,
// interchange and final door. Walk directly if a connection has closed.
export function returnTrip(x: number, y: number, plan: Journey,
  lots: Record<string, readonly number[]>, find: Directions) {
  const walk = connectedWalk(find, x, y, ...platform(plan));
  if (walk && onward(plan, lots, find).next) return { plan, route: walk, destination: '' };
  const id = plan.next?.destination ?? plan.destination;
  const door = lots[id];
  const route = door && connectedWalk(find, x, y, door[0], door[1]);
  return { plan: undefined, route: route ?? [], destination: route ? id : '' };
}

export function onward(j: Journey, lots: Record<string, readonly number[]>, find: Directions) {
  const from = platform(j, true);
  const next = j.next;
  const final = next?.destination ?? j.destination;
  const door = lots[final];
  if (next && door) {
    const route = connectedWalk(find, ...from, ...platform(next));
    if (route && connectedWalk(find, ...platform(next, true), door[0], door[1]))
      return { next, route, destination: '' };
  }
  const route = door && connectedWalk(find, ...from, door[0], door[1]);
  return { next: undefined, route: route ?? [], destination: route ? final : '' };
}

export function reserveDeparture(j: Journey, now: number, others: Iterable<Journey>) {
  const rail = railFor(j);
  const boat = j.service === 'yacht';
  if (j.line === throughTramLine) {
    const call = throughTramCalls[j.from];
    const othersHere = [...others].filter(o => o !== j && o.line === j.line);
    let slot = Math.ceil((now + 1.25 - call.departure) / throughTramPeriod);
    for (;; slot++) {
      const departure = call.departure + slot * throughTramPeriod;
      // Riders who boarded upstream keep their window through intermediate
      // stops. An alighting passenger clears it before the next boarding.
      const arrival = departure + throughTramTravel(j.from, j.to);
      const seats = new Set(othersHere.filter(o =>
        o.departure !== undefined && o.arrival !== undefined &&
        o.departure < arrival && departure < o.arrival
      ).map(o => o.seat));
      let seat = 0;
      while (seats.has(seat)) seat++;
      if (seat >= busSeats) continue;
      Object.assign(j, { vehicle: 0, seat, departure, arrival });
      return;
    }
  }
  if (rail || boat) {
    const period = boat ? 2 * voyage : rail.period;
    const call = boat ? { departure: j.from * voyage, arrival: j.from * voyage + sailing }
      : railCalls[j.line - lines.length][j.from];
    const othersHere = [...others].filter(o => o !== j && o.line === j.line);
    let slot = Math.ceil((now + 1.25 - call.departure) / period);
    for (;; slot++) {
      const departure = call.departure + slot * period;
      const seats = new Set(othersHere.filter(o => o.departure === departure).map(o => o.seat));
      let seat = 0;
      while (seats.has(seat)) seat++;
      if (seat >= (boat ? 2 : busSeats)) continue;
      Object.assign(j, { vehicle: 0, seat, departure, arrival: call.arrival + slot * period });
      return;
    }
  }
  const { calls, interval, count, period } = timetable(j.line);
  const start = calls.find(c => c.stop === j.from)!.departure;
  const end = calls.find(c => c.stop === j.to)!.departure;
  const duration = (end - start + period) % period - dwell;
  const reserved = [...others].filter(other => other !== j && other.line === j.line);
  let slot = Math.ceil((now + 1.25 - start) / interval);
  for (;; slot++) {
    const departure = start + slot * interval;
    const vehicle = (slot % count + count) % count;
    // A seat must stay free for the entire leg, including intermediate stops.
    // Private bookings keep the vehicle through drop-off before it changes livery.
    let occupied = 0;
    for (const o of reserved) {
      if (o.vehicle !== vehicle || o.arrival === undefined || o.departure === undefined) continue;
      const shared = j.service === 'bus' && o.service === 'bus';
      const buffer = shared ? 0 : dwell;
      if (o.arrival + buffer <= departure || o.departure >= departure + duration + buffer) continue;
      occupied |= shared ? 1 << (o.seat ?? 0) : (1 << busSeats) - 1;
    }
    let seat = 0;
    while (occupied & (1 << seat)) seat++;
    if (seat >= busSeats) continue;
    j.seat = j.service === 'bus' ? seat : undefined;
    j.vehicle = vehicle;
    j.departure = departure;
    j.arrival = departure + duration;
    return;
  }
}
export function vehicleAt(line: number, now: number, vehicle: number) {
  const { calls, period, interval, lane } = timetable(line);
  const time = ((now - vehicle * interval) % period + period) % period;
  const i = calls.findLastIndex(c => c.departure <= time);
  const call = calls[i];
  const nextStop = calls[(i + 1) % calls.length].stop;
  // One second to accelerate and brake. Hold the exact kerb position while boarding.
  const t = Math.min(time - call.departure, call.duration);
  const left = call.duration - t;
  const travel = t < 1 ? t*t/2 : left < 1 ? call.duration - 1 - left*left/2 : t - 0.5;
  const index = (call.at + Math.round(travel * speed)) % lane.length;
  const { x, y, angle } = lane[index];
  // The westbound T1 doors face the other lane. Give the last eastbound
  // coach past the zebra time to clear the far end of the shelter before
  // the two-second dwell. Use the same clock through diversions and wraps.
  const stationHold = line === 0 && nextStop === 0 && call.duration - (time - call.departure) <= 6;
  return { x: 2*x, y: 2*y, angle, braking: left < 1, index, nextStop, stationHold };
}
// Split the two-second dwell into exits, a short clear interval and entries.
// Seat order is stable even if a different rider gets recalled mid-stop.
const stepTime = (j: Journey) => j.service === 'yacht' ? .8 : .5;
const stagger = .15;
export function journeyPhase(j: Journey, now: number) {
  if (j.departure === undefined || j.arrival === undefined) return 'walking';
  const offset = (j.seat ?? 0) * stagger;
  if (now < j.departure - .95 + offset) return 'waiting';
  if (now < j.departure - .95 + offset + stepTime(j)) return 'boarding';
  if (now < j.arrival + offset) return 'riding';
  if (now < j.arrival + offset + stepTime(j)) return 'alighting';
  return 'arrived';
}

export function doorStep(j: Journey, now: number, exiting: boolean) {
  const offset = (j.seat ?? 0) * stagger;
  const stop = exiting ? j.arrival! : j.departure!;
  const start = stop + offset - (exiting ? 0 : .95);
  const t = Math.max(0, Math.min(1, (now - start) / stepTime(j)));
  const eased = t * t * (3 - 2 * t);
  const street = exiting ? eased : 1 - eased;
  const vehicle = ridingPose(j, j.service === 'yacht' ? now : stop);
  const [px, py] = platform(j, exiting);
  if (j.service === 'yacht') {
    const wait = exiting ? 0 : j.boardOffset ?? 0;
    const endY = py + wait;
    // Cross the gangway first, then walk along the deck to the assigned seat.
    const deck = Math.min(1, street * 3);
    const ramp = Math.max(0, (street * 3 - 1) / 2);
    const vertical = (exiting ? endY > vehicle.y : endY < vehicle.y) ? 'down' : 'up';
    const horizontal = (exiting ? px > vehicle.x : px < vehicle.x) ? 'right' : 'left';
    const lip = gangway(now);
    const edge = lip ? 2*lip.end : vehicle.y;
    return { x: vehicle.x + (px - vehicle.x) * deck, y: vehicle.y + (edge - vehicle.y)*deck + (endY - edge)*ramp,
      alpha: 1, dir: deck < 1 ? horizontal : vertical } as const;
  }
  const dx = px + (exiting ? 0 : j.boardOffset ?? 19) - vehicle.x;
  const dy = py - vehicle.y;
  // Approach the side facing the shelter, letting riders off at the rear.
  const cos = Math.cos(vehicle.angle), sin = Math.sin(vehicle.angle);
  // The beach carriage faces west. Its local entry and exit offsets
  // rotate with the vehicle, unlike the fixed orientation of commuter rail.
  const exposed = j.line===throughTramLine && (exiting ? j.to : j.from)===3;
  const side = (dy * cos - dx * sin < 0 ? -1 : 1) * (exposed || railFor(j) ? 10 : j.service === 'bus' ? 11 : 9);
  const aperture = 2 * (exiting ? railDoors.exit : railDoors.entry);
  const along = exposed ? aperture : railFor(j) ? aperture * cos : j.service === 'bus' ? (exiting ? -14 : 14) : 0;
  const doorX = along * cos - side * sin, doorY = along * sin + side * cos;
  const u = (dx - doorX) * (exiting ? 1 : -1);
  const v = (dy - doorY) * (exiting ? 1 : -1);
  const dir: 'right' | 'left' | 'up' | 'down' = Math.abs(u) > Math.abs(v) ? u > 0 ? 'right' : 'left' : v > 0 ? 'down' : 'up';
  return {
    x: vehicle.x + doorX + (dx - doorX) * street,
    y: vehicle.y + doorY + (dy - doorY) * street,
    alpha: Math.min(1, street * 4), dir,
  } as const;
}

// A venue need not be a named transit stop. Price the whole trip, including
// the last walk, using the direction of travel around each one-way loop.
export function rideToDoor(
  x: number, y: number, destination: string, service: Service,
  lots: Record<string, readonly number[]>, find: Directions, direct: readonly number[], now: number,
) {
  const door = lots[destination];
  if (!door || direct.length < 100 || direct.at(-2) !== door[0] || direct.at(-1) !== door[1]) return;
  // The estimate does not reserve a place. At boarding we use the actual
  // clock and account for any passengers who have arrived in the meantime.
  function estimateTime(plan: Journey, approach: number, last: number) {
    const preview = { ...plan };
    reserveDeparture(preview, now + approach / 39, []);
    return preview.arrival! + dwell + last / 39 - now;
  }
  const options: { plan: Journey; estimate: number }[] = [];
  for (const { line, from, distance } of nearbyStops(x, y)) {
    if (distance > 320) break;
    for (const call of timetable(line).calls) {
      if (call.stop === from) continue;
      const plan: Journey = { line, from, to: call.stop, destination, service };
      const [u, v] = platform(plan, true);
      const last = Math.hypot(u - door[0], v - door[1]);
      if (last > 320) continue;
      options.push({ plan, estimate: estimateTime(plan, distance, last) });
    }
  }
  let best: { plan: Journey; route: number[] } | undefined;
  let budget = direct.length * 4 / 39;
  // Bound pathfinding per idle decision, including crowded departure waves.
  for (const { plan, estimate } of options.sort((a,b) => a.estimate - b.estimate).slice(0, 4)) {
    if (estimate >= budget) break;
    const route = connectedWalk(find, x, y, ...platform(plan));
    if (!route) continue;
    const last = connectedWalk(find, ...platform(plan, true), door[0], door[1]);
    if (!last) continue;
    const cost = estimateTime(plan, route.length * 4, last.length * 4);
    if (cost >= budget) continue;
    best = { plan, route };
    budget = cost;
  }
  return best;
}
