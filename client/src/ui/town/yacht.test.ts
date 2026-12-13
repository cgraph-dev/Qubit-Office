import { expect, it } from 'vitest';
import { berths, shuttle, project } from './yacht';
import { directions, lots } from './harbor';
import { boardwalks } from './geography';

it('rests alongside each berth, reverses and returns without flipping the cabin', () => {
  for (const [t, i] of [
    [0, 0],
    [12, 1],
    [15, 1],
    [28, 0],
    [32, 0],
  ]) {
    const p = shuttle(t);
    expect([p.x, p.y]).toEqual(berths[i]);
    expect(p.speed).toBeCloseTo(0);
  }
  for (let frame = 1; frame <= 320; frame++) {
    const now = shuttle(frame / 10),
      prev = shuttle((frame - 1) / 10);
    expect(Math.hypot(now.x - prev.x, now.y - prev.y)).toBeLessThan(4);
    expect(project(now, 0, 0, 20)[1]).toBeLessThan(now.y);
    expect(Math.cos(now.angle - prev.angle)).toBeGreaterThan(0.98);
  }
});
it('connects each end of every public deck to HQ on the same grid as its artwork', () => {
  const [x, y] = lots.tower;
  for (const [a, b, u, v] of boardwalks)
    for (const [i, j] of [
      [a, b],
      [u, v],
    ]) {
      const end = [2 * i, 2 * j];
      expect(directions(x, y, end[0], end[1]).slice(-2), end.join(',')).toEqual(end);
    }
});
