// Track and curb coordinates use the half-size harbor artwork grid.
// The lead carriage stops at both platforms, then clears the portal before looping.
export const railLines = [
  { code: 'T1', origin: 10, y: 308, period: 24, stops: [[108,292,'station'],[256,292,'theatre']] },
  { code: 'R1', origin: 765, y: 135, period: 18, stops: [[824,116,'suburb'],[940,156,'police']] },
] as const;
const speed = 42;
const dwell = 2;
const ramp = .75;
function callsFor(track: typeof railLines[number]) {
  const first = track.stops[0][0] - track.origin;
  const last = track.stops[1][0] - track.origin;
  const departure = first / speed + ramp / 2 + dwell;
  return { first, last, departure, arrival: departure + (last - first) / speed + ramp };
}
export const railCalls = railLines.map(callsFor);

export function trainAt(line: number, clock: number) {
  const { period } = railLines[line];
  const { first, last, departure, arrival } = railCalls[line];
  const time = ((clock % period) + period) % period;
  const run = (s: number) => speed * (s < ramp ? s*s / (2*ramp) : s - ramp/2);
  const leaving = time - departure;
  const approaching = arrival - time;
  let index: number;
  if (leaving < -dwell) index = first - run(-dwell - leaving);
  else if (leaving < 0) index = first;
  else if (approaching < -dwell) index = last + run(-approaching - dwell);
  else if (approaching < 0) index = last;
  else index = leaving < approaching ? first + run(leaving) : last - run(approaching);
  const stopped = (leaving >= -dwell && leaving < 0) || (approaching <= 0 && approaching > -dwell);
  return { index: Math.round(index), stopped };
}
