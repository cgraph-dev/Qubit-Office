import { expect, it } from 'vitest';
import { loungeSeats } from './loungeSeats';
import { journey } from './routes';

it('holds seats through roster reordering, fills released chairs and clears on disconnect', () => {
  const seating = loungeSeats();
  const sync = (ids: string[]) => seating.sync('hotel:0', 'hotel', ids);
  expect([...sync(['a', 'b', 'c'])]).toEqual([
    ['a', 10],
    ['b', 14],
  ]);
  expect([...sync(['b', 'a', 'c'])]).toEqual([
    ['a', 10],
    ['b', 14],
  ]);
  const next = sync(['c', 'b']);
  expect(next.get('b')).toBe(14);
  expect(next.get('c')).toBe(10);
  expect(sync([]).size).toBe(0);
  expect(seating.home('c', -1)).toEqual([12, 9]);
  expect(seating.home('b', 2)).toEqual([19, 0]);
});

it('walks from each reserved chair to the shelf, reads and returns to the same chair', () => {
  const seating = loungeSeats();
  const seats = seating.sync('cinema:0', 'cinema', ['a', 'b', 'c', 'd', 'e']);
  expect(new Set(seats.values()).size).toBe(5);
  for (const [id, column] of seats) {
    const play = journey(seating.home(id, -1), 'read', true);
    expect(play(0)).toMatchObject({ x: column, y: 7 });
    const steps = Array.from({ length: 600 }, (_, i) => play(i * 50)).filter((s) => s !== null);
    expect(steps.some((s) => s.pose === 'read')).toBe(true);
    expect(steps.at(-1)?.at).toEqual([column, 7]);
    expect(play(30000)).toBeNull();
  }
  seating.clear();
  expect(seats.size).toBe(0);
});

it('assigns stable aisle-side waits and promotes in arrival order, even after sorting', () => {
  const seating = loungeSeats();
  const sync = (ids: string[]) => seating.sync('hotel:0', 'hotel', ids);
  sync(['a','b','c','d','e','f','g']);
  const before = seating.home('c', -1);
  sync(['g','f','e','d','c','b','a']);
  expect(seating.home('c', -1)).toEqual(before);
  expect(new Set(seating.standing.values()).size).toBe(4);
  expect([...seating.standing.values()]).not.toContain(12);
  const seats = sync(['g','f','e','d','c','b']);
  expect(seats.get('c')).toBe(10);
  expect(seating.standing.has('g')).toBe(true);
  for (const id of seating.standing.keys())
    expect(journey(seating.home(id, -1), 'read')(30000)).toBeNull();
  sync([]);
  expect(seating.standing.size).toBe(0);
});
