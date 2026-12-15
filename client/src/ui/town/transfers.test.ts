import { expect, it } from 'vitest';
import { lots, directions } from './harbor';
import { connectRide, onward, lines, platform, railFor, reserveDeparture, ridingPose, type Journey } from './journeys';
import { railLines, trainAt } from './railSchedule';

function feeder(line: number, from: number): Journey {
  const to = (from + 1) % lines[line].stops.length;
  return { service: 'bus', line, from, to, destination: lines[line].stops[to][2] };
}

it('connects each train by foot on the real map and exits to the destination door', () => {
  for (const [index, rail] of railLines.entries()) {
    const first = connectRide(feeder(index, 2), 0, lots, directions);
    const change = onward(first, lots, directions);
    const ride = change.next!;
    expect(ride, rail.code).toBeDefined();
    expect(railFor(ride)).toBe(rail);
    expect(change.route.slice(-2)).toEqual(platform(ride));
    expect(ride.departure).toBeUndefined();
    reserveDeparture(ride, 39, []);
    for (const exit of [false, true]) {
      const t = exit ? ride.arrival! + .5 : ride.departure! - .5;
      const pos = ridingPose(ride, t);
      expect(trainAt(index, t).stopped).toBe(true);
      expect(pos.x).toBe(platform(ride, exit)[0]);
      expect(Math.abs(pos.y-platform(ride, exit)[1])).toBeLessThan(45);
    }
    const last = onward(ride, lots, directions);
    expect(last.destination).toBe(rail.stops[1][2]);
    expect(last.route.slice(-2)).toEqual(lots[last.destination].slice(0,2));
    const failed = onward(first, lots, (x,y,u,v) => u === platform(ride)[0] ? [] : directions(x,y,u,v));
    expect(failed.next).toBeUndefined();
    expect(failed.destination).toBe(ride.destination);
    expect(onward(first, lots, () => [])).toEqual({ destination: '', route: [] });
  }
});

it('limits transfers to public rides and shares seats until the train fills', () => {
  const taxi = { ...feeder(0,2), service: 'taxi' as const };
  expect(connectRide(taxi, 0, lots, directions)).toBe(taxi);
  const rail = connectRide(feeder(0,2), 0, lots, directions).next!;
  const group: Journey[] = [];
  for (let i=0; i<5; i++) {
    const j = { ...rail };
    reserveDeparture(j, 8, group);
    group.push(j);
  }
  expect(group.map(r => r.seat)).toEqual([0,1,2,3,0]);
  expect(group[4].departure! - group[0].departure!).toBeCloseTo(railLines[0].period);
});

it('connects the eastern buses at shared destinations without reserving the second leg', () => {
  for (const line of [2,3,4]) {
    const options = lines[line].stops.map((_,i) => connectRide(feeder(line,i), i, lots, directions));
    const first = options.find(o => o.next)!;
    expect(first, String(line)).toBeDefined();
    const change = onward(first, lots, directions);
    expect(change.next?.line).not.toBe(line);
    expect(change.next?.departure).toBeUndefined();
    expect(change.route.length ? change.route.slice(-2) : platform(first,true)).toEqual(platform(change.next!));
  }
});
