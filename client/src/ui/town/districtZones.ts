export type DistrictZone = 'northwest' | 'west-central' | 'center' | 'north' | 'east' | 'south';

export const districtZones: Record<DistrictZone, readonly string[]> = {
  northwest: ['fair', 'zoo', 'park', 'pool', 'court', 'football'],
  'west-central': ['theatre', 'station', 'cinema', 'culture', 'museum'],
  center: ['hall', 'hospital', 'police', 'hotel', 'exchange', 'brokerage'],
  north: ['airport', 'cave', 'forest', 'castle', 'mountain'],
  east: ['homes', 'suburb', 'trailers', 'cabaret', 'alley', 'base', 'depot'],
  south: ['port', 'marina', 'beach', 'prison', 'restaurant', 'waterfront'],
};

export const districtFor = new Map<string, DistrictZone>(
  Object.entries(districtZones).flatMap(([zone, sites]) => sites.map(site => [site, zone as DistrictZone] as const)),
);
