import type { exhibits } from './venue';
import type { AreaLayout } from './types';
import type { AreaBuilder } from './builder';
import { TILE } from '../constants';

export type Place = keyof typeof exhibits;
const terrain = {
  beach: 'sand',
  marina: 'pier',
  island: 'pier',
  port: 'pier',
  fair: 'grass',
  park: 'grass',
  farm: 'grass',
  zoo: 'grass',
  forest: 'grass',
  garden: 'grass',
  trailers: 'grass',
  square: 'stone',
  cemetery: 'grass',
  court: 'court',
  football: 'grass',
  pool: 'pool',
  pingpong: 'court',
  cave: 'rock',
  dungeon: 'rock',
} as const;
export type Ground = (typeof terrain)[keyof typeof terrain];

export function landscape(area: AreaLayout, place: Place) {
  if (area.kind === 'corridor') {
    area.promenade = place;
    area.rugs = [];
  }
  const ground = (terrain as Partial<Record<Place, Ground>>)[place];
  if (!ground) return;
  area.ground = ground;
  if (ground === 'rock') {
    for (const f of area.furniture) {
      if (f.variant?.startsWith('department:') || f.variant?.startsWith('venue:'))
        f.variant = 'rock:' + f.variant;
      else if (['plant_tall', 'plant_small', 'floor_lamp', 'bookshelf', 'filing_cabinet'].includes(f.kind))
        f.variant = 'rock:crystal';
      else if (['stool', 'armchair', 'cafe_chair', 'cafe_table', 'trash_bin', 'beanbag'].includes(f.kind))
        f.variant = 'rock:seat';
    }
  }
  area.rugs = [];
  // Retain room walls on terrain. Only the connecting walk is open.
  if (area.kind === 'corridor') area.walls = [];
  delete area.signId;
  area.spots = area.spots.filter(
    ({ kind }) => kind !== 'switch' && kind !== 'whiteboard' && kind !== 'window',
  );
  // Outdoor pavilions keep the access frames and scenic openings.
  area.wallItems = area.wallItems.filter(({kind}) =>
    kind === 'elevator' || kind === 'door_frame' || kind === 'window' ||
    (area.department && (kind === 'whiteboard' || kind === 'clock')));
}

// Keep the entry aisle, six reservable viewing positions and two passing lanes.
// The stage is drawn in the floor cache, so the grid must reserve it explicitly.
export function featureRoom(b: AreaBuilder, place: Place, items: readonly string[]) {
  const a = b.area;
  a.feature = place;
  a.rugs = [];

  if (place === 'court' || place === 'football' || place === 'pingpong') {
    if (place === 'pingpong') b.block(4, 3, 8, 5);
    else for (const x of [2, 12]) b.block(x, 4, 2, 3);
    const side = place === 'pingpong' ? 3 : 5;
    for (const x of [side, 15 - side]) {
      b.spot('stand', x, 5, x < 8 ? 'right' : 'left', { group: 'practice:' + place });
    }
  } else if (place === 'park') {
    b.block(2, 3, 5, 5);
    b.block(9, 3, 5, 5);
    b.spot('stand', 7, 5, 'right', { group: 'practice:bridge' });
  } else b.block(2, 3, 12, 5);
  for (const x of [2, 4, 6, 9, 11, 13]) {
    const group = 'exhibit:' + items[x < 8 ? 0 : 1];
    if (['theatre', 'cinema', 'cabaret', 'studio', 'school'].includes(place))
      b.seat('stool', 'armchair', x, 8, 'up', 'up', { group });
    else b.spot('stand', x, 8, 'up', { group });
  }
  for (const x of [1, 14]) {
    b.spot('stand', x, 6, x === 1 ? 'right' : 'left');
    b.furn('plant_tall', x, 9, ['island', 'beach', 'port', 'marina'].includes(place) ? 'palm' : 'ficus');
  }
  for (const x of [3, 5, 10, 12]) b.seat('nook', 'armchair', x, 10, 'up', 'up');
  const { x, y, w, h } = a.rect;
  a.shade = { x: x * TILE, y: y * TILE, w: w * TILE, h: (h - (y === 0 ? 1 : 0)) * TILE };
  landscape(a, place);
  return b.build();
}
