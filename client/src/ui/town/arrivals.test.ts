import { it, expect } from 'vitest';
import { arrivalSlots, exitAvailable, freeArrival } from './arrivals';
import * as bay from './harbor';
import * as classic from './streets';

for (const [label, plan, grid] of [
  ['city', bay, bay.walking],
  ['classic', classic, classic.network],
] as const) {
  it(label + ' spaces arrivals on connected paths and defers overflow', () => {
    const [x, y] = plan.lots.tower;
    const slots = arrivalSlots(grid, x, y);
    expect(slots.length).toBeGreaterThanOrEqual(24);
    const occupied = [{ x, y }];
    for (const slot of slots) {
      expect(freeArrival(slots, occupied)).toEqual(slot);
      expect(plan.directions(x, y, slot.x, slot.y).slice(-2)).toEqual([slot.x, slot.y]);
      occupied.push(slot);
    }
    expect(freeArrival(slots, occupied)).toBeUndefined();
  });

  it(
    label + ' connects every pair of doors by walkable steps',
    () => {
      for (const [from, [x, y]] of Object.entries(plan.lots)) {
        for (const [to, [a, b]] of Object.entries(plan.lots)) {
          if (x === a && y === b) continue;
          const path = plan.directions(x, y, a, b);
          let u = x,
            v = y;
          for (let i = 0; i < path.length; i += 2) {
            const dx = Math.abs(path[i] - u),
              dy = Math.abs(path[i + 1] - v);
            u = path[i];
            v = path[i + 1];
            if (dx + dy !== 8 || !grid.walkable(u / 8, v / 8))
              throw Error(
                from + ' → ' + to + ' invalid step at ' + u + ',' + v + ' displacement ' + dx + ',' + dy,
              );
          }
          if (u !== a || v !== b) throw Error(from + ' → ' + to + ' failed to reach door');
        }
      }
    },
    30000,
  );
}

it('reserves the HQ exit through the forecourt and releases it on recall', () => {
  const [x, y] = bay.lots.tower;
  const guest = { x, y, outside: 'tower', inside: '', route: [] as number[], pause: 1, leaveAt: 0 };
  const atDoor = () => exitAvailable(x, y, 0, [guest]);
  expect(atDoor()).toBe(false);
  guest.outside = '';
  guest.x += 16;
  expect(atDoor()).toBe(false);
  guest.x += 8;
  expect(atDoor()).toBe(true);
  guest.route = [x + 16, y, x + 8, y, x, y];
  expect(atDoor()).toBe(false);
  expect(exitAvailable(x, y, 0, [])).toBe(true);
});
