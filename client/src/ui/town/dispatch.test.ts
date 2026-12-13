import { it, expect } from 'vitest';
import { dispatchAt, serviceTraffic } from './dispatch';

it('opens each shutter, drives continuously, stays to work and returns before closing', () => {
  for (const site of ['fire', 'depot'] as const) {
    const parked = dispatchAt(site, 0);
    const duration = site === 'fire' ? 32 : 22;
    let prev = parked;
    let stops = 0;
    for (let i = 1; i <= duration * 30; i++) {
      const p = dispatchAt(site, i / 30);
      if (p.progress > 0) expect(p.lift).toBe(1);
      expect(Math.hypot(p.x - prev.x, p.y - prev.y)).toBeLessThan(1.2);
      if (p.progress === 1) stops++;
      prev = p;
    }
    expect(stops).toBeGreaterThanOrEqual(180);
    expect(prev).toEqual(parked);
  }
  expect(dispatchAt('fire', 13)).toMatchObject({ x: 1174, y: 605 });
  expect(dispatchAt('depot', 9)).toMatchObject({ x: 275, y: 654 });
});
it('holds walkers at the service crossing only while it is occupied', () => {
  const p = { x: 420, y: 1248, route: [428, 1248] };
  expect(serviceTraffic(1)(p)).toBe(true);
  expect(serviceTraffic(1)({ ...p, x: 428, route: [436, 1248] })).toBe(false);
  expect(serviceTraffic(8)(p)).toBe(false);
});
