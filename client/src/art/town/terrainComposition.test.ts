import { expect, it } from 'vitest';
import { terrainBlendMask, terrainPairMask } from './terrainComposition';

it('keeps terrain transition masks deterministic and bounded', () => {
  const a = terrainBlendMask(12, 14, 128, 96, 7);
  expect(a).toBe(terrainBlendMask(12, 14, 128, 96, 7));
  expect(a).toBeGreaterThanOrEqual(0);
  expect(a).toBeLessThanOrEqual(1);
});

it('provides deterministic pairwise masks for every terrain transition', () => {
  const kinds = ['meadow', 'forest', 'sand', 'rock'] as const;
  for (const from of kinds) for (const to of kinds) {
    const a = terrainPairMask(22, 38, 128, 96, from, to, 11);
    expect(a).toBe(terrainPairMask(22, 38, 128, 96, from, to, 11));
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThanOrEqual(1);
  }
});
