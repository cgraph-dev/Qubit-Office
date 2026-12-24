import { intention, prepare } from './errands';
import { connectedWalk } from './journeys';

type Lots = Record<string, readonly number[]>;
type Directions = Parameters<typeof connectedWalk>[0];

// Claim the destination at dispatch, not at arrival. A colleague always gets
// priority over local scenery. Only choose routes that actually reach a gate.
export function residentTrip(lots: Lots, find: Directions, x: number, y: number,
  seed: number, visits: number, recent: readonly string[], claimed: ReadonlySet<string>,
  busy: ReadonlySet<string>, preferred?: string, preference?: (site:string)=>number) {
  const candidates = Object.keys(lots).filter(site => !claimed.has(site));
  const order = candidates.map((site, i) => {
    const [tx, ty] = lots[site];
    // Pick among nearby streets, varying the radius on every departure.
    const jitter = (Math.imul(seed + visits * 113 + i, 2654435761) >>> 0) / 4294967296;
    if (site === preferred) return {site, tx, ty, rank: -1};
    const cost = Math.hypot(tx - x, ty - y) + 600 * jitter;
    return { site, tx, ty, rank: (busy.has(site) ? 100000 : 0) +
      (recent.lastIndexOf(site) + 1) * 10000 + cost / (preference?.(site) ?? 1) };
  });
  for (const {site, tx, ty} of order.sort((a,b) => a.rank - b.rank)) {
    const route = connectedWalk(find, x, y, tx, ty);
    if (route?.length) return {site, route};
  }
}

type Traveler = {
  person: {x:number; y:number; visits:number; seed:number; pause:number; inside:string; outside:string; route:number[]};
  target:string;
  recent:string[];
};

export function dispatchResidents(people: Traveler[], lots: Lots, find: Directions, clock: number, busy: Set<string>, hour = 12, preference?: (person:Traveler["person"]) => (site:string)=>number,
  vacantSince?: Map<string,number>) {
  const ready = people.filter(({person:p}) => !p.route.length && clock >= p.pause);
  if (!ready.length) return;
  const sites = Object.keys(lots);
  const full = people.length === sites.length;
  if (full && ready.length === 1) return;
  if (full && ready.length < 5 && ready.every(l => clock - l.person.pause < 6)) return;
  // Only track empty stops. An inbound traveler already reserves a gate.
  const overdue: string[] = [];
  if (vacantSince) {
    const occupied = new Set(people.map(l => l.target));
    for (const site of sites) {
      if (occupied.has(site) || busy.has(site)) vacantSince.delete(site);
      else if (!vacantSince.has(site)) vacantSince.set(site, clock);
      else if (clock - vacantSince.get(site)! >= 90) overdue.push(site);
    }
    overdue.sort((a,b) => vacantSince.get(a)! - vacantSince.get(b)!);
  }
  // Wait briefly for a third candidate rather than bouncing the same pair between gates.
  if (ready.length === 2 && full &&
      ready.some((l,i) => l.recent.includes(ready[1-i].target)) &&
      ready.every(l => clock - l.person.pause < 12)) return;
  const claimed = new Set(people.filter(l => !ready.includes(l)).map(l => l.target));
  ready.sort((a,b) => a.person.pause - b.person.pause);
  while (ready.length) {
    const local = ready.shift()!;
    const p = local.person;
    // Keep an exit for the last walker instead of leaving them at a gate
    // someone else is approaching.
    const lastGate = full && ready.length === 1 && !claimed.has(ready[0].target) ? ready[0].target : undefined;
    const plan = intention(local.target,p.seed,p.visits,hour);
    const goal = plan && !busy.has(plan[1]) && !local.recent.includes(plan[1]) ? plan[1] : undefined;
    const idle = overdue.find(site => !claimed.has(site) && !local.recent.includes(site));
    const trip = residentTrip(lots, find, p.x, p.y, p.seed, p.visits, local.recent, claimed, busy, lastGate ?? idle ?? goal, preference?.(p));
    if (!trip) continue;
    claimed.add(trip.site);
    vacantSince?.delete(trip.site);
    p.inside = p.outside = '';
    prepare(trip.route,local.target,trip.site,clock);
    local.target = trip.site;
    p.route = trip.route;
    local.recent.push(trip.site);
    if (local.recent.length > 6) local.recent.shift();
  }
}
