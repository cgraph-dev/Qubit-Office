import {heatDuration} from './swimHeat';
import { breakAt, courtVisit, isCourt, parkSet } from './match';
import { beachDuration } from './idle';
// Occupancy is derived from the current roster, with no pending callbacks.
// A walker keeps its destination until actually admitted at the entrance.
export type Activity = {
  id: string;
  partner?: string;
  joined?: number;
  soloSide?: -1 | 1;
  start: number;
  bench?: number;
};
export function hasBench(site: string) {
  return ['garden', 'farm', 'park', 'court', 'football'].includes(site);
}
// Separate turns prevent a busy park from skipping every other bench at the farm.
export function benchRotation() {
  const turns = new Map<string, number>();
  return (site: string) => {
    const current = turns.get(site) ?? 0;
    turns.set(site, current + 1);
    return current;
  };
}

export function activityDuration(site: string) {
  if (site === 'pool') return heatDuration;
  if (site === 'park') return breakAt(site) + 6;
  if (site === 'beach') return beachDuration;
  if (isCourt(site)) return courtVisit;
  return hasBench(site) || site === 'marina' ? 12 : 6;
}
export function canJoin(site: string, match: Activity, clock: number) {
  if (match.partner || match.soloSide) return false;
  if (site === 'park') return clock - match.start < parkSet;
  const window =
    site === 'court' || site === 'football'
      ? 5
      : hasBench(site)
        ? 2
        : site === 'beach' || site === 'pingpong'
          // The second player must walk the last four cells after the first
          // clears the gate, including at the slower hidden-map cadence.
          ? 1.4
          : 0;
  return clock - match.start < window;
}

// A redirect and a return to work release the same slot. A remaining
// visitor keeps their own path and bench seat until this round ends.
export function releaseVisitor(playing: Map<string, Activity>, id: string) {
  for (const [site, game] of playing) {
    if (game.partner === id) {
      game.partner = undefined;
      game.soloSide = -1;
    } else if (game.id === id) {
      if (!game.partner) playing.delete(site);
      else {
        game.id = game.partner;
        game.partner = undefined;
        game.soloSide = 1;
      }
    }
  }
}

type Arrival = { destination: string; route: number[]; x: number; y: number };

export function admitVisitors(
  site: string,
  x: number,
  y: number,
  clock: number,
  walkers: ReadonlyMap<string, Arrival>,
  playing: Map<string, Activity>,
  nextBench: (site: string) => number,
) {
  let game = playing.get(site);
  if (game && !canJoin(site, game, clock)) return;
  for (const [id, person] of walkers) {
    if (person.destination !== site || person.route.length || person.x !== x || person.y !== y) continue;
    if (!game) {
      game = { id, start: clock, bench: hasBench(site) ? nextBench(site) : undefined };
      playing.set(site, game);
    } else {
      game.partner = id;
      game.joined = clock;
    }
    person.destination = '';
    if (!canJoin(site, game, clock)) break;
  }
}
