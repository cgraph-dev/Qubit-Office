// Occupancy is derived from the current roster, with no pending callbacks.
// A walker keeps its destination until actually admitted at the entrance.
export type Activity = { id: string; partner?: string; joined?: number; start: number; bench?: number };
export function hasBench(site: string) {
  return ['garden', 'farm', 'park', 'court', 'football'].includes(site);
}
export function activityDuration(site: string) {
  return hasBench(site) || site === 'marina' ? 12 : 6;
}
export function canJoin(site: string, match: Activity, clock: number) {
  if (match.partner) return false;
  const window =
    site === 'court' || site === 'football'
      ? 5
      : hasBench(site)
        ? 2
        : site === 'beach' || site === 'pingpong'
          ? 0.75
          : 0;
  return clock - match.start < window;
}

type Arrival = { destination: string; route: number[]; x: number; y: number };

export function admitVisitors(
  site: string,
  x: number,
  y: number,
  clock: number,
  walkers: ReadonlyMap<string, Arrival>,
  playing: Map<string, Activity>,
  nextBench: () => number,
) {
  let game = playing.get(site);
  if (game && !canJoin(site, game, clock)) return;
  for (const [id, person] of walkers) {
    if (person.destination !== site || person.route.length || person.x !== x || person.y !== y) continue;
    if (!game) {
      game = { id, start: clock, bench: hasBench(site) ? nextBench() : undefined };
      playing.set(site, game);
    } else {
      game.partner = id;
      game.joined = clock;
    }
    person.destination = '';
    if (!canJoin(site, game, clock)) break;
  }
}
