import { drivingLine } from './driving';
import { east, vehicleRoutes, west } from './geography';
import { traceStreet } from './pavement';

export const services = ['bus', 'taxi', 'sedan', 'hatch'] as const;
export type Service = (typeof services)[number];
export type Journey = {
  line: number;
  from: number;
  to: number;
  service: Service;
  destination: string;
  departure?: number;
  arrival?: number;
  vehicle?: number;
};

// Run against the one-way ambient fleets in the free lane. Join the two
// halves of the waterfront at ground level, bypassing their turning bays.
type Stop = readonly [number, number, string];
export const lines: { path: string; stops: Stop[] }[] = [
  {
    path: west + ' H558 ' + east.slice('M558 537 '.length) + ' H510',
    stops: [
      [168, 344, 'station'], [204, 472, 'zoo'], [460, 600, 'port'],
      [684, 632, 'marina'], [780, 600, 'tower'], [912, 632, 'tech'],
      [704, 412, 'exchange'], [604, 524, 'market'], [448, 524, 'restaurant'],
    ],
  },
  {
    path: vehicleRoutes[1].slice(0, -1),
    stops: [
      [568, 120, 'school'], [712, 224, 'suburb'], [568, 304, 'hall'],
      [692, 324, 'hotel'], [852, 284, 'hospital'], [996, 304, 'police'],
    ],
  },
  {
    path: 'M1284 396 H1584 Q1608 396 1608 372 V189 Q1608 165 1584 165 H1348 Q1324 165 1324 189 ' +
      'V286 Q1324 316 1312 328 L1284 356 Q1260 380 1260 410 V565 Q1260 605 1220 605 ' +
      'H1004 Q982 605 998 582 L1018 560 Q1034 535 1052 535 H1116 Q1136 535 1136 555 ' +
      'V585 Q1136 605 1156 605 H1220 Q1260 605 1260 565 V420 Q1260 396 1284 396',
    stops: [[1144, 624, 'prison'], [1000, 556, 'arcade'], [1400, 416, 'farm'], [1520, 416, 'garden'], [1576, 276, 'airport'], [1352, 252, 'cave']],
  },
  {
    path: 'M1632 368 Q1608 368 1608 344 V189 Q1608 165 1632 165 H1976 Q2000 165 2000 189 V344 Q2000 368 1976 368 H1632',
    stops: [[1720, 148, 'airport'], [1920, 148, 'studio'], [1932, 344, 'base'], [1680, 344, 'trailers']],
  },
  {
    path: 'M1632 368 H2256 Q2284 368 2284 396 V534 Q2284 600 2218 600 H1648 Q1608 600 1608 560 V392 Q1608 368 1632 368',
    stops: [
      [1728, 576, 'borough'], [1868, 576, 'island'], [2056, 576, 'cabaret'],
      [2208, 576, 'alley'], [2204, 344, 'cinema'], [2076, 344, 'studio'],
      [1932, 344, 'base'], [1680, 344, 'trailers'],
    ],
  },
];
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
  const lane = drivingLine(points, 0, true).reverse();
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

export function planRide(x: number, y: number, service: Service, seed: number): Journey {
  let line = 0, from = 0, nearest = Infinity;
  lines.forEach(({ stops }, i) => stops.forEach(([a, b], j) => {
    const distance = Math.hypot(x - a * 2, y - b * 2);
    if (distance < nearest) { nearest = distance; line = i; from = j; }
  }));
  const { calls } = timetable(line);
  const start = calls.findIndex((call) => call.stop === from);
  const to = calls[(start + 1 + (seed >>> 0) % Math.min(3, calls.length - 1)) % calls.length].stop;
  return { line, from, to, service, destination: lines[line].stops[to][2] };
}
export function platform(j: Journey, arrival = false) {
  const [x, y] = lines[j.line].stops[arrival ? j.to : j.from];
  return [2 * x, 2 * y] as const;
}
export function reserveDeparture(j: Journey, now: number, others: Iterable<Journey>) {
  const { calls, interval, count, period } = timetable(j.line);
  const start = calls.find(c => c.stop === j.from)!.departure;
  const end = calls.find(c => c.stop === j.to)!.departure;
  const duration = (end - start + period) % period - dwell;
  const reserved = [...others].filter(other => other !== j && other.line === j.line);
  let slot = Math.ceil((now + 1.25 - start) / interval);
  for (;; slot++) {
    const departure = start + slot * interval;
    const vehicle = (slot % count + count) % count;
    if (reserved.some(o => o.vehicle === vehicle && o.arrival! > departure && o.departure! < departure + duration)) continue;
    j.vehicle = vehicle;
    j.departure = departure;
    j.arrival = departure + duration;
    return;
  }
}
export function vehicleAt(line: number, now: number, vehicle: number) {
  const { calls, period, interval, lane } = timetable(line);
  const time = ((now - vehicle * interval) % period + period) % period;
  const call = calls.findLast(c => c.departure <= time)!;
  // One second to accelerate and brake. Hold the exact kerb position while boarding.
  const t = Math.min(time - call.departure, call.duration);
  const left = call.duration - t;
  const travel = t < 1 ? t*t/2 : left < 1 ? call.duration - 1 - left*left/2 : t - 0.5;
  const index = (call.at + Math.round(travel * speed)) % lane.length;
  const { x, y, angle } = lane[index];
  return { x: 2*x, y: 2*y, angle, braking: left < 1, index };
}
export function journeyPhase(j: Journey, now: number) {
  if (j.departure === undefined) return 'walking';
  if (now < j.departure) return 'waiting';
  return now < j.arrival! ? 'riding' : 'arrived';
}
