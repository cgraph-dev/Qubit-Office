import { expect, it } from 'vitest';
import { ferryAt, wetlandAt } from './littoral';

it('walks both bridge spans, watches the waterfall and paddles back to the same stool', () => {
  const start = wetlandAt(0);
  expect(wetlandAt(7)).toMatchObject({ x: start.x, y: start.y });
  expect(wetlandAt(2.4)).toMatchObject({ watching: true, dir: 'up' });
  expect(wetlandAt(4)).toMatchObject({ y: 201, dir: 'left' });
  let prev = start;
  for (let i = 1; i <= 700; i++) {
    const p = wetlandAt(i / 100);
    expect(Math.hypot(p.x - prev.x, p.y - prev.y)).toBeLessThan(1.1);
    if (p.x >= 312 && p.x <= 347 && p.y < 180) expect(p.y).toBe(155);
    prev = p;
  }
});

it('passes the marina before the beach on the evening run only', () => {
  expect(ferryAt(18, 8, false)).toBeUndefined();
  expect(ferryAt(19, 8, false)).toBe(125);
  expect(ferryAt(19, 8, true)).toBeUndefined();
  expect(ferryAt(19, 36, true)).toBe(125);
  expect(ferryAt(20, 36, true)).toBeUndefined();
});
