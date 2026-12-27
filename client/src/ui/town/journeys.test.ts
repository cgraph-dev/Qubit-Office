import { expect, it } from 'vitest';
import { directions, lots } from './harbor';
import { excursion } from './excursions';
import {
  doorStep, journeyPhase,
  planRide,
  connectedWalk, reachableRide, rideToDoor, onward,
  timetable,
  lines,
  platform,
  reserveDeparture,
  services,
  vehicleAt,
  type Journey,
} from './journeys';
import { stopBenches } from './transit';

it('connects each boarding point and every shelter to the office', () => {
  for (const [x, y] of stopBenches) {
    const target = [x + 6, y];
    expect(directions(lots.tower[0], lots.tower[1], x + 6, y).slice(-2)).toEqual(target);
  }
});
it('dispatches every service to a reachable stop and follows one vehicle across the loop boundary', () => {
  for (const service of services) {
    for (const [line, { stops }] of lines.entries()) {
      const { calls, interval } = timetable(line);
      calls.forEach(({ stop: from }, i) => {
        const to = calls[(i + 2) % calls.length].stop;
        const j: Journey = { line, from, to, service, destination: stops[to][2] };
        expect(journeyPhase(j, 0)).toBe('walking');
        reserveDeparture(j, 8, []);
        const time = j.departure!;
        expect(journeyPhase(j, time - 1)).toBe('waiting');
        expect(journeyPhase(j, time)).toBe('riding');
        expect(journeyPhase(j, j.arrival!)).toBe('alighting');
        expect(journeyPhase(j, j.arrival! + 1)).toBe('arrived');
        for (const arrival of [true, false]) {
          const [sx, sy] = platform(j, arrival);
          const t = arrival ? j.arrival! : time;
          const bus = vehicleAt(line, t, j.vehicle!);
          expect(Math.hypot(sx - bus.x, sy - bus.y)).toBeLessThan(66);
          expect(vehicleAt(line, t + (arrival ? 1 : -1), j.vehicle!).index).toBe(bus.index);
        }
        const [x, y] = lots[j.destination];
        expect(directions(...platform(j, true), x, y).slice(-2)).toEqual([x, y]);
        const next = { ...j, departure: undefined };
        reserveDeparture(next, 8, [j]);
        expect(next.departure).toBeCloseTo(time + (service === 'bus' ? 0 : interval));
        expect(vehicleAt(line, time + .1, j.vehicle!).nextStop).toBe(calls[(i + 1) % calls.length].stop);
      });
    }
  }
});

it('boards near the walker across town and reaches another district', () => {
  for (const id of ['tower', 'station', 'hospital', 'park', 'airport', 'cinema']) {
    const [x, y] = lots[id];
    const j = planRide(x, y, 'bus', 2);
    const [a, b] = platform(j);
    expect(Math.hypot(x - a, y - b)).toBeLessThan(180);
    expect(j.destination).not.toBe(id);
  }
});
it('returns from a campsite, zoo fence and check-in to the same grid entrance', () => {
  for (const id of ['forest', 'zoo', 'airport', 'square']) {
    expect(excursion(id, 0, 9)).toMatchObject({ x: 0, y: 0, pose: 'walk' });
    expect(excursion(id, 4, 5)?.pose).not.toBe('walk');
    expect(excursion(id, 9, 0)).toMatchObject({ x: 0, y: 0, pose: 'walk' });
  }
});

it('distinguishes a valid zero-length walk from a cut-off or partial route', () => {
  expect(connectedWalk(() => [], 8, 8, 8, 8)).toEqual([]);
  expect(connectedWalk(() => [], 8, 8, 24, 8)).toBeUndefined();
  expect(connectedWalk(() => [16,8], 8, 8, 24, 8)).toBeUndefined();
});

it('needs a connected walk at both ends of a ride and can choose another stop', () => {
  const [x,y] = lots.tower;
  const nearest = platform(planRide(x,y,'bus',3));
  expect(reachableRide(x,y,'bus',3,lots,() => [])).toBeUndefined();
  const fallback = reachableRide(x,y,'bus',3,lots,(a,b,u,v) =>
    u === nearest[0] && v === nearest[1] ? [] : directions(a,b,u,v));
  expect(fallback).toBeDefined();
  expect(platform(fallback!.plan)).not.toEqual(nearest);
  expect(fallback!.route.slice(-2)).toEqual(platform(fallback!.plan));
});

it('shares four bus seats, queues overflow and frees a recalled rider’s seat without mixing taxis', () => {
  const riders: Journey[] = [];
  const book = (service: typeof services[number]) => {
    const j = planRide(120, 140, service, 12);
    reserveDeparture(j, 8, riders);
    riders.push(j);
    return j;
  };
  const first = book('bus');
  for (let i = 1; i < 4; i++) expect(book('bus').departure).toBe(first.departure);
  expect(riders.map(r => r.seat)).toEqual([0, 1, 2, 3]);
  expect(book('bus').departure).toBeGreaterThan(first.departure!);
  riders.splice(1, 1);
  expect(book('taxi').departure).toBeGreaterThan(first.departure!);
  expect(book('bus')).toMatchObject({ departure: first.departure, seat: 1 });
});

it('walks through stationary doors from the reserved bench and clears before boarding resumes', () => {
  for (const line of lines.keys()) {
    const { calls } = timetable(line);
    for (const [i, call] of calls.entries()) {
      const to = calls[(i + 1) % calls.length].stop;
      const group: Journey[] = [];
      for (let seat = 0; seat < 4; seat++) {
        const j: Journey = { line, from: call.stop, to, destination: lines[line].stops[to][2],
          service: 'bus', boardOffset: [-14, 2, 19, 19][seat] };
        reserveDeparture(j, 10, group);
        group.push(j);
        for (const exit of [false, true]) {
          const time = exit ? j.arrival! : j.departure!;
          const start = time + seat * .15 - (exit ? 0 : .95);
          expect(journeyPhase(j, start + .25)).toBe(exit ? 'alighting' : 'boarding');
          const pose = vehicleAt(line, time, j.vehicle!);
          expect(vehicleAt(line, start + .25, j.vehicle!).index).toBe(pose.index);
          const curb = doorStep(j, start + (exit ? .5 : 0), exit);
          const [x,y] = platform(j, exit);
          expect(curb.x).toBeCloseTo(x + (exit ? 0 : j.boardOffset!));
          expect(curb.y).toBeCloseTo(y);
          expect(doorStep(j, start + (exit ? 0 : .5), exit).alpha).toBeCloseTo(0);
        }
        expect(journeyPhase(j, j.arrival! + .99)).toBe('arrived');
      }
    }
  }
});

it('carries idle visitors toward unlisted venues and preserves the last walk', {timeout: 20000}, () => {
  const named = new Set(lines.flatMap(l => l.stops.map(s => s[2])));
  const served = new Set<number>();
  const extra = new Set<string>();
  for (const [site, [u, v]] of Object.entries(lots)) {
    for (const [line,{ stops }] of lines.entries()) for (const [from,[a, b]] of stops.entries()) {
      // Retain both fixed phases and sample the boarding window at each
      // platform. A relocated stop shifts its scheduled departure.
      const call=timetable(line).calls.find(c=>c.stop===from)!;
      const direct = directions(2*a, 2*b, u, v);
      for(const now of [0,5,call.departure-1.5]) {
        // A nearby bus can beat walking only during part of its timetable.
        const ride = rideToDoor(2*a, 2*b, site, 'taxi', lots, directions, direct, now);
        if (!ride) continue;
        const { plan, route } = ride;
        served.add(plan.line);
        if (!named.has(site)) extra.add(site);
        expect(route.length ? route.slice(-2) : [2*a, 2*b]).toEqual(platform(plan));
        reserveDeparture(plan, now, []);
        expect(plan.arrival!).toBeGreaterThan(plan.departure!);
        const last = onward(plan, lots, directions);
        expect(last.destination).toBe(site);
        expect(last.route.length ? last.route.slice(-2) : platform(plan, true)).toEqual([u,v]);
        expect(route.length + last.route.length).toBeLessThan(direct.length);
        expect(rideToDoor(2*a, 2*b, site, 'bus', lots, () => [], direct, now)).toBeUndefined();
      }
    }
  }
  expect([...served].sort()).toEqual(lines.map((_,i) => i));
  expect(extra.size).toBeGreaterThan(0);
});

it('boards sixty concurrent riders per line without selling a seat twice', () => {
  for (const [line, {stops}] of lines.entries()) {
    const riders: Journey[] = [];
    for (let i = 0; i < 60; i++) {
      const j: Journey = { line, from: 0, to: 1, destination: stops[1][2], service: 'bus' };
      reserveDeparture(j, 12, riders);
      expect(j.departure).toBeGreaterThan(12);
      expect(j.arrival).toBeGreaterThan(j.departure!);
      expect(j.departure!).toBeGreaterThanOrEqual(riders.at(-1)?.departure ?? 0);
      riders.push(j);
    }
    const tickets = riders.map(j => [j.vehicle, j.departure, j.seat].join('/'));
    expect(new Set(tickets).size).toBe(60);
    expect(new Set(riders.map(j => j.departure)).size).toBe(15);
  }
});

import { departures } from './stationPanel';

it('offers only real, scheduled bus destinations on each platform including shared stops', () => {
  lines.forEach(({stops},line) => stops.forEach(([x,y],from)=>{
    const trips = departures(x*2,y*2).filter(t=>t.line===line);
    expect(trips).toHaveLength(stops.length-1);
    for(const trip of trips){
      expect(trip.from).toBe(from);
      expect(trip.to).not.toBe(from);
      expect(platform(trip)).toEqual([x*2,y*2]);
      reserveDeparture(trip, 2, []);
      expect(trip.arrival!).toBeGreaterThan(trip.departure!);
      expect(journeyPhase(trip,trip.arrival!+3)).toBe('arrived');
    }
  }));
  expect(departures(-1,-1)).toEqual([]);
});
