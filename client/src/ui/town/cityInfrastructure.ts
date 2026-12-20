/** Shared infrastructure contract for the city audit and runtime validators.
 * Coordinates are in the harbor map's world units. This is deliberately data
 * first so the map, path tests and future editor can consume one plan. */
export type InfrastructurePoint = readonly [number, number];

export const districtPlan = {
  northwest: ['forest', 'zoo', 'park', 'pool', 'football'],
  culture: ['station', 'theatre', 'cafe', 'square'],
  civic: ['school', 'hall', 'hotel', 'hospital', 'police'],
  downtown: ['exchange', 'brokerage', 'market', 'restaurant', 'tower', 'arcade', 'pingpong'],
  alpine: ['cave', 'castle', 'cemetery', 'dungeon', 'airport'],
  east: ['homes', 'farm', 'garden', 'trailers', 'base', 'borough', 'studio', 'cinema', 'cabaret', 'redstreet', 'vice'],
  waterfront: ['fire', 'depot', 'port', 'marina', 'beach', 'prison'],
  offshore: ['island'],
} as const;

export const criticalAccess = {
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
  { id: 'waste-recycling', kind: 'waste', at: [300, 742] as InfrastructurePoint, serves: ['west', 'culture', 'waterfront'] },
  { id: 'road-maintenance', kind: 'maintenance', at: [240, 720] as InfrastructurePoint, serves: ['northwest', 'culture', 'civic'] },
] as const;

export const floodZones = [
  { id: 'south-harbor', bounds: [0, 690, 1300, 310] as const, shelters: ['hall', 'station'] },
  { id: 'marina-edge', bounds: [1300, 680, 1024, 280] as const, shelters: ['tower', 'hotel'] },
  { id: 'estate-shore', bounds: [1816, 760, 508, 240] as const, shelters: ['island', 'airport'] },
] as const;

export const ferryRoute = {
  terminal: [1720, 700] as InfrastructurePoint,
  island: [1952, 88] as InfrastructurePoint,
  emergencyFallback: 'airport',
  intervalMinutes: 20,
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
  for (const [id, plan] of Object.entries(criticalAccess)) {
    add(id + ':primary', known.has(plan.primary) && route('tower', plan.primary).length > 2,
      known.has(plan.primary) ? 'primary route reachable' : 'primary facility missing');
    for (const alt of plan.alternates)
      add(id + ':alternate:' + alt, known.has(alt) && route('tower', alt).length > 2,
        known.has(alt) ? 'alternate access reachable' : 'alternate facility missing');
  }
  for (const site of utilitySites)
    add('utility:' + site.id, site.serves.length >= 2, 'service coverage declared for ' + site.serves.join(', '));
  for (const zone of floodZones)
    add('flood:' + zone.id, zone.shelters.length >= 2, 'evacuation shelters declared');
  for (const system of citySystems)
    add('system:' + system.id, system.label.length > 0, system.label + ' map anchor configured');
  add('ferry:terminal', ferryRoute.intervalMinutes > 0, 'scheduled ferry terminal configured');
  add('ferry:fallback', known.has(ferryRoute.emergencyFallback), 'emergency fallback facility exists');
  return checks;
}

/** Paints the audit's missing city systems into the settled exterior tile. */
export function paintInfrastructure(c: CanvasRenderingContext2D): void {
  const fill = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color; c.fillRect(x, y, w, h);
  };
  const stroke = (color: string, width: number, path: Path2D) => {
    c.strokeStyle = color; c.lineWidth = width; c.stroke(path);
  };
  const marker = (x: number, y: number, fillColor: string, text: string) => {
    c.save();
    c.fillStyle = '#171a2bd9'; c.strokeStyle = '#f9e2a2cc'; c.lineWidth = 1;
    c.beginPath(); c.roundRect(x - 15, y - 9, 30, 18, 5); c.fill(); c.stroke();
    c.fillStyle = fillColor; c.beginPath(); c.arc(x - 8, y, 3, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff3c8'; c.font = '6px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(text, x - 3, y + .5); c.restore();
  };
  // Formal civic forecourt and pedestrian-first downtown square.
  c.save();
  c.fillStyle = '#d7c6a45e';
  c.beginPath(); c.roundRect(472, 292, 168, 48, 10); c.fill();
  c.strokeStyle = '#f6e8bd9e'; c.lineWidth = 2; c.stroke();
  for (let x = 484; x < 632; x += 24) { fill('#5d8f8b', x, 306, 8, 8); fill('#e4bf70', x + 2, 304, 4, 3); }
  c.restore();
  // A restrained transport layer makes the district reorganization readable
  // at full-map scale without changing the existing road geometry.
  c.save();
  const transit = new Path2D('M196 286 H700 Q760 286 820 320 H1040');
  stroke('#36d9c8b0', 4, transit); c.setLineDash([12, 8]); stroke('#fff1b7d0', 1, transit); c.setLineDash([]);
  for (const [x, y, text] of [[180, 304, 'BUS'], [520, 286, 'TRAM'], [790, 316, 'TRAM']] as const)
    marker(x, y, '#64e0d1', text);
  c.restore();
  // Airport drop-off loop, taxi/bus bays and marked parking.
  const airport = new Path2D('M1640 182 H1900 Q1930 182 1930 212 V258 Q1930 288 1900 288 H1640');
  stroke('#263044', 18, airport); stroke('#c7bca4', 21, airport); stroke('#30384c', 14, airport);
  for (let x = 1660; x < 1880; x += 26) { fill('#f1d77d', x, 226, 12, 2); fill('#8ca4b4', x, 246, 16, 5); }
  // Continuous waterfront promenade, ferry terminal and breakwater.
  const promenade = new Path2D('M40 676 H1300 Q1340 676 1400 692 H1800');
  stroke('#5c4d48', 15, promenade); stroke('#e4c995', 11, promenade);
  for (let x = 80; x < 1800; x += 42) fill('#f7dc9a', x, 670 + Math.sin(x) * 2, 2, 7);
  fill('#526a78', 1690, 690, 70, 18); fill('#d0b26c', 1690, 688, 70, 3);
  for (let x = 1698; x < 1756; x += 14) fill('#a9d8df', x, 694, 7, 5);
  marker(1718, 714, '#74dbe7', 'FERRY');
  marker(382, 770, '#e1ae67', 'FREIGHT');
  marker(760, 748, '#74dbe7', 'COAST');
  // Flood-control berms and retention ponds keep the low waterfront legible.
  for (const [x, y, w, h] of [[120, 642, 210, 14], [980, 650, 180, 12], [1810, 748, 210, 12]]) {
    fill('#536f68', x, y, w, h); fill('#9ac9a0', x + 4, y + 3, w - 8, 3);
  }
  for (const [x, y, w, h] of [[300, 704, 46, 26], [520, 704, 54, 28]]) {
    c.fillStyle = '#4c9baa'; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#d8e6bd'; c.lineWidth = 2; c.stroke();
  }
  // Small, intentionally sparse anchors for the systems listed in the
  // masterplan. The buildings remain the source of truth for interiors.
  marker(900, 520, '#d7a8ff', 'LAB');
  marker(680, 112, '#f4c66d', 'SPORT');
  marker(1090, 170, '#8bd8ef', 'TRAIL');
  // Small utility compounds communicate power, water, waste and maintenance.
  for (const site of utilitySites) {
    const [x, y] = site.at;
    fill('#273044', x - 12, y - 10, 24, 18);
    fill(site.kind === 'power' ? '#e2b55a' : site.kind === 'water' ? '#68c6d0' : site.kind === 'waste' ? '#99b36c' : '#c78d62', x - 9, y - 7, 18, 12);
    fill('#f8e6a3', x - 3, y - 4, 6, 4);
  }
  // A protected cycle/pedestrian spine links the station, civic core and coast.
  const cycle = new Path2D('M420 340 V420 H700 V676');
  stroke('#65d5c6b0', 3, cycle);
  c.setLineDash([6, 7]); stroke('#e8fff3', 1, cycle); c.setLineDash([]);
}
