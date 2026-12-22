import { expect, it } from 'vitest';
import { directions, lots } from './harbor';
import { connectedWalk, connectRide, onward, platform, reserveDeparture, throughTramLine, type Journey, lines } from './journeys';
import { throughTramAt, throughTramCalls, throughTramPeriod, throughTramStops } from './throughTram';

it('keeps the citywide tram in the required order and reaches each destination door', () => {
  expect(throughTramStops.map(stop => stop[2])).toEqual(['station', 'hall', 'airport', 'beach']);
  for (const [x, y, site] of throughTramStops) {
    const door = lots[site];
    expect(door, site).toBeDefined();
    expect(connectedWalk(directions, x * 2, y * 2, door[0], door[1]), site).toBeDefined();
  }
});

it('samples a finite moving pose and a timed call for every tram leg', () => {
  expect(throughTramPeriod).toBeGreaterThan(throughTramStops.length * 2);
  expect(throughTramCalls).toHaveLength(throughTramStops.length);
  for (const call of throughTramCalls) {
    expect(call.duration).toBeGreaterThan(0);
    const pose = throughTramAt(call.departure + call.duration / 2);
    expect(Number.isFinite(pose.x)).toBe(true);
    expect(Number.isFinite(pose.y)).toBe(true);
    expect(Number.isFinite(pose.angle)).toBe(true);
  }
});

it('reserves every citywide tram destination without losing the final door', () => {
  for (let to = 1; to < throughTramStops.length; to++) {
    const ride: Journey = {
      line: throughTramLine, from: 0, to, service: 'tram',
      destination: throughTramStops[to][2],
    };
    reserveDeparture(ride, 40, []);
    expect(ride.arrival).toBeGreaterThan(ride.departure!);
    expect(platform(ride, true).slice(0, 2)).toEqual(lots[ride.destination].slice(0, 2));
    expect(onward(ride, lots, directions).destination).toBe(ride.destination);
  }
});

it('offers the through-tram as a real transfer from the central bus circuit', () => {
  const first: Journey = { line: 0, from: 1, to: 2, service: 'bus', destination: lines[0].stops[2][2] };
  const transfers = Array.from({ length: 64 }, (_, seed) => connectRide(first, seed, lots, directions));
  expect(transfers.some(ride => ride.next?.line === throughTramLine)).toBe(true);
});
