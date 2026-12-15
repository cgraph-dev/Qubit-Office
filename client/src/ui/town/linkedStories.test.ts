import { expect, it } from 'vitest';
import { linkedStories } from './linkedStories';
import { repertoire } from './repertoire';
import { nextAddress } from './idle';

it('keeps museum discoveries with the same visitor through the cave and observatory', () => {
  const cues = repertoire();
  const stories = linkedStories(cues);
  const a = 'a';
  const school = stories.program('school', a, 0);
  stories.observe(a, 'school', school, 5, 16);
  expect(stories.next(a, new Set(['cave']))).toBeUndefined();
  expect(stories.next(a, new Set())).toBe('cave');
  expect(stories.cargo('b')).toBeUndefined();
  const cave = stories.program('cave', a, 0);
  stories.observe(a, 'cave', cave, 1, 16);
  expect(stories.cargo(a)).toBe('map');
  stories.observe(a, 'cave', cave, 7, 16);
  expect(stories.cargo(a)).toBe('crystal');
  expect(stories.next(a, new Set())).toBe('castle');
  stories.observe(a, 'castle', stories.program('castle', a, 0), 13, 16);
  expect(stories.cargo(a)).toBeUndefined();
  expect(stories.next(a, new Set())).toBeUndefined();
  stories.forget(a);
  stories.observe(a, 'school', school, 5, 16);
  expect(stories.cargo(a)).toBe('map');
  expect(cues.filter(c => c[0] === 'market')[stories.program('market', a, 2, 0)][4]).toBe('bakery');
});

it('weighs leisure by local time and trip length without starving the less popular gate', () => {
  const pick = (hour: number, minutes: number, seen = new Set<string>()) =>
    nextAddress(['park','homes'], seen, new Set(), () => .5, {hour, minutes, distance: s => s === 'park' ? 350 : 0});
  expect(pick(9, 15)).toBe('park');
  expect(pick(9, 1)).toBe('homes');
  expect(pick(23, 15)).toBe('homes');
  expect(pick(9, 15, new Set(['park']))).toBe('homes');
});
