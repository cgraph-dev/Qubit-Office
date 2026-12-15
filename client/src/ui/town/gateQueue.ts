import { cafeAisle } from './cafeTrip';
import { approachTime } from './excursions';

export const thresholdSeconds = 0.4;

export function throughDoor(w: { inside: string; entered: number; exitAt?: number; pause: number },
  site: string, clock: number, direct = false) {
  // A direct portal without a private approach fades back to the street
  // during the last step. Its indoor view must release the actor then.
  return w.inside === site && w.exitAt === undefined && clock - w.entered >= thresholdSeconds &&
    (!(direct || !approachTime(site)) || clock < w.pause - thresholdSeconds);
}

// The facade has three risers, each two vertical sprite pixels high.
// Reverse the same footfall sequence when stepping out onto the pavement.
export function stairPose(progress: number) {
  const phase = Math.max(0, Math.min(1, progress)) * 3;
  const tread = Math.floor(phase);
  const step = Math.min(1, (phase - tread) * 2);
  return {
    rise: 2 * (tread + step),
    frame: Math.floor(phase * 2) % 4,
    alpha: Math.min(1, 3 - phase),
  };
}

type Visitor = {
  destination: string;
  route: number[];
  outside: string;
  inside: string;
  entered?: number;
  coffee?: { leaving?: boolean };
  exitAt?: number;
  pause: number;
  leaveAt: number;
};

// Resolve the single-file path before sorting sprites by depth. The oldest
// departure gets through first. At equal priority the caller lists agents
// before background residents. Dropping a visitor cancels the claim next tick.
export function gateQueue<T extends Visitor>(
  visitors: readonly T[],
  clock: number,
  classic: boolean,
  quiet: boolean,
  activities: readonly string[],
  busy: Set<string>,
  full?: string,
) {
  const turns = new Map<string, T>();
  for (const p of visitors) {
    if (p.outside) busy.add(p.outside);
    if (!classic && p.inside && approachTime(p.inside)) {
      if (p.exitAt !== undefined || p.coffee?.leaving) {
        turns.set(p.inside, p);
        busy.add(p.inside);
      } else if (p.entered !== undefined && clock - p.entered < (p.coffee ? cafeAisle : thresholdSeconds)) {
        busy.add(p.inside);
      }
    }
  }
  for (const p of visitors) {
    if (p.route.length || (!quiet && p.leaveAt > clock)) continue;
    const departure = !classic && p.inside && clock >= p.pause && approachTime(p.inside);
    const site = departure ? p.inside : p.destination;
    if ((!departure && site === full) || !site || busy.has(site) || activities.includes(site)) continue;
    const first = turns.get(site);
    if (!first || (departure && (!first.inside || first.pause > p.pause))) turns.set(site, p);
  }
  // An exit starts before the first approaching visitor takes another step.
  for (const site of turns.keys()) busy.add(site);
  if (full) busy.add(full);
  return turns;
}

// Preserve the same tread when the destination changes on the steps. Do
// not restart a descent on every subsequent click in another district.
export function turnOnSteps(
  p: {entered: number; exitAt?: number; pause: number},
  now: number,
  entering: boolean,
  duration: number,
) {
  if (p.exitAt === undefined) {
    if (now - p.entered >= thresholdSeconds) return false;
    if (!entering) {
      p.exitAt = now - (thresholdSeconds - (now - p.entered));
      p.pause = now;
    }
  } else if (entering) {
    p.entered = now - Math.max(0, thresholdSeconds - (now - p.exitAt));
    p.pause = p.entered + duration;
    p.exitAt = undefined;
  }
  return true;
}
