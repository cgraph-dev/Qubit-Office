import { expect, it } from 'vitest';
import { flightScale } from './flight';

it.each([[390, 720, 62.4], [844, 266, 61.18], [1800, 980, 150]])(
  'limits overflight occlusion on %i x %i and leaves parked jets at full scale',
  (width, height, limit) => {
    for (const zoom of [.5, 1, 2]) {
      const size = (altitude: number) => flightScale(4, altitude, zoom, width, height);
      expect(size(0)).toBe(4);
      expect(size(1) * 90 * 1.18 * zoom).toBeCloseTo(limit);
      expect(size(.5)).toBeCloseTo((4 + size(1)) / 2);
      expect(flightScale(.1, 1, zoom, width, height)).toBe(.1);
    }
  },
);
