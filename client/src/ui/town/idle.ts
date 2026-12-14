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

export function nextAddress(sites: string[], seen: Set<string>, busy: Set<string>, random: () => number) {
  let pool = sites.filter((site) => !seen.has(site));
  if (!pool.length) {
    seen.clear();
    pool = sites;
  }
  const free = pool.filter((site) => !busy.has(site));
  if (free.length) pool = free;
  const kind = (site: string) => kinds.get(site) ?? 'phone';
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
export const beachDuration = 30;
export function beachAt(age: number, seed: number) {
  if (age < 6) return { action: 'rest', elapsed: age } as const;
  if (age < 12) return { action: 'juice', elapsed: age - 6 } as const;
  if (age < 19) return { action: 'swim', elapsed: age - 12 } as const;
  if (age < 23) return { action: 'incident', elapsed: age - 19 } as const;
  return { action: seed % 2 ? 'staff' : 'intervene', elapsed: age - 23 } as const;
}
