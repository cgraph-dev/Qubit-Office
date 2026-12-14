import { it, expect } from 'vitest';
import { maps, door, actor, walk, step, feet } from './world';

it('connects every passable tile and excludes every rendered footprint', () => {
  for (const m of Object.values(maps)) {
    for (const o of m.objects)
      for (let y = o.y; y < o.y + o.h; y++)
        for (let x = o.x; x < o.x + o.w; x++) expect(m.grid.walkable(x, y), o.kind).toBe(false);
    m.cells.forEach((v, i) => {
      const x = i % m.w,
        y = Math.floor(i / m.w);
      if (['road', 'water', 'restricted', 'wall', 'solid', 'furniture'].includes(v))
        expect(m.grid.walkable(x, y), v).toBe(false);
      if (!m.grid.walkable(x, y) || (x === m.entrance.x && y === m.entrance.y)) return;
      expect(m.route(m.entrance, { x, y }).at(-1), v + ' ' + x + ',' + y).toEqual({ x, y });
    });
  }
});
it('crosses only at zebra tiles, travels through matching doors and moves no more than one pixel per 64 Hz step', () => {
  const a = actor('street', 18, 25);
  expect(walk(a, 'office', { x: 15, y: 16 })).toBe(true);
  expect(a.path.filter((p) => p.y >= 20 && p.y <= 23).map((p) => maps.street.cells[p.y * 45 + p.x])).toEqual(
    Array(4).fill('crossing'),
  );
  for (let i = 0; i < 1024 && a.goal; i++) {
    const p = feet(a),
      scene = a.scene,
      at = a.at;
    step(a, 1 / 64);
    if (scene !== a.scene) {
      expect(at).toEqual(door.street);
      expect(a.at).toEqual(door.office);
    } else expect(Math.hypot(feet(a).x - p.x, feet(a).y - p.y)).toBeLessThanOrEqual(1);
  }
  expect(a.at).toEqual({ x: 15, y: 16 });
  expect(walk(a, 'office', { x: 3, y: 6 })).toBe(false);
  expect(walk(a, 'street', { x: 22, y: 18 })).toBe(true);
  for (let i = 0; i < 300 && a.goal; i++) step(a, 1 / 30);
  expect(a.scene).toBe('street');
  expect(a.at).toEqual({ x: 22, y: 18 });
});
it('retargeting mid-step keeps the actor on the same segment', () => {
  const a = actor('street', 22, 18);
  walk(a, 'street', { x: 22, y: 25 });
  step(a, 0.12);
  const before = feet(a);
  walk(a, 'street', { x: 10, y: 17 });
  expect(feet(a)).toEqual(before);
  expect(walk(a, 'street', { x: 14, y: 21 })).toBe(false);
});

import { coffeePhase, nearbyUse, usePoint } from './world';

it('offers the same reachable anchor for each bench, guest chair, bookshelf and coffee machine', () => {
  for (const m of Object.values(maps)) for (const item of m.objects) {
    const p = usePoint(m.scene, item, item.x);
    if (!p) continue;
    expect(m.grid.walkable(p.x, p.y), item.kind).toBe(true);
    expect(nearbyUse(actor(m.scene, p.x, p.y))).toBe(item);
  }
  expect([0, 1.2, 3.8, 4.7].map(coffeePhase)).toEqual(['pour', 'sip', 'return', undefined]);
});
