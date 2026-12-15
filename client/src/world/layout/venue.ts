import type { FloorKind, RoomTheme, WallPattern } from '../../art/api';

export interface VenueStyle {
  place: string;
  label: string;
  workplace: boolean;
}

// Two three-tile installations occupy the same blocked footprint as the
// original desk island. The surrounding seats and corridor remain reachable.
const palettes = {
  tide: ['wood', 'wood_panel', '#277e8c', '#dcf2ea'],
  grove: ['wood', 'brick', '#447356', '#efe6c0'],
  stage: ['carpet', 'stripes', '#902f61', '#eac3be'],
  civic: ['marble', 'marble', '#355880', '#f3e7d4'],
  depot: ['concrete', 'brick', '#995232', '#ddd0c2'],
  clinic: ['tile_white', 'tiles', '#278884', '#daeeee'],
  inn: ['wood', 'wood_panel', '#a55134', '#f6d5aa'],
  vault: ['concrete', 'brick', '#604b82', '#cbbfd9'],
  sport: ['wood', 'glass', '#2f648a', '#c8e4ed'],
  lab: ['tile_check', 'glass', '#36548a', '#d2dded'],
} satisfies Record<string, [FloorKind, WallPattern, string, string]>;

export const exhibits = {
  beach: ['tide', 'surf', 'drinks'],
  marina: ['tide', 'boats', 'fish'],
  pool: ['clinic', 'lanes', 'surf'],
  island: ['tide', 'boats', 'flowers'],
  port: ['depot', 'cargo', 'boats'],
  zoo: ['grove', 'fish', 'trees'],
  garden: ['grove', 'flowers', 'beds'],
  farm: ['grove', 'beds', 'produce'],
  park: ['grove', 'trees', 'flowers'],
  forest: ['grove', 'trees', 'camp'],
  trailers: ['inn', 'camp', 'drinks'],
  square: ['civic', 'flowers', 'model'],
  cinema: ['stage', 'screen', 'film'],
  theatre: ['stage', 'curtain', 'piano'],
  studio: ['lab', 'screen', 'mixer'],
  alley: ['stage', 'mixer', 'piano'],
  cabaret: ['stage', 'curtain', 'drinks'],
  borough: ['depot', 'mixer', 'crates'],
  vice: ['clinic', 'firstaid', 'books'],
  redstreet: ['inn', 'books', 'drinks'],
  hospital: ['clinic', 'firstaid', 'monitor'],
  prison: ['civic', 'books', 'files'],
  police: ['civic', 'files', 'monitor'],
  fire: ['depot', 'firstaid', 'trucks'],
  base: ['depot', 'cargo', 'files'],
  depot: ['depot', 'trucks', 'tools'],
  airport: ['lab', 'runway', 'cargo'],
  station: ['civic', 'train', 'clock'],
  bank: ['civic', 'gold', 'files'],
  exchange: ['lab', 'chart', 'gold'],
  brokerage: ['civic', 'files', 'chart'],
  hall: ['civic', 'model', 'files'],
  school: ['inn', 'books', 'globe'],
  tech: ['lab', 'monitor', 'tools'],
  hotel: ['inn', 'clock', 'flowers'],
  homes: ['inn', 'books', 'model'],
  suburb: ['grove', 'model', 'trees'],
  cafe: ['inn', 'coffee', 'cake'],
  restaurant: ['inn', 'produce', 'drinks'],
  market: ['grove', 'produce', 'crates'],
  arcade: ['stage', 'games', 'screen'],
  pingpong: ['sport', 'net', 'games'],
  court: ['sport', 'hoops', 'drinks'],
  football: ['sport', 'pitch', 'net'],
  cave: ['vault', 'gems', 'tools'],
  castle: ['vault', 'candles', 'books'],
  dungeon: ['vault', 'gold', 'gems'],
  cemetery: ['vault', 'flowers', 'candles'],
} as const;
export type Exhibit = (typeof exhibits)[keyof typeof exhibits][1 | 2];

const departments: Record<string, Exhibit> = {
  'hall:3': 'files',
  'hall:4': 'crates',
  'hall:5': 'books',
  'school:3': 'books',
  'bank:3': 'gold',
};

export function venueStyle(venue: VenueStyle, id: string, base: RoomTheme) {
  const entry = exhibits[venue.place as keyof typeof exhibits];
  if (!entry) return base;
  const [family, left, right] = entry;
  const [floor, pattern, carpet, color] = palettes[family];
  const home = id === 'venue/' + venue.place;
  const level = id.startsWith('venue/' + venue.place + '/') ? id.slice(id.lastIndexOf('/') + 1) : '';
  const service = level.split(':service:')[1];
  const display = service
    ? exhibits[service as keyof typeof exhibits]?.[1]
    : (departments[level] ?? (level.endsWith(':2') ? right : left));
  return {
    ...base,
    carpet,
    carpet2: home ? '#efbc66' : base.carpet2,
    wall: { base: color, trim: carpet, pattern },
    floor,
    display: venue.workplace && !home ? display : undefined,
    installations: home || !venue.workplace ? ([left, right] as const) : undefined,
  };
}

// Preserve the original interactive appliances, entrances, lift queues,
// conversation pairs and TV / game seats. Never mutate the shared HQ cache.
export function venueCommons(site: VenueStyle, areas: readonly import('./types').AreaLayout[]) {
  const entry = exhibits[site.place as keyof typeof exhibits];
  if (!entry) return areas.slice();
  const [family, left, right] = entry;
  const refreshments: Record<keyof typeof palettes, [Exhibit, Exhibit]> = {
    tide: ['drinks', 'produce'],
    grove: ['produce', 'cake'],
    stage: ['cake', 'drinks'],
    civic: ['coffee', 'flowers'],
    depot: ['coffee', 'crates'],
    clinic: ['produce', 'flowers'],
    inn: ['cake', 'coffee'],
    vault: ['candles', 'drinks'],
    sport: ['produce', 'drinks'],
    lab: ['coffee', 'monitor'],
  };
  const [floor, pattern, trim, base] = palettes[family];
  return areas.map((area) => ({
    ...area,
    floorTint: trim,
    floors: area.floors.map((f) =>
      area.kind === 'reception' || area.kind === 'lounge' ? { ...f, kind: floor } : f,
    ),
    rugs: area.rugs.map((r) => ({ ...r, color: trim })),
    walls: area.walls.map((w) => ({ ...w, style: { ...w.style, base, trim, pattern } })),
    furniture: area.furniture.map((f) => {
      if (f.kind === 'coffee_table' && (area.kind === 'reception' || area.kind === 'lounge'))
        return { ...f, variant: 'venue:' + (area.kind === 'reception' ? left : right) };
      if (area.kind === 'cafe' && f.kind === 'meeting_table')
        return { ...f, variant: 'venue:' + refreshments[family][f.tx - area.rect.x === 4 ? 0 : 1] };
      if (f.kind === 'plant_tall')
        return { ...f, variant: family === 'tide' ? 'palm' : family === 'grove' ? 'monstera' : 'ficus' };
      return f;
    }),
  }));
}
