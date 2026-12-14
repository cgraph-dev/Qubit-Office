import { approachTime } from './excursions';

type Visitor = {
  destination: string;
  route: number[];
  outside: string;
  inside: string;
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
  for (const p of visitors) if (p.outside) busy.add(p.outside);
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
