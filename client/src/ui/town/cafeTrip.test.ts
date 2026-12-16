import { expect, it } from 'vitest';
import { cafeMeeting, coffeeAge, coffeeDuration, coffeeStep, leaveCafe, queueCafe, resumeCafe, vacantSeat, type CafeTrip } from './cafeTrip';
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
  for (let time = 0; time < coffeeDuration; time += 0.25) {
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

it('reserves both seats, takes turns and toasts even after a late arrival, then falls back to solo', () => {
  const a = { trip: { seat: 0, delivery: false } as CafeTrip, age: 18 };
  const b = { trip: { seat: 1, delivery: false } as CafeTrip, age: 8 };
  const together = (t: number) => cafeMeeting([{...b,age:b.age+t},{...a,age:a.age+t}]);
  expect(together(0).speaker).toBe(0);
  expect(together(2).speaker).toBe(1);
  expect(together(4)).toMatchObject({toast:true,reach:1});
  expect(together(5).toast).toBe(false);
  expect(cafeMeeting([b])).toEqual({speaker:-1, toast:false, reach:0});
  expect(cafeMeeting([a,a]).toast).toBe(false);
});

it('keeps both feet and the correct cup or parcel before and after each café handoff', () => {
  for (const seat of [0,1] as const) {
    for (const t of [4.99,5.01,5.99,6.01,7.99,8.01,14.9,15.1,22.99,23.01,25.79,25.81]) {
      const trip: CafeTrip = { seat, delivery:true };
      const before = coffeeStep(trip,t);
      const start = leaveCafe(trip,t);
      const after = coffeeStep(trip,coffeeAge(trip,start));
      expect([after.x,after.y,after.parcel,after.cup]).toEqual([before.x,before.y,before.parcel,before.cup]);
      if (t < 8) {
        expect(coffeeStep(trip,coffeeAge(trip,2*t-4)).counter).toBe(false);
        if (t > 6) expect(coffeeStep(trip,coffeeAge(trip,2*t-5.8)).returningCup).toBe(true);
      }
    }
  }
});
