import { expect, it } from 'vitest';
import { nonStreetControl } from './nonStreetTraffic';

it('reroutes air and sea traffic atomically around a closure', () => {
  const control = nonStreetControl();
  const before = control.route('air');
  const apply = control.planClosures([{ x: 3200, y: 120 }]);
  expect(apply).toEqual(expect.any(Function));
  apply!();
  expect(control.route('air')).not.toBe(before);
  expect(control.route('sea')).toBeDefined();
});

it('rejects a closure when every non-street alternate is blocked', () => {
  const control = nonStreetControl();
  expect(control.planClosures([
    { x: 3200, y: 120 }, { x: 3500, y: 120 }, { x: 3900, y: 160 },
    { x: 3200, y: 180 }, { x: 3500, y: 180 }, { x: 3900, y: 220 },
  ])).toBeUndefined();
});
