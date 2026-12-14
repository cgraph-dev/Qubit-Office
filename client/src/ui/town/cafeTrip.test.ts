import { expect, it } from 'vitest';
import { coffeeAge, coffeeDuration, coffeeStep, leaveCafe, queueCafe, resumeCafe, vacantSeat, type CafeTrip } from './cafeTrip';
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

it('waits in separate aisles and hands the doorway to the next guest on recall', () => {
  const guest = (seat: 0 | 1) => ({
    inside: 'cafe', outside: '', entered: 0, pause: coffeeDuration,
    coffee: { seat, delivery: false } as CafeTrip,
  });
  const a = guest(0), b = guest(1);
  const crowd = [a,b];
  queueCafe(crowd, 28.3);
  queueCafe(crowd, 30);
  expect(a.coffee.leaving).toBe(true);
  expect(coffeeStep(b.coffee, 30 - b.entered)).toMatchObject({ x: 250, pose: 'stand', alpha: 1 });
  queueCafe([b], 31);
  expect(b.coffee.leaving).toBe(true);
  expect(b.pause).toBeCloseTo(32.8);
});

it('does not recreate a delivered parcel on a double redirect', () => {
  const trip: CafeTrip = { seat: 0, delivery: true };
  leaveCafe(trip, 5.5);
  expect(coffeeStep(trip, coffeeAge(trip, 7)).parcel).toBe(false);
  const resumed = resumeCafe(trip, 7);
  expect(resumed).toBe(4);
  expect(coffeeStep(trip, resumed).parcel).toBe(false);
});
