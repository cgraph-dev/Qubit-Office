import { expect, it } from 'vitest';
import { exteriorArtworkManifest, exteriorArtworkVariant } from './exteriorArtwork';

it('keeps explicit plant, animal and structural variants per exterior site', () => {
  const manifest = exteriorArtworkManifest();
  expect(Object.keys(manifest)).toEqual(['plant', 'animal', 'structure']);
  for (const role of ['plant', 'animal', 'structure'] as const) {
    expect(manifest[role].length).toBeGreaterThan(3);
    expect(exteriorArtworkVariant('airport', role)).toBeTruthy();
    expect(exteriorArtworkVariant('airport', role)).toBe(exteriorArtworkVariant('airport', role));
  }
});
