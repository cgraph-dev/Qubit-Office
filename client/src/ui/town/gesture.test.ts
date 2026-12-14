import { it, expect } from 'vitest';
import { nearbyTarget } from './gesture';
it('requires a close idle sprite under the pointer and resolves overlapping targets', () => {
  const feet = new Map([
    ['near', { x: 3, y: 0 }],
    ['next', { x: 8, y: 0 }],
    ['far', { x: 49, y: 0 }],
  ]);
  const choose = (x: number, y: number, idle = true) =>
    nearbyTarget({ x: 0, y: 0 }, feet, { x, y }, 0.86, () => idle);
  expect(choose(7, -14)).toBe('next');
  expect(choose(3, -14, false)).toBeUndefined();
  expect(choose(49, -14)).toBeUndefined();
  expect(choose(7, -42)).toBeUndefined();
});
