import { expect, it } from 'vitest';
import { departmentIds } from '../../../../shared/companies';
import { repertoire } from './repertoire';
import { stops } from './scene';
import { hasWorkrooms, venueSequence, programme, stayLength } from './venueLife';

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

it('holds the main feature between a single arrival and departure', () => {
  for(const [site,acts] of [['cinema',['pop','movie','date']],['theatre',['curtain','sing','bow']]] as const) {
    const cues=acts.map(act=>[0,0,0,0,act]);
    const length=stayLength(site,25);
    expect(length).toBe(168);
    for(const age of [10,65,112,158]){
      const phase=programme(site,age,length,cues)!;
      expect(phase.index).toBe(1);
      expect(phase.elapsed).toBeGreaterThanOrEqual(1.5);
      expect(phase.elapsed).toBeLessThan(6.5);
    }
    expect(programme(site,161,length,cues)?.index).toBe(2);
  }
});
