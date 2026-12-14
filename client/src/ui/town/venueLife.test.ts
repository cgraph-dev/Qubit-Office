import { expect, it } from 'vitest';
import { departmentIds } from '../../../../shared/companies';
import { repertoire } from './repertoire';
import { stops } from './scene';
import { hasWorkrooms, venueSequence } from './venueLife';

it('keeps leisure lots desk free and department rooms accessible', () => {
  for (const id of [
    'zoo',
    'forest',
    'court',
    'beach',
    'garden',
    'dungeon',
    'pool',
    'farm',
    'park',
    'marina',
    'football',
  ])
    expect(hasWorkrooms(id), id).toBe(false);
  for (const id of departmentIds) expect(hasWorkrooms(id), id).toBe(true);
});

it('keeps dedicated tours intact and reaches each venue routine automatically across visits', () => {
  const catalog = repertoire();
  const seen = new Set();
  for (const site of new Set(catalog.map((row) => row[0]))) {
    const choices = catalog.filter((row) => row[0] === site);
    const dedicated = site === 'football' || stops.some((s) => s === site);
    for (let visit = 0; visit < choices.length * 2; visit++)
      for (let age = 0; age < 24; age += 0.25) {
        const phase = venueSequence(age, 24, dedicated, choices.length, visit);
        if (dedicated && !visit) expect(phase).toEqual({ index: -1, elapsed: age });
        if (phase.index >= 0) seen.add(choices[phase.index]);
      }
  }
  expect(seen.size).toEqual(catalog.length);
});

it('gives short visits a complete action and rotates it after the dedicated tour', () => {
  expect(venueSequence(3, 6, true, 2, 1)).toEqual({ index: 0, elapsed: 4 });
  expect(venueSequence(6, 6, true, 2, 1)).toEqual({ index: 0, elapsed: 8 });
  expect(venueSequence(3, 6, true, 2, 2)).toEqual({ index: -1, elapsed: 3 });
  expect(venueSequence(3, 6, true, 2, 3)).toEqual({ index: 1, elapsed: 4 });
});
