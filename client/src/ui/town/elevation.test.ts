import { expect, it } from 'vitest';
import { elevationAt, elevationBand, elevationCollision, elevationSortKey } from './elevation';

it('provides deterministic terrain height bands with coastal falloff', () => {
  expect(elevationAt(1540, 40)).toBe(elevationAt(1540, 40));
  expect(elevationAt(1540, 40)).toBeGreaterThan(elevationAt(1540, 900));
  expect(['alpine', 'foothill', 'upland', 'coastal']).toContain(elevationBand(1540, 40));
  expect(elevationSortKey(1540, 40)).toBeGreaterThan(40);
  expect(elevationCollision(1540, 40)).toBe(true);
});
