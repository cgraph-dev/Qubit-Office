import { it, expect } from 'vitest';
import { flight } from '../../art/town/flight';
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

for (const city of [harbor, classic]) {
  it('taxis to stand 02 and holds for one seven-second service on map ' + city.width, () => {
    const [cx, bottom, w, h] = city.lots.airport;
    const stops = [];
    let left = false;
    for (let i = 0; i < 180 * 30; i++) {
      const pose = flight(i / 30, city.lots.airport, city.width);
      if (pose.serviceTime >= 0) {
        stops.push(pose);
      } else if (stops.length) {
        left = true;
        expect(pose.x).toBeGreaterThan(stops[0].x);
        break;
      }
    }
    expect(left).toBe(true);
    expect(stops).toHaveLength(210);
    for (const p of stops) {
      expect(p.x).toBeCloseTo(cx - w / 2 + (311 * w) / 544);
      expect(p.y).toBeCloseTo(bottom - (82 * h) / 132);
      expect(p.angle).toBeCloseTo(0);
      expect(p.height).toBe(0);
    }
  });
}
