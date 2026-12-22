// The citywide tram is a continuous loop linking the central station,
// civic downtown, airport forecourt and beach promenade. Stop coordinates are
// authored in the same half-scale map units used by the walking graph.
export const throughTramStops = [
  [108, 292, 'station'],
  [532, 260, 'hall'],
  [3284, 128, 'airport'],
  [3576, 1080, 'beach'],
] as const;

type Point = { x: number; y: number; angle: number };
const route = throughTramStops.map(([x, y]) => ({ x, y }));
export const throughTramRoute = route.map(point => ({ ...point }));
const speed = 54;
const dwell = 2;

const legLengths = route.map((p, i) => {
  const next = route[(i + 1) % route.length];
  return Math.hypot(next.x - p.x, next.y - p.y);
});
export const throughTramPeriod = legLengths.reduce((sum, length) => sum + length / speed + dwell, 0);
export const throughTramCalls = throughTramStops.map((_, stop) => {
  let departure = 0;
  for (let i = 0; i < stop; i++) departure += legLengths[i] / speed + dwell;
  return { stop, departure, duration: legLengths[stop] / speed };
});

export function throughTramTravel(from: number, to: number) {
  let duration = 0;
  for (let stop = from; stop !== to; stop = (stop + 1) % route.length) {
    duration += legLengths[stop] / speed + dwell;
  }
  return Math.max(0, duration - dwell);
}

export function throughTramAt(clock: number): Point {
  let time = ((clock % throughTramPeriod) + throughTramPeriod) % throughTramPeriod;
  for (let i = 0; i < route.length; i++) {
    const start = route[i];
    const next = route[(i + 1) % route.length];
    const travel = legLengths[i] / speed;
    if (time <= dwell) return { x: start.x, y: start.y, angle: Math.atan2(next.y - start.y, next.x - start.x) };
    time -= dwell;
    if (time <= travel) {
      const progress = time / travel;
      return {
        x: start.x + (next.x - start.x) * progress,
        y: start.y + (next.y - start.y) * progress,
        angle: Math.atan2(next.y - start.y, next.x - start.x),
      };
    }
    time -= travel;
  }
  const last = route.at(-1)!;
  const first = route[0];
  return { x: last.x, y: last.y, angle: Math.atan2(first.y - last.y, first.x - last.x) };
}
