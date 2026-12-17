import { expect, it } from 'vitest';
import { gullFlight } from './sky';

it('staggered dives touch down once per cycle and recover without reversing', () => {
  for (const width of [2320, 4648]) {
    for (let i = 0; i < 8; i++) {
      const t = 6 + i * .48;
      const at = (delta: number) => gullFlight(t + delta, i, width);
      expect(at(0).height).toBeCloseTo(0);
      expect(at(-2).height).toBeGreaterThan(25);
      expect(at(2).height).toBeGreaterThan(25);
      expect(at(13).height).toBeCloseTo(0);
      expect(at(.1).x).toBeGreaterThan(at(-.1).x);
    }
  }
});

import { coastalFlight } from './seaLife';

it('shore birds turn continuously and face their direction of travel', () => {
  for (let i = 0; i < 7; i++) {
    for (let t = 0; t < 75; t += .5) {
      const pose = coastalFlight(t, i);
      const dx = coastalFlight(t + .01, i).x - coastalFlight(t - .01, i).x;
      expect(Math.sign(dx)).toBe(pose.direction);
      expect(Math.abs(dx)).toBeLessThan(.36);
      expect(pose.height).toBeGreaterThanOrEqual(12);
    }
  }
});
