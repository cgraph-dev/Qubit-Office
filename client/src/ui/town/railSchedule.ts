// Track and curb coordinates use the half-size harbor artwork grid.
// Each run starts beyond a portal. The whole consist clears the other
// portal before it can return, so there is never a reversal in the open.
export const railLines = [
  { code: 'T1', origin: 10, y: 308, period: 36, eastEntry: 472, cars: 2,
    stops: [[108,292,'station'],[256,292,'theatre']] },
  { code: 'R1', origin: 765, y: 135, period: 30, eastEntry: 224, cars: 5,
    stops: [[824,116,'suburb'],[940,156,'police']] },
] as const;
const speed = 42;
const dwell = 2;
const ramp = .75;
function callsFor(track: typeof railLines[number], reverse: boolean) {
  const first = track.stops[reverse ? 1 : 0][0] - track.origin;
  const last = track.stops[reverse ? 0 : 1][0] - track.origin;
  const approach = reverse ? track.eastEntry - first : first;
  const departure = (reverse ? track.period / 2 : 0) + approach / speed + ramp / 2 + dwell;
  return { first, last, departure, arrival: departure + Math.abs(last - first) / speed + ramp };
}
export const railCalls = railLines.map(track => [callsFor(track, false), callsFor(track, true)]);

let closedRailStops = new Set<string>();
export function railClosurePlanner() {
  return (closed: readonly { x: number; y: number }[]) => {
    const next = new Set<string>();
    for (const track of railLines) {
      for (const [x, y, site] of track.stops) {
        if (closed.some(point => Math.hypot(point.x - x, point.y - y) < 24)) next.add(`${track.code}:${site}`);
      }
    }
    return () => { closedRailStops = next; };
  };
}
export function railStopClosed(code: string, site: string) {
  return closedRailStops.has(`${code}:${site}`);
}

/** Return the active stop sequence for a line, bypassing a closed platform. */
export function railReroute(line: number) {
  const track = railLines[line];
  const stops = track.stops.filter(([, , site]) => !closedRailStops.has(`${track.code}:${site}`));
  return { code: track.code, stops, bypassed: track.stops.length - stops.length };
}

export function trainAt(line: number, clock: number) {
  const { period } = railLines[line];
  const time = ((clock % period) + period) % period;
  const reverse = time >= period / 2;
  const dir = reverse ? -1 : 1;
  const { first, last, departure, arrival } = railCalls[line][Number(reverse)];
  const run = (s: number) => dir * speed * (s < ramp ? s*s / (2*ramp) : s - ramp/2);
  const leaving = time - departure;
  const approaching = arrival - time;
  let index: number;
  if (leaving < -dwell) index = first - run(-dwell - leaving);
  else if (leaving < 0) index = first;
  else if (approaching < -dwell) index = last + run(-approaching - dwell);
  else if (approaching < 0) index = last;
  else index = leaving < approaching ? first + run(leaving) : last - run(approaching);
  const closed = railReroute(line).bypassed > 0;
  const stopped = !closed && ((leaving >= -dwell && leaving < 0) || (approaching <= 0 && approaching > -dwell));
  return { index: Math.round(index), stopped, dir };
}
