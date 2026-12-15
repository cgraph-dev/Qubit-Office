import { it, expect } from 'vitest';
import { closest, pavementFor, plans, reach, stride } from './walkways';

it.each(Object.keys(plans))('connects each strip to the entrance in %s', (site) => {
  const tiles = pavementFor(site);
  const entry = closest(tiles, 192, site === 'desks' || site === 'deck' ? 326 : 214);
  expect(tiles.has(entry)).toBe(true);
  const reachable = reach(tiles, entry);
  expect([...tiles].filter((n) => !reachable.has(n))).toEqual([]);
  for (const n of tiles) {
    expect(n % stride).toBeGreaterThan(0);
    expect(n).toBeLessThan(stride * (site === 'desks' || site === 'deck' ? 84 : 56));
  }
});
