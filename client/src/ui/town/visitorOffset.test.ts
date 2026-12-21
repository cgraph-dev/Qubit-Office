import { expect, it } from 'vitest';
import { visitorOffset } from './visitor';

it('keeps the normal overview position when the entrance is clear', () => {
  expect(visitorOffset(19, 23, 1, () => true)).toEqual({ dx: 0, below: true });
});

it('flips above the player when the marina lies below the marker', () => {
  expect(visitorOffset(19, 23, 1, (_, top, _w, h) => top + h < 6))
    .toEqual({ dx: 0, below: false });
});

it('tries a small lateral shift when destinations flank the player', () => {
  expect(visitorOffset(19, 23, 1, dx => dx >= 10)).toEqual({ dx: 10, below: true });
});
