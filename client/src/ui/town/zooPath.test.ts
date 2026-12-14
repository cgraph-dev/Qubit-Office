import { it, expect } from 'vitest';
import { passageAt, visitLength, zooTour } from './excursions';
import { animalCycle, feedingRail } from './zooPath';
import { keeperWalk } from './zooPassage';

it('matches every map approach, stop and return to the correct side of the barriers', () => {
  const seen = new Set<string>();
  for (let age = 0; age < visitLength('zoo'); age += 0.025) {
    const tour = zooTour(age),
      walk = passageAt(age);
    if (!tour) {
      expect(walk).toBeUndefined();
      continue;
    }
    if (tour.index === undefined) {
      expect(walk).toBeDefined();
      const leg = keeperWalk(walk!.index, walk!.progress);
      seen.add(leg.gallery);
      expect(leg.y - 5).toBeGreaterThan(148);
      expect(leg.x).toBeGreaterThanOrEqual(20);
      expect(leg.x).toBeLessThanOrEqual(364);
      expect(tour.elapsed).toBe(age);
    } else {
      expect(walk).toBeUndefined();
      const rail = feedingRail(tour.index, tour.elapsed);
      seen.add(String(tour.index));
      expect(rail.y - 4).toBeGreaterThan(95);
      expect(rail.y + 4).toBeLessThan(129);
      if (rail.progress > 0) expect(rail.x).toBe(tour.index % 2 ? 287 : 95);
    }
  }
  expect([...seen]).toEqual(['supplies', '0', 'aviary', '1', 'tunnel', '2', '3']);
});
it.each([0, 1, 2, 3])('rests, wakes for feeding, then releases the rail in habitat %i', (i) => {
  const quiet = 21 - 7 * i;
  expect(animalCycle(i, quiet, 0)).toEqual({ rest: 1, respond: 0 });
  expect(animalCycle(i, quiet + 9, 0)).toEqual({ rest: 0, respond: 0 });
  const rail = feedingRail(i, 2);
  expect(animalCycle(i, quiet, rail.progress)).toEqual({ rest: 0, respond: 1 });
  expect(feedingRail(i, 0.5).progress).toBe(0);
  expect(feedingRail(i, 4)).toMatchObject({ progress: 0, x: 192 });
});
