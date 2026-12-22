import { expect, it } from 'vitest';
import { terrainBlendMask } from './terrainComposition';

it('keeps terrain transition masks deterministic and bounded', () => {
  const a = terrainBlendMask(12, 14, 128, 96, 7);
  expect(a).toBe(terrainBlendMask(12, 14, 128, 96, 7));
  expect(a).toBeGreaterThanOrEqual(0);
  expect(a).toBeLessThanOrEqual(1);
});
