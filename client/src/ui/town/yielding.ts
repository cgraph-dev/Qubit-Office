import { crossings, verticalCrossings } from './geography';

type Point = { x: number; y: number };
type Pedestrian = Point & { route: number[] };
// Move at most one cell per tick so each crossing and gate is checked.
export function advanceWalker(p: Pedestrian, dt: number, controlled = false) {
  const dx = p.route[0] - p.x,
    dy = p.route[1] - p.y;
  const speed = dt * (controlled ? 96 : 39);
  const distance = Math.hypot(dx, dy);
  if (distance <= speed) {
    p.x = p.route.shift()!;
    p.y = p.route.shift()!;
  } else {
    p.x += (dx * speed) / distance;
    p.y += (dy * speed) / distance;
  }
  return dx > 0 ? 'right' : dx < 0 ? 'left' : dy < 0 ? 'up' : 'down';
}

export const zebras = [
  ...crossings.map(([x, y]) => ({ x, y, verticalRoad: false })),
  ...verticalCrossings.map(([x, y]) => ({ x, y, verticalRoad: true })),
];

// Coordinates in the street simulation are half the walking sprite coordinates.
function occupies(z: (typeof zebras)[number], x: number, y: number) {
  const dx = Math.abs(x / 2 - z.x),
    dy = Math.abs(y / 2 - z.y);
  return z.verticalRoad ? dx <= 13 && dy <= 5 : dx <= 5 && dy <= 13;
}

const cruise = 24;
const stop = 24;
const following = 42;

export function traffic(lines: Point[][], counts: readonly number[], reverseNorth: Point[]) {
  // Cache stop positions on the actual curved, offset lanes. A loop can pass
  // the same zebra twice, once in each direction.
  function lane(points: Point[], reverse: boolean) {
    const stops: { index: number; zebra: number }[] = [];
    for (let k = 0; k < points.length; k++) {
      const p = points[k],
        q = points[(k + 1) % points.length];
      for (const [zebra, z] of zebras.entries()) {
        const a = z.verticalRoad ? p.y - z.y : p.x - z.x;
        const b = z.verticalRoad ? q.y - z.y : q.x - z.x;
        if (Math.abs(a) > 2 || a < 0 === b < 0) continue;
        if (Math.abs(z.verticalRoad ? p.x - z.x : p.y - z.y) > 12) continue;
        stops.push({ index: reverse ? points.length - 1 - k : k, zebra });
      }
    }
    return { stops, length: points.length };
  }
  const fleets = counts.map((count, i) => {
    const forward = lane(lines[i], false);
    const reverse = i === 3 ? lane(reverseNorth, true) : forward;
    return Array.from({ length: count }, (_, j) => ({
      lane: j % 2 ? reverse : forward,
      position: (forward.length * j) / count,
      speed: cruise,
      target: cruise,
    }));
  });
  const requests = new Set<number>(),
    clearing = new Set<number>();
  const waiting = new Set<Pedestrian>();
  function advance(dt: number, walkers: Pedestrian[]) {
    requests.clear();
    clearing.clear();
    waiting.clear();
    for (const p of walkers) {
      for (let i = 0; i < zebras.length; i++) {
        const z = zebras[i];
        if (occupies(z, p.x, p.y) || (p.route.length && occupies(z, p.route[0], p.route[1]))) requests.add(i);
      }
    }
    for (const [i, cars] of fleets.entries()) {
      let limit = cruise;
      for (const [j, car] of cars.entries()) {
        const { length, stops } = car.lane;
        const leader = cars[(j + (i === 3 ? 2 : 1)) % cars.length];
        const gap = leader === car ? length : (leader.position - car.position + length) % length;
        car.target = Math.max(0, Math.min(cruise, (gap - following) * 2));
        for (const { index, zebra } of stops) {
          if (!requests.has(zebra)) continue;
          const distance = (index - car.position + length) % length;
          if (distance < stop || length - distance < stop) {
            // A car already over the stop line must clear the crossing first.
            clearing.add(zebra);
          } else {
            car.target = Math.min(car.target, (distance - stop) * 2);
          }
        }
        limit = Math.min(limit, car.target);
      }
      for (const car of cars) {
        // Keep the self-intersecting civic loop in phase at the shared bend.
        const target = i === 1 ? limit : car.target;
        car.speed = Math.min(target, car.speed + dt * 30);
        car.position = (car.position + dt * car.speed) % car.lane.length;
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
  return { advance, fleets };
}

// Reserve the next few directed steps, including bends. Opposing walkers
// can pass, and identical departures use stable roster order to break ties.
export function queueWalkers<T extends Pedestrian>(walkers: Iterable<T>) {
  const held = new Set<T>();
  const steps = new Map<string, { walker: T; distance: number }>();
  for (const walker of walkers) {
    const { route, x, y } = walker;
    if (!route.length) continue;
    let distance = Math.hypot(route[0] - x, route[1] - y);
    for (let i = 0; i + 3 < route.length && distance < 32; i += 2) {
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

function holdLine<T extends Pedestrian>(group: { person: T; distance: number }[], stop: number, held: Set<T>, approach = 24) {
  group.sort((a, b) => a.distance - b.distance);
  for (const { person, distance } of group) {
    // Nobody stops in the middle of a crossing to wait for a seat.
    if (distance > 0 && distance <= stop && !zebras.some((z) => occupies(z, person.x, person.y)))
      held.add(person);
    stop = Math.max(approach, Math.min(distance, stop) + 22);
  }
}

// A shelter has two shared seats and one standing place beside the timetable.
// Collect by physical location, including passengers on different services.
// Keep overflow on its actual approach instead of drawing a pile at the pole.
export function queuePlatforms<T extends Pedestrian & { seated: boolean }>(
  arrivals: ReadonlyMap<T, readonly [number, number]>,
  held: Set<T>,
) {
  const groups = new Map<string, { standing: boolean; line: { person: T; distance: number }[] }>();
  for (const [person, [x, y]] of arrivals) {
    const key = x + ',' + y;
    const queue = groups.get(key) ?? { standing: false, line: [] };
    groups.set(key, queue);
    const { route } = person;
    if (!route.length) {
      if (!person.seated) queue.standing = true;
      continue;
    }
    const distance = Math.hypot(route[0] - person.x, route[1] - person.y) + 4 * (route.length - 2);
    queue.line.push({ person, distance });
  }
  // Leave the last stretch for one arrival at a time. Include the 16-unit
  // promenade turn, the timetable offset and a full sprite of clearance.
  for (const q of groups.values()) holdLine(q.line, q.standing ? 56 : 0, held, 56);
}
