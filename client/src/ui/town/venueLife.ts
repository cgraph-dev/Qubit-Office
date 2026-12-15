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

// Long performances retain a single entry and exit, even across camera changes.
export function stayLength(site: string, fallback: number) {
  return site === 'cinema' || site === 'theatre' ? 168 : fallback;
}

export function programme(site: string, age: number, duration: number, cues: readonly (readonly unknown[])[]) {
  if (duration < 168 || (site !== 'cinema' && site !== 'theatre')) return;
  const act = site === 'cinema'
    ? age < 8 ? 'pop' : age < 160 ? 'movie' : 'date'
    : age < 8 ? 'curtain' : age < 160 ? 'sing' : 'bow';
  const index = cues.findIndex(cue => cue[4] === act);
  if (index < 0) return;
  const elapsed = age < 8 ? age : age >= 160 ? age - 160 : age < 9.5 ? age - 8 : age > 158.5 ? age - 152 : 1.5 + 5 * (age - 9.5) / 149;
  return { index, elapsed };
}
