import { expect, it } from 'vitest';
import { lots, routeBetween } from './harbor';

const sampleSites = ['hall','hotel','hospital','police','farm','garden','park','beach','airport','zoo'] as const;

it('snaps arbitrary world origins to the protected walking network', () => {
  for (let i = 0; i < sampleSites.length - 1; i++) {
    const a = lots[sampleSites[i]], b = lots[sampleSites[i + 1]];
    for (const bike of [false, true]) {
      const route = routeBetween({ x: a[0] + 3, y: a[1] + 2 }, { x: b[0] - 3, y: b[1] - 2 }, bike);
      expect(route, `${sampleSites[i]} -> ${sampleSites[i + 1]} bike=${bike}`).not.toBeNull();
      expect(route!.bike).toBe(bike);
      expect(route!.path.slice(-2)).toEqual([route!.end.x, route!.end.y]);
      expect(route!.start.x % 8).toBe(0);
      expect(Math.abs(route!.start.y % 8)).toBe(0);
    }
  }
});

it('rejects origins that are outside the protected city grid', () => {
  expect(routeBetween({ x: -10000, y: -10000 }, { x: lots.hall[0], y: lots.hall[1] })).toBeNull();
});
