import { expect, it } from 'vitest';
import { elevationAt, elevationBand } from './elevation';

it('provides deterministic terrain height bands with coastal falloff', () => {
  expect(elevationAt(1540, 40)).toBe(elevationAt(1540, 40));
  expect(elevationAt(1540, 40)).toBeGreaterThan(elevationAt(1540, 900));
  expect(['alpine', 'foothill', 'upland', 'coastal']).toContain(elevationBand(1540, 40));
});
