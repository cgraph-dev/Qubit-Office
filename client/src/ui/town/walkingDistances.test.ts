import { expect, it } from 'vitest';
import { directions, lots } from './harbor';

it('keeps walks between every pair of doors connected and bounds detours in both directions', () => {
  const localLinks = new Set([
    'forest station', 'park station', 'station theatre', 'depot zoo',
    'castle cemetery', 'cemetery police', 'hall hotel', 'arcade cafe', 'beach prison', 'homes police', 'cafe restaurant',
  ]);
  const ids = Object.keys(lots).sort();
  for (const from of ids) {
    const [x, y] = lots[from];
    for (const to of ids) {
      if (from === to) continue;
      const [u, v] = lots[to];
      const route = directions(x, y, u, v);
      const label = from + ' → ' + to;
      expect(route.slice(-2), label).toEqual([u, v]);
      let distance = 0;
      for (let i = 0; i < route.length; i += 2) {
        distance += Math.hypot(route[i] - (i ? route[i - 2] : x), route[i + 1] - (i ? route[i - 1] : y));
      }
      const local = localLinks.has([from, to].sort().join(' '));
      expect(distance / Math.hypot(u - x, v - y), label).toBeLessThan(local ? 2.6 : 4);
    }
  }
});
