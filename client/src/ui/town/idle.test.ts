import { expect, it } from 'vitest';
import { beachAt, beachDuration, nextAddress, sceneAt } from './idle';
import { lots } from './harbor';
import { repertoire } from './repertoire';
import { visitLength, staysOutside } from './excursions';
import { activityDuration } from './activities';
import { outdoors } from './outdoors';

it('cycles through every address with idle draws alone, deferring busy gates', () => {
  const sites = Object.keys(lots).filter((site) => site !== 'tower');
  const seen = new Set<string>();
  const busy = new Set(['cafe', 'redstreet']);
  for (let i = 0; i < sites.length; i++) {
    const site = nextAddress(sites, seen, busy, () => ((i * 37) % 100) / 100);
    expect(sites).toContain(site);
    expect(seen.has(site)).toBe(false);
    expect(busy.has(site)).toBe(i >= sites.length - 2);
    seen.add(site);
  }
  expect([...seen]).toEqual(expect.arrayContaining(['redstreet', 'cabaret', 'vice', 'zoo', 'beach']));
  expect(sites).toContain(nextAddress(sites, seen, busy, () => 0));
  expect(seen.size).toBe(0);
});

it('finishes each local cue across visits of the actual duration, even with its view closed', () => {
  const dedicated = new Set<string>([...outdoors, 'court', 'football', 'pingpong']);
  const catalog = repertoire();
  for (const site of new Set(catalog.map((row) => row[0]))) {
    expect(lots[site], site).toBeDefined();
    const count = catalog.filter((row) => row[0] === site).length;
    const duration = dedicated.has(site)
      ? activityDuration(site)
      : staysOutside(site)
        ? visitLength(site)
        : 24;
    const drawn = new Set<number>();
    for (let visit = 0; visit < count; visit++)
      for (let i = 0; i < duration; i += 0.1) {
        const phase = sceneAt(i, count, duration, visit);
        if (phase.elapsed > 7.5) drawn.add(phase.index);
      }
    expect(drawn.size, site).toBe(count);
  }
  expect([149, 151, 157, 164, 169].map((t) => beachAt(t, 7).action)).toEqual([
    'rest',
    'juice',
    'swim',
    'incident',
    'staff',
  ]);
  expect(beachAt(beachDuration - 1, 8).action).toBe('intervene');
  expect(activityDuration('beach')).toBe(beachDuration);
});
