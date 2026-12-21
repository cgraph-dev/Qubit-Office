import { landings, voyage } from './yacht';

/** Shared infrastructure contract for the city audit and runtime validators.
 * Coordinates are in the harbor map's world units. This is deliberately data
 * first so the map, path tests and future editor can consume one plan. */
export type InfrastructurePoint = readonly [number, number];

export const districtPlan = {
  northwest: ['forest', 'suburb'],
  culture: ['station', 'theatre', 'cafe', 'square'],
  civic: ['hall', 'hotel', 'hospital', 'police'],
  downtown: ['exchange', 'brokerage', 'market', 'restaurant', 'tower', 'bank', 'tech', 'arcade', 'pingpong'],
  alpine: ['cave', 'homes'],
  east: ['farm', 'alley', 'trailers', 'base', 'borough', 'studio', 'cinema', 'cabaret', 'redstreet', 'vice'],
  waterfront: ['fire', 'depot', 'port', 'marina', 'prison'],
  recreation: ['airport', 'school', 'park', 'zoo', 'court', 'football', 'pool', 'beach', 'garden'],
  memorial: ['castle', 'cemetery', 'dungeon'],
  offshore: ['island'],
} as const;

export const criticalAccess = {
  police: { primary: 'police', alternates: ['hall', 'hospital', 'station'] },
  station: { primary: 'station', alternates: ['hall', 'airport', 'port'] },
  beach: { primary: 'beach', alternates: ['pool', 'airport', 'marina'] },
  estate: { primary: 'island', alternates: ['vice', 'marina', 'airport'] },
  hospital: { primary: 'hospital', alternates: ['hall', 'police', 'station'] },
  fire: { primary: 'fire', alternates: ['depot', 'port', 'beach'] },
  airport: { primary: 'airport', alternates: ['station', 'cave', 'borough'] },
  harbor: { primary: 'port', alternates: ['marina', 'depot', 'beach'] },
  prison: { primary: 'prison', alternates: ['port', 'fire', 'beach'] },
  cave: { primary: 'cave', alternates: ['airport', 'castle', 'station'] },
} as const;

export const utilitySites = [
  { id: 'power-substation', kind: 'power', at: [368, 680] as InfrastructurePoint, serves: ['civic', 'downtown', 'culture'] },
  { id: 'water-treatment', kind: 'water', at: [520, 724] as InfrastructurePoint, serves: ['civic', 'downtown', 'waterfront'] },
  { id: 'waste-recycling', kind: 'waste', at: [300, 742] as InfrastructurePoint, serves: ['northwest', 'culture', 'waterfront'] },
  { id: 'road-maintenance', kind: 'maintenance', at: [240, 720] as InfrastructurePoint, serves: ['northwest', 'culture', 'civic'] },
] as const;

export const floodZones = [
  { id: 'south-harbor', bounds: [0, 690, 1300, 310] as const, shelters: ['hall', 'station'] },
  { id: 'marina-edge', bounds: [1300, 680, 1024, 280] as const, shelters: ['tower', 'hotel'] },
  { id: 'estate-shore', bounds: [1816, 760, 508, 240] as const, shelters: ['island', 'airport'] },
] as const;

export const ferryRoute = {
  terminal: landings[0],
  island: landings[1],
  emergencyFallback: 'airport',
  periodSeconds: 2 * voyage,
} as const;

/** Systems called out by the audit package that need a visible map anchor. */
export const citySystems = [
  { id: 'tram-spine', kind: 'tram', at: [196, 286] as InfrastructurePoint, label: 'tram' },
  { id: 'station-interchange', kind: 'bus', at: [180, 304] as InfrastructurePoint, label: 'bus / taxi' },
  { id: 'university-campus', kind: 'campus', at: [900, 520] as InfrastructurePoint, label: 'research' },
  { id: 'sports-complex', kind: 'sports', at: [680, 112] as InfrastructurePoint, label: 'sports' },
  { id: 'mountain-visitor-centre', kind: 'visitor', at: [1090, 170] as InfrastructurePoint, label: 'visitor' },
  { id: 'harbor-freight-gate', kind: 'freight', at: [380, 770] as InfrastructurePoint, label: 'freight' },
  { id: 'waterfront-services', kind: 'coastguard', at: [760, 748] as InfrastructurePoint, label: 'coast guard' },
] as const;

export type InfrastructureCheck = { id: string; ok: boolean; detail: string };

export function validateInfrastructure(
  route: (from: string, to: string) => readonly number[],
  known: ReadonlySet<string>,
): InfrastructureCheck[] {
  const checks: InfrastructureCheck[] = [];
  const add = (id: string, ok: boolean, detail: string) => checks.push({ id, ok, detail });
  const connected = (from: string, to: string) =>
    known.has(from) && known.has(to) && route(from, to).length > 2;
  for (const [id, plan] of Object.entries(criticalAccess)) {
    add(id + ':primary', connected('tower', plan.primary),
      'HQ access to ' + plan.primary);
    for (const alt of plan.alternates)
      add(id + ':alternate:' + alt, connected(plan.primary, alt) && connected(alt, plan.primary),
        'two-way access between ' + plan.primary + ' and ' + alt);
  }
  for (const site of utilitySites)
    add('utility:' + site.id, site.serves.length >= 2 && site.serves.every(id => Object.hasOwn(districtPlan, id)), 'service coverage declared for ' + site.serves.join(', '));
  for (const zone of floodZones)
    add('flood:' + zone.id, zone.shelters.length >= 2 && zone.shelters.every(id => known.has(id)), 'evacuation shelters declared');
  for (const system of citySystems)
    add('system:' + system.id, system.label.length > 0, system.label + ' map anchor configured');
  add('ferry:terminal', ferryRoute.periodSeconds > 0, 'scheduled ferry terminal configured');
  add('ferry:fallback', known.has(ferryRoute.emergencyFallback), 'emergency fallback facility exists');
  return checks;
}
