import { expect, it } from 'vitest';
import { districtFor, districtZones } from './districtZones';

it('keeps six named zones with non-overlapping destination ownership', () => {
  expect(Object.keys(districtZones)).toHaveLength(6);
  const sites = Object.values(districtZones).flat();
  expect(new Set(sites).size).toBe(sites.length);
  expect(districtFor.get('hall')).toBe('center');
  expect(districtFor.get('airport')).toBe('north');
  expect(districtFor.get('beach')).toBe('south');
});
