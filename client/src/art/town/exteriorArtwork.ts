export type ExteriorArtworkRole = 'plant' | 'animal' | 'structure';

// Every exterior family gets an explicit authored variant. Renderers can use
// this registry instead of silently falling back to one shared sprite.
const variants: Record<ExteriorArtworkRole, readonly string[]> = {
  plant: ['meadow-bed', 'civic-planter', 'grove-tree', 'coast-palm', 'crystal-pine', 'hearth-orchard'],
  animal: ['farm-livestock', 'zoo-waterfowl', 'zoo-savanna', 'coast-seabird', 'mountain-wildlife'],
  structure: ['civic-stone', 'transit-steel', 'theatre-brick', 'coast-boardwalk', 'crystal-portal', 'hearth-timber'],
};

const hash = (value: string) => {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  return h >>> 0;
};

export function exteriorArtworkVariant(site: string, role: ExteriorArtworkRole) {
  const set = variants[role];
  return set[hash(`${role}:${site}`) % set.length];
}

export type ExteriorArtworkSet = Record<ExteriorArtworkRole, string>;

/** Resolve all authored exterior roles for a site in one deterministic pass. */
export function exteriorArtworkForSite(site: string): ExteriorArtworkSet {
  return {
    plant: exteriorArtworkVariant(site, 'plant'),
    animal: exteriorArtworkVariant(site, 'animal'),
    structure: exteriorArtworkVariant(site, 'structure'),
  };
}

/** Coverage manifest used by the renderer gate. Empty or duplicate site IDs are invalid. */
export function exteriorArtworkCoverage(sites: readonly string[]) {
  const seen = new Set<string>();
  const coverage = new Map<string, ExteriorArtworkSet>();
  for (const site of sites) {
    if (!site || seen.has(site)) continue;
    seen.add(site);
    coverage.set(site, exteriorArtworkForSite(site));
  }
  return coverage;
}

export function exteriorArtworkManifest() {
  return Object.fromEntries((['plant', 'animal', 'structure'] as const).map(role => [role, [...variants[role]]]));
}
