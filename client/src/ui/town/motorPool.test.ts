import { expect, it } from 'vitest';
import { serviceRun } from './motorPool';

for (const route of ['fix', 'wash'] as const) {
  it('keeps the same driver through all ' + route + ' stops and leaves without attached equipment', () => {
    const first = serviceRun(route, 0);
    const stops = new Set<string>();
    let prev = first;
    expect(first.x).toBeLessThan(-40);
    for (let frame = 1; frame <= 480; frame++) {
      const current = serviceRun(route, frame / 60);
      expect(current.pair).toBe(first.pair);
      expect(current.x).toBeGreaterThanOrEqual(prev.x);
      expect(current.x - prev.x).toBeLessThan(4);
      if (current.stop) {
        stops.add(current.stop);
        expect(current.x).toBeCloseTo(68 + 124 * (stops.size - 1));
      } else {
        expect(current.outside).toBe(0);
        expect(current.driverX).toBe(current.x + 7);
      }
      if (current.outside) expect(['park', 'repair']).toContain(current.stop);
      if (current.energy > prev.energy) expect(current.stop).toBe(route === 'fix' ? 'fuel' : 'charge');
      if (current.dirt < prev.dirt) expect(current.stop).toBe('wash');
      prev = current;
    }
    expect([...stops]).toEqual(route === 'fix' ? ['tow', 'repair', 'fuel'] : ['charge', 'wash', 'park']);
    expect(prev.x).toBeGreaterThan(424);
    expect(prev).toMatchObject({ energy: 1, dirt: 0, repaired: route === 'fix' });
  });
}
