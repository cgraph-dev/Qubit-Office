import { expect, it } from 'vitest';
import { exteriorArtworkCoverage, exteriorArtworkManifest, exteriorArtworkVariant } from './exteriorArtwork';
import { lots as mainlandLots } from '../../ui/town/streets';
import { expanded } from '../../ui/town/expansion';
import { lots as harborLots } from '../../ui/town/harbor';

it('keeps explicit plant, animal and structural variants per exterior site', () => {
  const manifest = exteriorArtworkManifest();
  expect(Object.keys(manifest)).toEqual(['plant', 'animal', 'structure']);
  for (const role of ['plant', 'animal', 'structure'] as const) {
    expect(manifest[role].length).toBeGreaterThan(3);
    expect(exteriorArtworkVariant('airport', role)).toBeTruthy();
    expect(exteriorArtworkVariant('airport', role)).toBe(exteriorArtworkVariant('airport', role));
  }
});

it('covers every authored town, annex and harbor lot with all exterior roles', () => {
  const sites = [...new Set([
    ...Object.keys(mainlandLots), ...Object.keys(expanded), ...Object.keys(harborLots),
  ])];
  const coverage = exteriorArtworkCoverage(sites);
  expect(coverage.size).toBe(sites.length);
  for (const [site, art] of coverage) {
    expect(site).toBeTruthy();
    expect(new Set(Object.values(art)).size).toBe(3);
    for (const role of ['plant', 'animal', 'structure'] as const) expect(art[role]).toBeTruthy();
  }
});
