import { expect, it } from 'vitest';
import { expedition, patrol, vaultPath } from './vaultRoute';
import { secondPhase } from './guardianTurns';
import { gems, restorePack } from './relics';

it.each([true, false])(
  'enters phase two before a single chest stop and a return to the lanterns (%s)',
  (dragon) => {
    const seed = dragon ? 1 : 2;
    const path = vaultPath(seed);
    const frames = Array.from({ length: 151 }, (_, i) => expedition(dragon, i / 10));
    expect(frames.some((f) => secondPhase(f.state))).toBe(true);
    const index = frames.findIndex((f) => f.collected);
    expect(index).toBeGreaterThan(0);
    expect(frames.slice(index).every((f) => f.collected)).toBe(true);
    expect(patrol(path, index / 10, frames[index].after, true)).toMatchObject({
      x: 192,
      y: 100,
      moving: false,
    });
    expect(patrol(path, 15, frames[150].after, true)).toMatchObject({ x: 192, y: 194, moving: false });
  },
);
it('keeps the path inside the central aisle, including retreat without loot', () => {
  for (const seed of [-1, 0, 1, 2, 2147483647]) {
    const path = vaultPath(seed);
    for (let i = 0; i < 60; i++) {
      const point = patrol(path, i / 10, i / 10 - 3, false);
      expect(point.x).toBeGreaterThan(156);
      expect(point.x).toBeLessThan(228);
      expect(point.y).toBeGreaterThanOrEqual(142);
    }
  }
});
it('recovers invalid saves without inventing gems or allowing a negative balance', () => {
  const valid = { version: 1, crystal: 1, stone: 2, plume: true };
  expect(gems(restorePack(JSON.stringify(valid)))).toBe(5);
  for (const bad of [
    '{',
    null,
    ...[{ stone: -1 }, { crystal: 0 }, { stone: 1.2 }, { version: 2 }, { plume: 'yes' }].map((p) =>
      JSON.stringify({ ...valid, ...p }),
    ),
  ]) {
    expect(restorePack(bad)).toEqual({ version: 1, crystal: 0, stone: 0, plume: false });
  }
});
