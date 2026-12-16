import { expect, it } from 'vitest';
import { parkVocal } from './park';

it('keeps the vocal inside each two-second bar with an intro and a repeatable minute', () => {
  function phrase(index: number) {
    const notes: number[][] = [];
    let end = 0;
    parkVocal(index, (hz, at, duration) => {
      expect(hz).toBeGreaterThan(0);
      expect(at).toBeGreaterThanOrEqual(end);
      end = at + duration;
      expect(end).toBeLessThanOrEqual(2);
      notes.push([hz, at, duration]);
    });
    return notes;
  }
  expect(phrase(0)).toEqual([]);
  expect(phrase(2).length).toBeGreaterThan(0);
  for (let i = 0; i < 30; i++) expect(phrase(i)).toEqual(phrase(i + 30));
});
