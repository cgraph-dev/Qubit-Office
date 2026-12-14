import type { Dir, Pose } from '../../art/api';

export const coffeeDuration = 30;
export type CafeSeat = 0 | 1;
export type CafeTrip = {
  seat: CafeSeat;
  delivery: boolean;
  reverseAt?: number;
  handedOver?: boolean;
  waitingSince?: number;
  leaving?: boolean;
};

// The interior paths converge between the side aisles and the front door.
// Keep the two guests at their own aisle ends until the shared passage clears.
// Ownership lives on the trip, so a disconnect releases it without a timer.
export const cafeAisle = 1.4;
const lastTurn = 28.2;
type Guest = {
  inside: string;
  outside: string;
  entered: number;
  pause: number;
  exitAt?: number;
  coffee?: CafeTrip;
};

export function queueCafe(visitors: readonly Guest[], now: number) {
  let blocked = false;
  let next: CafeTrip | undefined;
  for (const guest of visitors) {
    if (guest.outside === 'cafe') blocked = true;
    if (guest.inside !== 'cafe') continue;
    const trip = guest.coffee;
    const elapsed = now - guest.entered;
    if (guest.exitAt !== undefined || trip?.leaving) {
      blocked = true;
      continue;
    }
    if (!trip) continue;
    if (trip.delivery && trip.reverseAt === undefined && elapsed >= 5) trip.handedOver = true;
    if (trip.reverseAt === undefined && elapsed < cafeAisle) blocked = true;
    // A guest turning back in the doorway already holds it.
    if (trip.reverseAt !== undefined && trip.reverseAt < cafeAisle) {
      trip.leaving = true;
      blocked = true;
      continue;
    }
    const turn = trip.reverseAt === undefined ? lastTurn : 2 * trip.reverseAt - cafeAisle;
    if (elapsed < turn && trip.waitingSince === undefined) continue;
    trip.waitingSince ??= guest.entered + turn;
    guest.entered = now - turn;
    guest.pause = guest.entered + (trip.reverseAt === undefined ? coffeeDuration : 2 * trip.reverseAt);
    if (!next || trip.waitingSince < next.waitingSince!) next = trip;
  }
  if (!blocked && next) {
    next.waitingSince = undefined;
    next.leaving = true;
  }
}

export function resumeCafe(trip: CafeTrip, elapsed: number) {
  const age = coffeeAge(trip, elapsed);
  trip.reverseAt = undefined;
  trip.leaving = false;
  trip.waitingSince = undefined;
  return age;
}

export function vacantSeat(visitors: Iterable<{ coffee?: CafeTrip }>): CafeSeat | undefined {
  const taken = new Set<CafeSeat>();
  for (const guest of visitors) if (guest.coffee) taken.add(guest.coffee.seat);
  if (!taken.has(0)) return 0;
  if (!taken.has(1)) return 1;
}

// Each side has its own counter, armchair and tray hatch. Paths touch
// only the shared doorway, already serialized by the street gate.
const path = [
  [0.4, 192, 217],
  [1.4, 134, 194],
  [2, 102, 194],
  [4, 102, 88],
  [6, 102, 88],
  [7, 102, 144],
  [8, 159, 144],
  [23, 159, 144],
  [24, 102, 144],
  [25, 62, 144],
  [26.5, 62, 144],
  [27.5, 102, 194],
  [28.2, 134, 194],
  [29.6, 192, 217],
] as const;

export function coffeeAge(trip: CafeTrip, elapsed: number) {
  return trip.reverseAt === undefined ? elapsed : Math.max(0, 2 * trip.reverseAt - elapsed);
}

// Redirects retrace the path in, or finish the tray return from the table.
export function leaveCafe(trip: CafeTrip, elapsed: number) {
  if (trip.reverseAt !== undefined || elapsed >= 23) return elapsed;
  if (trip.delivery && elapsed >= 5) trip.handedOver = true;
  if (elapsed < 8) {
    trip.reverseAt = elapsed;
    return elapsed;
  }
  return 23;
}

export function coffeeStep(trip: CafeTrip, age: number) {
  const time = Math.max(0.4, Math.min(29.6, age));
  const i = path.findIndex(([t]) => t >= time);
  const [end, u, v] = path[i];
  const [start, x, y] = path[Math.max(0, i - 1)];
  const f = end === start ? 1 : (time - start) / (end - start);
  const mirror = trip.seat === 1;
  const direction = trip.reverseAt === undefined ? 1 : -1;
  const dx = (u - x) * direction * (mirror ? -1 : 1);
  const dy = (v - y) * direction;
  const seated = time >= 8 && time < 23;
  // Turning back through the counter is not a second order. A carried
  // drink is put back at the machine before the visitor leaves.
  const returningCup = trip.reverseAt !== undefined && trip.reverseAt >= 6 && time >= 5.6 && time < 6;
  const counter = trip.reverseAt === undefined && time >= 4 && time < 6;
  const tray = time >= 25 && time < 26.5;
  const facing: Dir = mirror ? 'left' : 'right';
  const dir: Dir = seated
    ? facing
    : counter
      ? 'up'
      : tray
        ? mirror
          ? 'right'
          : 'left'
        : Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? 'right'
            : 'left'
          : dy < 0
            ? 'up'
            : 'down';
  const pose: Pose = trip.waitingSince !== undefined ? 'stand' : seated ? ((time - 8) % 5 < 1.5 ? 'drink' : 'sit') : counter || tray || returningCup ? 'use' : 'walk';
  const left = x + (u - x) * f;
  return {
    x: mirror ? 384 - left : left,
    y: y + (v - y) * f,
    pose,
    dir,
    seated,
    counter,
    tray: tray || returningCup,
    returningCup,
    cup: time >= 6 && time < 25.8,
    parcel: trip.delivery && !trip.handedOver && time < 5,
    alpha: Math.max(0, Math.min(1, (age - 0.4) * 3, (29.6 - age) * 3)),
  };
}


// A shared beat starts when the second chair fills. Short overlaps still
// allow a toast, without raising a cup after the other person has left.
export function cafeMeeting(visitors: readonly { trip: CafeTrip; age: number }[]) {
  const solo = { speaker: -1, toast: false, reach: 0 };
  if (visitors.length !== 2 || visitors[0].trip.seat === visitors[1].trip.seat ||
      visitors.some(v => v.age < 8 || v.age >= 23 || v.trip.reverseAt !== undefined)) return solo;
  const [a,b] = visitors;
  const overlap = 15 - Math.abs(a.age - b.age);
  if (overlap < 3) return solo;
  const elapsed = Math.min(a.age,b.age) - 8;
  const talk = Math.min(6, overlap - 2);
  if (elapsed < talk) return { ...solo, speaker: elapsed < talk / 2 ? 0 : 1 };
  const t = elapsed - talk;
  if (t >= 2) return solo;
  return { speaker: -1, toast: true, reach: Math.min(1, t / .7, (2-t) / .7) };
}
