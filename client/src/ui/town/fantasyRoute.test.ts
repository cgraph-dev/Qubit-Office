import { expect, it } from 'vitest';
import { trailAt } from './fantasyRoute';
import { venueSequence } from './venueLife';
import { repertoire } from './repertoire';

it('reaches all chambers from idle visits without replacing even cave/dungeon encounters', () => {
  const seen = new Set<string>();
  for (const site of ['cemetery', 'castle', 'cave', 'dungeon']) {
    const cues = repertoire().filter((c) => c[0] === site);
    for (let visit = 0; visit < 4; visit++)
      for (let age = 0; age < 24; age += 0.25) {
        const { index, elapsed } = venueSequence(age, 24, true, cues.length, visit);
        const s = trailAt(site, cues[index]?.[4], visit, elapsed, 24, false, false);
        if ((site === 'cave' || site === 'dungeon') && visit % 2 === 0) expect(s).toBeUndefined();
        if (s) seen.add(s.room);
      }
  }
  expect(seen.size).toBe(26);
});
it.each([false, true])(
  'retracts the gate before crossing and resets at every threshold (pair %s)',
  (pair) => {
    const sample = (room: number, p: number) =>
      trailAt('dungeon', 'rune', 1, ((room + p) * 8) / 3, 8, false, pair);
    for (let room = 0; room < 2; room++) {
      expect(sample(room, 0)).toMatchObject({ plate: false, gate: 0, x: 12 });
      expect(sample(room, 0.26)?.helperPlate).toBe(pair);
      expect(sample(room, 0.4)?.gate).toBeLessThan(1);
      expect(sample(room, 0.5)).toMatchObject({ plate: true, gate: 1, x: 166 });
      expect(sample(room, 0.9)).toMatchObject({ gate: 1, walking: true });
    }
    expect(sample(2, 0.5)?.room).toBe('treasure');
  },
);
it('keeps the path open after recall and holds still when motion is reduced', () => {
  const sample = (age: number, still: boolean, pair: boolean) =>
    trailAt('dungeon', 'rune', 1, age, 8, still, pair);
  expect(sample(1.6, false, true)?.gate).toBe(1);
  expect(sample(1.8, false, false)?.gate).toBe(1);
  expect(sample(0, true, false)).toEqual(sample(7, true, false));
  expect(trailAt('castle', undefined, 2, 16, 16, false, false)?.souvenir).toBe(4);
});

it('opens the same candle garden from both haunted sites before their paths diverge', () => {
  for (const [site, action, next] of [['castle', 'ghost', 'supper'], ['cemetery', 'light', 'chapel']]) {
    const at = (age: number) => trailAt(site, action, 0, age, 8, false, true);
    expect(at(0)).toMatchObject({ room: 'garden', gate: 0 });
    expect(at(1.5)).toMatchObject({ room: 'garden', gate: 1 });
    expect(at(3)?.room).toBe(next);
  }
});
