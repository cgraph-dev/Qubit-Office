import { expect, it } from 'vitest';
import { directions, lots } from './harbor';
import { excursion } from './excursions';
import {
  journeyPhase,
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
it('keeps scheduled riders aboard the same vehicle until the opposite stop', () => {
  for (const service of services)
    for (const line of lines.keys())
      for (const reverse of [true, false]) {
        const j: Journey = {
          line,
          reverse,
          service,
          destination: line ? (reverse ? 'borough' : 'island') : reverse ? 'airport' : 'base',
        };
        expect(journeyPhase(j, 0)).toBe('walking');
        reserveDeparture(j, 8, []);
        const time = j.departure!;
        expect(journeyPhase(j, time - 1)).toBe('waiting');
        expect(journeyPhase(j, time)).toBe('riding');
        expect(vehicleAt(line, time).x).toBe(platform(j)[0]);
        expect(vehicleAt(line, time + 8).x).toBe(platform(j, true)[0]);
        expect(journeyPhase(j, time + 8)).toBe('arrived');
        const [x, y] = lots[j.destination];
        expect(directions(...platform(j, true), x, y).slice(-2)).toEqual([x, y]);
        const next = { ...j, departure: undefined };
        reserveDeparture(next, 8, [j]);
        expect(next.departure).toBe(time + 20);
      }
});
it('returns from a campsite, zoo fence and check-in to the same grid entrance', () => {
  for (const id of ['forest', 'zoo', 'airport', 'square']) {
    expect(excursion(id, 0, 9)).toMatchObject({ x: 0, y: 0, pose: 'walk' });
    expect(excursion(id, 4, 5)?.pose).not.toBe('walk');
    expect(excursion(id, 9, 0)).toMatchObject({ x: 0, y: 0, pose: 'walk' });
  }
});
