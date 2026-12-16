import { expect, it } from 'vitest';
import { advanceStreet } from './clock';
import { actor, walk, step } from './world';

it('keeps walkers at four tiles per second through delayed frames', () => {
  const pedestrian = actor('street', 34, 20);
  walk(pedestrian, 'street', { x: 34, y: 19 });
  for (const ms of [125, 125]) {
    expect(advanceStreet(ms, dt => {
      expect(dt).toBeLessThanOrEqual(.075);
      step(pedestrian, dt);
    })).toBe(.125);
  }
  expect(pedestrian.at).toEqual({ x: 34, y: 19 });
});

it('limits catch-up after a stall and ignores repeated timestamps', () => {
  const steps: number[] = [];
  for (const ms of [0, -5, 8000]) advanceStreet(ms, dt => steps.push(dt));
  expect(steps).toEqual([.0625, .0625, .0625, .0625]);
});
