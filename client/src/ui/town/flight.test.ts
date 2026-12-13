import { it, expect } from 'vitest';
import { flight } from './flight';
import * as harbor from './harbor';
import * as classic from './streets';

for (const city of [harbor, classic]) {
  it(`touches down, slows and climbs from the ${city.width} map's actual runway`, () => {
    const airport = city.lots.airport;
    const [center, bottom, w, h] = airport;
    const pose = (t: number) => flight(t, airport, city.width);
    const middle = ((center - w / 2) / (w / 544) + 192) / 96;
    expect(pose(middle).x).toBeCloseTo(center);
    for (const phase of [-3, -1, 0, 1, 3]) {
      const current = pose(middle + phase);
      expect(current.height).toBeCloseTo(0);
      expect(current.angle).toBeCloseTo(0);
      expect(current.y).toBeCloseTo(bottom - h + (28 * h) / 132);
      expect(Math.abs(current.x - center)).toBeLessThan(w / 2 - 36 * current.scale);
    }
    expect(pose(middle - 5).height).toBeGreaterThan(0);
    expect(pose(middle + 5).height).toBeGreaterThan(0);
    const travel = (phase: number) => pose(middle + phase + 1).x - pose(middle + phase).x;
    expect(travel(0)).toBeGreaterThan(0);
    expect(travel(-3)).toBeGreaterThan(travel(0));
    expect(travel(2)).toBeGreaterThan(travel(0));
  });
}
