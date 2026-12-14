import { it, expect } from 'vitest';
import { repertoire } from './repertoire';
import { landmarks } from './map';
import { timeline, timing } from './performances';
it('assigns 123 local routines to 48 destinations outside HQ', () => {
  const cues = repertoire();
  expect(cues).toHaveLength(123);
  expect(new Set(cues.map((c) => c[5])).size).toBe(123);
  expect(new Set(cues.map((c) => c[0]))).toEqual(
    new Set(
      landmarks()
        .map((l) => l[0])
        .filter((id) => id !== 'tower'),
    ),
  );
});
it('approaches before performing and returns to the exit', () => {
  expect(timeline(0).approach).toBe(0);
  expect(timeline(1).walking).toBe(true);
  expect(timeline(4)).toMatchObject({ progress: 0.5, approach: 1, active: true, walking: false });
  expect(timeline(7).walking).toBe(true);
  expect(timeline(9)).toMatchObject({ approach: 0, walking: false, active: false });
});
it('awards only timed taps and offers a stationary target in reduced motion', () => {
  expect(timing(0, false).hit).toBe(false);
  expect(timing(1 / 2.7, false).hit).toBe(true);
  expect(timing(1 / 1.35, false).hit).toBe(false);
  expect(timing(0, true)).toEqual({ position: 0.5, hit: true });
});
