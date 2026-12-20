import { landscape } from './grounds';
import { plans } from './departments';
import { departmentRoom } from './departmentRoom';
import type { FloorKind, RoomTheme, WallPattern } from '../../art/api';

export interface VenueStyle {
  place: string;
  label: string;
  workplace: boolean;
  roomNames?: Map<string,string>;
  frontage?:(c:CanvasRenderingContext2D,place:string,mid:number,top:number,h:number)=>void;
}

// Two three-tile installations occupy the same blocked footprint as the
// original desk island. The surrounding seats and corridor remain reachable.
const palettes = {
  tide: ['wood', 'wood_panel', '#167d91', '#d7f8f2'],
  grove: ['wood', 'brick', '#2d8a61', '#f1e4b7'],
  stage: ['carpet', 'stripes', '#8c285c', '#f1c1cf'],
  civic: ['marble', 'marble', '#2d5f9a', '#f5e8ca'],
  depot: ['concrete', 'brick', '#8d4a3b', '#e5d6bd'],
  clinic: ['tile_white', 'tiles', '#238c8b', '#d9f3ed'],
  inn: ['wood', 'wood_panel', '#963f45', '#f8d8a7'],
  vault: ['concrete', 'brick', '#5b3aa1', '#d9c9ee'],
  sport: ['wood', 'glass', '#315d76', '#ccecf2'],
  lab: ['tile_check', 'glass', '#304ea0', '#d6e5f5'],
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
  fair: ['grove', 'games', 'drinks'],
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

export function districtColors(place: string) {
  const entry=exhibits[place as keyof typeof exhibits];
  if (!entry) return;
  const [,,accent,tile]=palettes[entry[0]];
  return {accent,tile};
}

export function venueStyle(venue: VenueStyle, id: string, base: RoomTheme): RoomTheme {
  const entry = exhibits[venue.place as keyof typeof exhibits];
  if (!entry) return base;
  const [family, left, right] = entry;
  const [floor, pattern, carpet, color] = palettes[family];
  const home = id === 'venue/' + venue.place;
  const level = id.startsWith('venue/' + venue.place + '/') ? id.slice(id.lastIndexOf('/') + 1) : '';
  const office = level === venue.place+':0' || level.startsWith(venue.place+':custom:');
  const scene = id.startsWith('venue/'+venue.place+'/scene/');
  const purpose = id.startsWith('venue/'+venue.place+'/usecase/') ? id.split('/')[3] : '';
  const workPurpose = purpose === 'brainstorming' || purpose === 'incident-response' || purpose === 'debug-lab' ? purpose : undefined;
  const service = level.split(':service:')[1];
  const display = service
    ? exhibits[service as keyof typeof exhibits]?.[1]
    : (departments[level] ?? (level.endsWith(':2') ? right : left));
  return {
    ...base,
    feature: home ? (venue.place as keyof typeof exhibits) : undefined,
    sceneVenue: scene ? venue.place as keyof typeof exhibits : undefined,
    workPurpose,
    grounds: scene || office ? undefined : !venue.workplace || id.startsWith('venue/'+venue.place+'/retreat/') || level === 'public-wing' || level === 'civic-wing' ? (venue.place as keyof typeof exhibits) : undefined,
    carpet,
    carpet2: home ? '#efbc66' : base.carpet2,
    wall: { base: color, trim: carpet, pattern },
    floor,
    display: workPurpose ? ({brainstorming:'model','incident-response':'monitor','debug-lab':'tools'} as const)[workPurpose]
      : venue.workplace && !home ? display : undefined,
    installations: home || (!venue.workplace && !workPurpose && !office) ? ([left, right] as const) : undefined,
  };
}

const wing = { reception: 0, cafe: 1, restroom: 2, lounge: 3 } as const;
export function venueCommons(site: VenueStyle, areas: readonly import('./types').AreaLayout[]) {
  const plan = plans[site.place as keyof typeof plans];
  if (!plan) return areas.slice();
  return areas.map((area) => {
    if (area.kind === 'room' || area.kind === 'corridor') return area;
    const room = departmentRoom(area, plan[wing[area.kind]], site.place as keyof typeof exhibits);
    landscape(room, site.place as keyof typeof exhibits);
    return room;
  });
}
