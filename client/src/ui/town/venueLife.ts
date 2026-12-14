import { sceneAt } from './idle';

// A room is a workplace only where visitors could reasonably sit down to work.
// Room notes are preserved even when a venue no longer advertises a desk floor.
const workplaces = new Set(
  'hall hotel hospital police school studio tech bank exchange brokerage airport depot fire market station base port cinema theatre restaurant cafe arcade alley trailers'.split(
    ' ',
  ),
);
export function hasWorkrooms(site: string) {
  return workplaces.has(site);
}

// Keep a whole match, tour or swim together. A subsequent visit can use
// the secondary stage. A camera change never starts the outing again.
export function venueSequence(
  age: number,
  duration: number,
  dedicated: boolean,
  count: number,
  visit: number,
) {
  if (!count || (dedicated && visit % 2 === 0)) return { index: -1, elapsed: age };
  return sceneAt(age, count, duration, dedicated ? Math.floor(visit / 2) : visit);
}
