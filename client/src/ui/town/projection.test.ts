import { expect, it } from 'vitest';
import { lots } from './harbor';
import { facadeHeight, groundPitch } from './projection';

it('keeps projected roofs clear of the steps immediately north of them', () => {
  const sites: typeof lots = {};
  for (const [id, [x, y, w, h]] of Object.entries(lots)) sites[id] = [x / 2, y / 2, w / 2, h / 2];
  for (const [id, north] of [
    ['castle', 'homes'], ['theatre', 'park'], ['restaurant', 'bank'], ['tower', 'brokerage'],
  ]) {
    const h = facadeHeight(id, sites);
    const clearance = sites[id][1] - h / groundPitch - sites[north][1];
    expect(clearance, id).toBeGreaterThanOrEqual(10);
    expect(h, id).toBeGreaterThan(0.8 * sites[id][3]);
  }
  expect(facadeHeight('hospital', sites)).toBe(sites.hospital[3]);
});
