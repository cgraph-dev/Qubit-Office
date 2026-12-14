import { expect, it } from 'vitest';
import { coffeeAge, coffeeDuration, coffeeStep, leaveCafe, vacantSeat, type CafeTrip } from './cafeTrip';
import { gateQueue } from './gateQueue';

it('keeps the assigned counter and chair across a recall and a new arrival', () => {
  const left: CafeTrip = { seat: 0, delivery: false };
  const right: CafeTrip = { seat: 1, delivery: true };
  expect(vacantSeat([{ coffee: left }, { coffee: right }])).toBeUndefined();
  expect(vacantSeat([{ coffee: right }])).toBe(0);
  expect(coffeeStep(right, 4.5)).toMatchObject({ parcel: true, counter: true, x: 282 });
  expect(coffeeStep(right, 12)).toMatchObject({ seated: true, cup: true, x: 225 });
  expect(coffeeStep(left, 12)).toMatchObject({ seated: true, cup: true, x: 159 });
  expect(coffeeStep(left, 25.5).tray).toBe(true);
  expect(coffeeStep(left, coffeeDuration)).toMatchObject({ x: 192, y: 217, alpha: 0, cup: false });
});

it('preserves feet on a redirect and retraces the approach before picking up another route', () => {
  for (const time of [1, 3, 7, 12, 24]) {
    const trip: CafeTrip = { seat: 0, delivery: false };
    const before = coffeeStep(trip, time);
    const start = leaveCafe(trip, time);
    const after = coffeeStep(trip, coffeeAge(trip, start));
    expect([after.x, after.y]).toEqual([before.x, before.y]);
    if (time < 8) expect(coffeeAge(trip, time * 2)).toBe(0);
  }
});

it('allows departures to unblock a full cafe', () => {
  const visitor = { destination: 'cafe', route: [], inside: '', outside: '', pause: 0, leaveAt: 0 };
  const leaving = { ...visitor, destination: '', inside: 'cafe' };
  const busy = new Set<string>();
  expect(gateQueue([visitor], 10, false, false, [], busy, 'cafe').has('cafe')).toBe(false);
  expect(busy.has('cafe')).toBe(true);
  expect(gateQueue([visitor, leaving], 10, false, false, [], new Set(), 'cafe').get('cafe')).toBe(leaving);
});
