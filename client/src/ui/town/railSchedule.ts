// Track and curb coordinates use the half-size harbor artwork grid.
// Each run starts beyond a portal. The whole consist clears the other
// portal before it can return, so there is never a reversal in the open.
export const railLines = [
  { code: 'T1', origin: 10, y: 308, period: 36, eastEntry: 472, cars: 2,
    stops: [[108,292,'station'],[256,292,'theatre']] },
  { code: 'R1', origin: 765, y: 135, period: 30, eastEntry: 224, cars: 5,
    stops: [[824,116,'suburb'],[940,156,'police']] },
] as const;
export type RailNode = { id: string; x: number; y: number; line: string; site?: string };
export type RailEdge = { from: string; to: string; alternate?: boolean };

// Every line has a protected bypass track. A closure removes a platform from
// service, while the consist remains connected through the alternate alignment.
export const railNodes: readonly RailNode[] = [
  { id: 'T1:station', x: 108, y: 292, line: 'T1', site: 'station' },
  { id: 'T1:civic', x: 180, y: 292, line: 'T1' },
  { id: 'T1:theatre', x: 256, y: 292, line: 'T1', site: 'theatre' },
  { id: 'T1:alt-west', x: 180, y: 324, line: 'T1' },
  { id: 'T1:alt-east', x: 256, y: 324, line: 'T1' },
  { id: 'R1:suburb', x: 824, y: 116, line: 'R1', site: 'suburb' },
  { id: 'R1:civic', x: 882, y: 136, line: 'R1' },
  { id: 'R1:police', x: 940, y: 156, line: 'R1', site: 'police' },
  { id: 'R1:alt-west', x: 882, y: 180, line: 'R1' },
  { id: 'R1:alt-east', x: 940, y: 200, line: 'R1' },
] as const;
export const railEdges: readonly RailEdge[] = [
  { from: 'T1:station', to: 'T1:civic' }, { from: 'T1:civic', to: 'T1:theatre' },
  { from: 'T1:station', to: 'T1:alt-west', alternate: true },
  { from: 'T1:alt-west', to: 'T1:alt-east', alternate: true },
  { from: 'T1:alt-east', to: 'T1:theatre', alternate: true },
  { from: 'R1:suburb', to: 'R1:civic' }, { from: 'R1:civic', to: 'R1:police' },
  { from: 'R1:suburb', to: 'R1:alt-west', alternate: true },
  { from: 'R1:alt-west', to: 'R1:alt-east', alternate: true },
  { from: 'R1:alt-east', to: 'R1:police', alternate: true },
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

function railPath(line: string, from: string, to: string, preferAlternate: boolean) {
  const nodes = railNodes.filter(node => node.line === line);
  const byId = new Map(nodes.map(node => [node.id, node]));
  const queue = [{ id: from, distance: 0, path: [from], alternate: false }];
  const best = new Map<string, number>();
  while (queue.length) {
    queue.sort((a, b) => a.distance - b.distance || a.path.join().localeCompare(b.path.join()));
    const current = queue.shift()!;
    if (current.id === to) return { nodes: current.path.map(id => byId.get(id)!), alternate: current.alternate };
    if (best.has(current.id) && best.get(current.id)! <= current.distance) continue;
    best.set(current.id, current.distance);
    for (const edge of railEdges) {
      if (edge.from !== current.id || (preferAlternate !== Boolean(edge.alternate) && preferAlternate)) continue;
      const target = byId.get(edge.to);
      if (!target) continue;
      const previous = byId.get(current.id)!;
      queue.push({
        id: edge.to,
        distance: current.distance + Math.hypot(target.x - previous.x, target.y - previous.y),
        path: [...current.path, edge.to],
        alternate: current.alternate || Boolean(edge.alternate),
      });
    }
  }
  return { nodes: [], alternate: false };
}

/** Return the connected topology used by a line, bypassing closed platforms. */
export function railReroute(line: number) {
  const track = railLines[line];
  const stops = track.stops.filter(([, , site]) => !closedRailStops.has(`${track.code}:${site}`));
  const bypassed = track.stops.length - stops.length;
  const start = `${track.code}:${track.stops[0][2]}`;
  const end = `${track.code}:${track.stops[1][2]}`;
  const topology = railPath(track.code, start, end, bypassed > 0);
  return {
    code: track.code,
    stops,
    bypassed,
    alternateTrack: bypassed > 0 && topology.alternate,
    path: topology.nodes.map(node => [node.x, node.y] as const),
  };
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
  // Only move the doors during a real dwell. Approach and departure
  // have opposite time origins, including the return service.
  const elapsed = leaving < 0 ? dwell + leaving : -approaching;
  const fraction = stopped ? Math.min(1,elapsed/.22,(dwell-elapsed)/.22) : 0;
  const opening = fraction*fraction*(3-2*fraction);
  return { index: Math.round(index), stopped, dir, opening };
}

// Centres of the twin waiting bays between the two T1 boarding points.
export const waitingBays = [206,314] as const;

// T1 and the zebra south of it form one crossing. There is no waiting
// island between them. Give a walker at 39 world units/s time to clear
// all 104 units before either end of the consist reaches the deck.
export const stationCrossing = {
  x: railLines[0].stops[0][0], track: railLines[0].y,
  north: railLines[0].stops[0][1], south: 344,
};
export function stationWarning(t:number) {
  const {index,dir}=trainAt(0,t);
  const ahead=dir*(stationCrossing.x-railLines[0].origin-index);
  const clearance=17+6; // half carriage plus half crossing
  // The return train disappears west of the portal before the next
  // outbound spawn. Cover departures straddling that clock boundary.
  const period=railLines[0].period;
  const phase=((t%period)+period)%period;
  if(period-phase+(stationCrossing.x-railLines[0].origin-clearance)/speed<=3.25)return true;
  return ahead>=-clearance-34*(railLines[0].cars-1) && ahead<=clearance+speed*3.25;
}
export function entersStationCrossing(p:{x:number;y:number;route:number[]}) {
  const {x,north,south}=stationCrossing;
  if(Math.abs(p.x-2*x)>8 || Math.abs(p.route[0]-2*x)>8)return false;
  return (p.y<=2*north && p.route[1]>2*north) ||
    (p.y>=2*south && p.route[1]<2*south);
}
