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
    for (const visit of [0, 1])
      for (let age = 0; age < 24; age += 0.25) {
        const phase = venueSequence(age, 24, dedicated, choices.length, visit);
        if (dedicated && !visit) expect(phase).toEqual({ index: -1, elapsed: age });
        if (phase.index >= 0) seen.add(choices[phase.index]);
      }
  }
  expect(seen.size).toEqual(catalog.length);
});
