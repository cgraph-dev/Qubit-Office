import { expect, it } from 'vitest';
import { quayStops } from './geography';
import { directions, lots } from './harbor';
import { stopBenches } from './transit';
import { queuePlatforms, queueWalkers } from './yielding';

it('keeps six arrivals on real paths at each shelter, releasing the line on boarding or recall', () => {
  for (const [benchX, y] of stopBenches) {
    const x = benchX + 6;
    const route = directions(lots.tower[0], lots.tower[1], x, y);
    const group = Array.from({ length: 6 }, (_, index) => {
      const start = route.length - 2 - 6 * (index + 1);
      expect(start).toBeGreaterThanOrEqual(0);
      return { x: route[start], y: route[start + 1], seated: false, route: route.slice(start + 2) };
    });
    const waiting = new Map(group.map((p) => [p, [x, y] as const]));
    for (let frame = 0; frame < 110; frame++) {
      if (frame === 30) {
        // Recall a seated passenger, move the standing passenger onto that seat.
        waiting.delete(group[0]);
        group[2].seated = true;
      }
      if (frame === 55) waiting.delete(group[3]);
      if (frame === 80) waiting.delete(group[4]);
      const held = queueWalkers(waiting.keys());
      const places = queuePlatforms(waiting, held);
      expect(new Set(places.values()).size).toBe(places.size);
      for (const p of waiting.keys()) {
        if (held.has(p) || !p.route.length) continue;
        p.x = p.route.shift()!;
        p.y = p.route.shift()!;
        if (!p.route.length && group.indexOf(p) < 2) p.seated = true;
      }
      const standing = [...waiting.keys()].filter((p) => !p.route.length && !p.seated);
      expect(standing.length, 'stop ' + x + ',' + y + ' frame ' + frame).toBeLessThanOrEqual(2);
      if (frame === 29) expect(standing).toEqual([group[2], group[3]]);
      if (frame === 54) expect(standing).toEqual([group[3], group[4]]);
      if (frame === 79) expect(standing).toEqual([group[4], group[5]]);
    }
    expect(group[5].route, 'last passenger at ' + x + ',' + y).toEqual([]);
  }
});

it('shares a platform across services but releases an independent stop', () => {
  const standing = { x: 16, y: 0, seated: false, route: [] as number[] };
  const walk = { x: 0, y: 0, seated: false, route: [8, 0, 16, 0] };
  const other = { ...walk, y: 80, route: [8, 80, 16, 80] };
  const held = new Set<typeof standing>();
  queuePlatforms(
    new Map([
      [walk, [16, 0]],
      [standing, [16, 0]],
      [{ ...standing }, [16, 0]],
      [other, [16, 80]],
    ]),
    held,
  );
  expect([...held]).toEqual([walk]);
});

it('keeps through pedestrians off the seats and boarding pole on the waterfront', () => {
  for (const [x, y] of quayStops) {
    for (const direction of [1, -1]) {
      const start = 2 * x - direction * 40,
        end = 2 * x + direction * 40;
      const path = directions(start, y * 2, end, y * 2);
      expect(path.slice(-2)).toEqual([end, y * 2]);
      for (let i = 0; i < path.length; i += 2) {
        if (Math.abs(path[i] - x * 2) < 32) expect(path[i + 1]).toBe(2 * y + 16);
      }
    }
  }
});
