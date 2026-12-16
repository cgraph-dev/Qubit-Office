import { IDLE_WEIGHTS, pickIdleActivity, type IdleActivity } from '../../world/sim/behavior';

// A colleague keeps the Office preference distribution. Each draw uses only
// available kinds and visits every address once before starting another tour.
const interests: Partial<Record<IdleActivity, string>> = {
  coffee: 'cafe restaurant hotel',
  water: 'pool beach marina',
  lounge: 'park garden homes suburb island trailers',
  pingpong: 'court football pingpong',
  talk: 'square hall borough redstreet cabaret vice alley',
  window: 'airport station port fire depot',
  shelf: 'school tech bank exchange brokerage studio',
  stretch: 'forest cave dungeon castle cemetery',
  arcade: 'arcade theatre cinema',
  snack: 'farm market zoo',
};
const kinds = new Map(
  Object.entries(interests).flatMap(([kind, list]) =>
    list.split(' ').map((site) => [site, kind as IdleActivity] as const),
  ),
);

export function nextAddress(sites: string[], seen: Set<string>, busy: Set<string>, random: () => number,
  schedule?: { hour: number; minutes: number; preference?: (site:string)=>number; distance: (site: string) => number }) {
  let pool = sites.filter((site) => !seen.has(site));
  if (!pool.length) {
    seen.clear();
    pool = sites;
  }
  const free = pool.filter((site) => !busy.has(site));
  if (free.length) pool = free;
  const kind = (site: string) => kinds.get(site) ?? 'phone';
  // Local quarter-hour breaks are a simulation, never a provider deadline.
  // Weight only unvisited free gates, so every address still gets a turn.
  if (schedule && pool.length) {
    const { hour, minutes, distance } = schedule;
    const preferred = (hour < 6 || hour >= 22 ? 'castle hotel homes'
      : hour < 11 ? 'cafe farm park garden'
      : hour < 14 ? 'market cafe restaurant'
      : hour < 18 ? 'beach court football zoo'
      : 'cinema theatre restaurant').split(' ');
    const weights = pool.map(site => (IDLE_WEIGHTS[kind(site)] || 1) *
      (schedule.preference?.(site) ?? (preferred.includes(site) ? 3 : 1)) / (1 + distance(site) / (Math.max(1, minutes) * 80)));
    let draw = random() * weights.reduce((sum, n) => sum + n, 0);
    return pool.find((_, i) => (draw -= weights[i]) < 0) ?? pool[pool.length - 1];
  }
  const available = new Set(pool.map(kind));
  const options = Object.fromEntries(
    Object.keys(IDLE_WEIGHTS).map((k) => [k, available.has(k as IdleActivity)]),
  );
  const choice = pickIdleActivity(random, options);
  const matches = pool.filter((site) => kind(site) === choice);
  return matches[Math.floor(random() * matches.length)];
}

// Simulation seconds since arrival, independent of which pane is visible.
export function sceneAt(age: number, count: number, duration: number, visit = 0) {
  // A full routine needs an approach, an exchange and a walk back. A short
  // stop carries the next routine over to the next visit instead of cutting
  // the exchange off mid-sentence. Divide longer visits without a partial lap.
  const length = Math.max(1, duration);
  const slots = Math.max(1, Math.floor(length / 8));
  const progress = Math.max(0, Math.min(1, age / length)) * slots;
  const slot = Math.min(slots - 1, Math.floor(progress));
  return {
    index: (slot + visit) % Math.max(1, count),
    elapsed: (progress - slot) * 8,
  };
}
export const volleyDuration = 150;
export const beachDuration = volleyDuration + 24;
export const beachClock = (age: number) => Math.max(0, age - volleyDuration + 6);
export function beachAt(age: number, seed: number) {
  age = beachClock(age);
  if (age < 6) return { action: 'rest', elapsed: age } as const;
  if (age < 12) return { action: 'juice', elapsed: age - 6 } as const;
  if (age < 19) return { action: 'swim', elapsed: age - 12 } as const;
  if (age < 23) return { action: 'incident', elapsed: age - 19 } as const;
  return { action: seed % 2 ? 'staff' : 'intervene', elapsed: age - 23 } as const;
}
