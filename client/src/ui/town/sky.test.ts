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
