import { approach, approachTime } from './excursions';
import { setback } from '../../art/town/forecourt';
import { expect, it } from 'vitest';
import { lots } from './harbor';
import { facadeHeight, groundPitch } from '../../art/town/projection';

it('keeps projected roofs clear of the steps immediately north of them', () => {
  const sites: typeof lots = {};
  for (const [id, [x, y, w, h]] of Object.entries(lots)) sites[id] = [x / 2, y / 2, w / 2, h / 2];
  for (const [id, north] of [
    ['castle', 'homes'],
    ['theatre', 'park'],
    ['restaurant', 'bank'],
    ['tower', 'brokerage'],
  ]) {
    const h = facadeHeight(id, sites);
    const clearance = sites[id][1] - setback(id) - h / groundPitch - sites[north][1];
    expect(clearance, id).toBeGreaterThanOrEqual(10);
    expect(h, id).toBeGreaterThan(0.8 * sites[id][3]);
  }
  expect(facadeHeight('hospital', sites) * 0.85 + setback('hospital') * groundPitch).toBeCloseTo(
    sites.hospital[3] * 0.85,
  );
});

it('walks from each public gate to its painted door and back', () => {
  const fronts = Object.keys(lots).filter((id) => setback(id));
  expect(fronts.length).toBeGreaterThan(20);
  for (const id of fronts) {
    const duration = approachTime(id);
    expect(approach(id, duration), id).toMatchObject({ x: 0, y: -2 * setback(id) });
    expect(approach(id, duration, true), id).toMatchObject({ x: 0, y: 0 });
  }
});
