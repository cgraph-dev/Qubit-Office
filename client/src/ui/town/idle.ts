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
export function sceneAt(age: number, count: number, duration: number) {
  const span = Math.min(9, duration / Math.max(1, count));
  return { index: Math.floor(age / span) % Math.max(1, count), elapsed: age % span };
}
export const beachDuration = 30;
export function beachAt(age: number, seed: number) {
  if (age < 6) return { action: 'rest', elapsed: age } as const;
  if (age < 12) return { action: 'juice', elapsed: age - 6 } as const;
  if (age < 19) return { action: 'swim', elapsed: age - 12 } as const;
  if (age < 23) return { action: 'incident', elapsed: age - 19 } as const;
  return { action: seed % 2 ? 'staff' : 'intervene', elapsed: age - 23 } as const;
}
