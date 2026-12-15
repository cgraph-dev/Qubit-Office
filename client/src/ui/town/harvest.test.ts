import { expect, it } from 'vitest';
import { fruitColor, harvestAt } from './harvest';

it('picks, carries and sells at the stall before walking back empty', () => {
  expect(harvestAt(0)).toMatchObject({ x: 218, picked: false, pose: 'use' });
  expect(harvestAt(1)).toMatchObject({ picked: true, sold: false });
  expect(harvestAt(4)).toMatchObject({ pose: 'walk', dir: 'left', lift: 1, sold: false });
  expect(harvestAt(6)).toMatchObject({ x: 133, exchange: true, sold: false });
  expect(harvestAt(7)).toMatchObject({ x: 133, exchange: true, sold: true });
  expect(harvestAt(10)).toMatchObject({ pose: 'walk', dir: 'right', sold: true });
  expect(harvestAt(12)).toEqual(harvestAt(0));
  for (let frame = 1; frame <= 720; frame++) {
    const a = harvestAt((frame - 1) / 60), b = harvestAt(frame / 60);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.5);
  }
});

it('rotates fruit by season and keeps winter citrus across New Year', () => {
  expect(new Set([0, 3, 6, 9].map(fruitColor)).size).toBe(4);
  expect(fruitColor(11)).toBe(fruitColor(0));
});
