import { expect, it } from 'vitest';
import { frameAt, ghostOffset } from './effects';
it('keeps negative and completed clips outside the source sheet', () => {
  expect(frameAt(-1, 24, 48, false)).toBe(-1);
  expect(frameAt(0, 24, 0, false)).toBe(-1);
  expect(frameAt(1, 24, 48, false)).toBe(24);
  expect(frameAt(Infinity, 24, 48, false)).toBe(48);
  expect(frameAt(2, 24, 48, true)).toBe(0);
});
it('returns the ghost to its origin after one cycle', () => {
  expect(ghostOffset(2.4)).toEqual(ghostOffset(0));
  expect(ghostOffset(0.6)).not.toEqual(ghostOffset(0));
});
