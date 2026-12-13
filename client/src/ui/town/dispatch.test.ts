import { bays, parkedDepth, serviceLots } from './serviceDoors';
import { groundPitch } from './projection';
import { it, expect } from 'vitest';
import { dispatchAt, servicePeriod, serviceTraffic } from './dispatch';

it('opens each shutter, drives continuously, stays to work and returns before closing', () => {
  for (const site of ['fire', 'depot'] as const) {
    const parked = dispatchAt(site, 0);
    const duration = servicePeriod[site];
    let prev = parked;
    let stops = 0;
    for (let i = 1; i <= duration * 30; i++) {
      const p = dispatchAt(site, i / 30);
      if (p.progress === 1) expect(p.lift).toBe(0);
      if (p.progress && Math.hypot(p.x - parked.x, p.y - parked.y) <= 24) expect(p.lift).toBe(1);
      expect(Math.hypot(p.x - prev.x, p.y - prev.y)).toBeLessThan(1.2);
      if (p.progress === 1) stops++;
      prev = p;
    }
    expect(stops).toBeGreaterThanOrEqual(180);
    expect(prev).toEqual(parked);
  }
  expect(dispatchAt('fire', 13)).toMatchObject({ x: 1165, y: 605, call: 'motor' });
  expect(dispatchAt('fire', 49)).toMatchObject({ x: 1078, y: 605, call: 'hydrant' });
  expect(dispatchAt('depot', 9)).toMatchObject({ x: 275, y: 654 });
});
it('holds walkers at the service crossing only while it is occupied', () => {
  const p = { x: 420, y: 1248, route: [428, 1248] };
  expect(serviceTraffic(1)(p)).toBe(true);
  expect(serviceTraffic(1)({ ...p, x: 428, route: [436, 1248] })).toBe(false);
  expect(serviceTraffic(8)(p)).toBe(false);
});

it('fits each truck under the lintel and clears both jambs on the way out and back', () => {
  for (const id of ['fire', 'depot'] as const) {
    const [x, y, w, h] = serviceLots[id];
    const { width, height, offset } = bays[id];
    const lane = x + offset;
    expect(width).toBeLessThanOrEqual(17);
    expect(width).toBeGreaterThan(8.5);
    expect(height).toBeGreaterThan((parkedDepth + (48 * 0.86 + 36 * 0.68) / 4) * groundPitch);
    expect(height).toBeLessThanOrEqual(30);
    expect(dispatchAt(id, 0)).toMatchObject({ x: lane, y: y - parkedDepth, lift: 0 });
    for (let frame = 0; frame < servicePeriod[id] * 60; frame++) {
      const p = dispatchAt(id, frame / 60);
      if (p.y > y + 14 || p.y < y - h - 14) continue;
      for (const u of [-12, 12])
        for (const v of [-4.25, 4.25]) {
          const a = p.x + u * Math.cos(p.angle) - v * Math.sin(p.angle);
          const b = p.y + u * Math.sin(p.angle) + v * Math.cos(p.angle);
          if (b < y && b > y - h && Math.abs(a - x) < w / 2)
            expect(Math.abs(a - lane), id).toBeLessThan(width / 2);
        }
    }
  }
});

it('keeps both crosswalks clear during service and holds new arrivals on the approach', () => {
  for (const [x, stop] of [
    [1184, 13],
    [1100, 49],
  ]) {
    const waiting = { x: x * 2, y: 1184, route: [x * 2, 1192] };
    expect(serviceTraffic(stop - 3)(waiting)).toBe(true);
    expect(serviceTraffic(stop - 3)({ ...waiting, y: 1192 })).toBe(false);
    expect(serviceTraffic(stop)(waiting)).toBe(false);
    expect(Math.abs(dispatchAt('fire', stop).x - x)).toBeGreaterThan(12 + 6);
  }
});
