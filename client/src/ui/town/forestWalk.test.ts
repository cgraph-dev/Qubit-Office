import { it, expect } from 'vitest';
import { visitLength } from './excursions';
import { forestWalk } from './scene';

it('keeps walkers on the trail while observing wildlife, resting at the fire and leaving', () => {
  const duration = visitLength('forest');
  for (let frame = 0; frame < duration * 24; frame++) {
    const { x, y } = forestWalk(frame / 24, duration);
    expect(y === 142 || x === 192).toBe(true);
    expect(x).toBeGreaterThanOrEqual(120);
    expect(y).toBeLessThanOrEqual(216);
  }
  expect(forestWalk(3, duration)).toMatchObject({ dir: 'up', moving: false });
  expect(forestWalk(duration / 2, duration)).toEqual({ x: 120, y: 142, dir: 'down', moving: false });
  expect(forestWalk(duration, duration)).toMatchObject({ x: 192, y: 216, dir: 'down' });
});
