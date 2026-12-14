import { expect, it } from 'vitest';
import { phaseOf } from '../../world/render/daylight';
import { wildlifeAt } from './riverWildlife';

it('uses the city lighting schedule including dawn, dusk and overnight', () => {
  for (const [hour, kind] of [
    [4.99, 'owl'],
    [5, 'fox'],
    [7, 'otter'],
    [17, 'fox'],
    [19, 'owl'],
    [24, 'owl'],
  ] as const)
    expect(wildlifeAt(phaseOf(hour), 0).kind).toBe(kind);
});

it('stays on the river centerline and clear of the campfire over multiple cycles', () => {
  for (let frame = 0; frame < 900; frame++) {
    const t = frame / 30;
    const fox = wildlifeAt('amanhecer', t);
    expect(Math.hypot(fox.x - 133, fox.y - 146)).toBeGreaterThan(10);
    const otter = wildlifeAt('dia', t);
    const u = (Math.sqrt(48 * 48 + 100 * (otter.y - 77)) - 48) / 50;
    expect(u).toBeGreaterThan(0);
    expect(u).toBeLessThan(1);
    expect(otter.x).toBeCloseTo(98 * (1 - u) ** 2 + 232 * u * (1 - u) + 61 * u * u);
  }
});
