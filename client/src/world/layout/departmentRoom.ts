import type { Place } from './grounds';
import { paths } from './venuePalette';
import { AreaBuilder } from './builder';
import type { AreaLayout } from './types';
import type { FloorKind, WallPattern } from '../../art/api';
import { names, type Department } from './departments';
import { TILE } from '../constants';

const styles = {
  terminal: ['tile_white', 'glass', '#195884', '#dce9ef'],
  field: ['concrete', 'brick', '#515c38', '#b6b495'],
  velvet: ['carpet', 'stripes', '#88214f', '#54284a'],
  timber: ['wood', 'wood_panel', '#99452e', '#ebcf9f'],
  garden: ['wood', 'glass', '#28664f', '#b2dcc7'],
  stone: ['concrete', 'brick', '#553965', '#9990b3'],
  clinic: ['tile_white', 'tiles', '#187f8a', '#c1ecea'],
  civic: ['marble', 'marble', '#415076', '#e3d6c6'],
} satisfies Record<string, [FloorKind, WallPattern, string, string]>;

function styleFor(d: Department) {
  if (['flight', 'checkin', 'bags', 'gate', 'platform', 'data', 'trade'].includes(d)) return styles.terminal;
  if (['bunks', 'supply', 'brief', 'guard', 'tools', 'sport'].includes(d)) return styles.field;
  if (['bar', 'booth', 'vanity', 'stage', 'sound', 'screen', 'velvet', 'play'].includes(d))
    return styles.velvet;
  if (['orchard', 'picnic', 'aviary', 'pasture', 'rescue', 'pavilion', 'lanterns', 'camp', 'garden', 'produce', 'water', 'surf', 'boats'].includes(d)) return styles.garden;
  if (['clinic', 'beds'].includes(d)) return styles.clinic;
  if (['vault', 'gems', 'shrine'].includes(d)) return styles.stone;
  if (['gallery', 'office', 'archive', 'tickets'].includes(d)) return styles.civic;
  return styles.timber;
}

// Inherit only the shell, door openings and elevator coordinates. All objects
// below belong to the same grid that the Office path finder and renderer use.
export function departmentRoom(shell: AreaLayout, d: Department, place: Place): AreaLayout {
  const b = new AreaBuilder(shell.id, shell.kind, shell.rect);
  // Carry the entrance materials into every public room, preserving
  // specialist surfaces such as glass, clinic tiles and timber walls.
  const [floor, pattern, departmentTrim, base] = styleFor(d);
  const [, stone, trim] = paths[place];
  const lobby = shell.kind === 'reception';
  b.floor(floor, 0, 0, 16, 12, 101 + d.length);
  b.area.floorTint = lobby ? stone : departmentTrim;
  b.area.title = names[d]();
  b.area.department=d;
  b.area.walls = shell.walls.map((w) => ({ ...w, style: { ...w.style, pattern, base, trim } }));
  b.area.walkable = shell.walkable.slice();
  b.area.door = shell.door;
  b.area.wallItems = shell.wallItems.filter((w) => ['door_frame', 'elevator', 'sign'].includes(w.kind));
  b.area.spots = shell.spots.filter((s) => s.kind === 'elevator');
  // North/top rooms face the outside and get windows. South/bottom rooms face
  // the working corridor and get operational boards, panels and clocks. Keep
  // every wall item away from the actual door opening.
  // A north/top room opens onto the corridor from its south wall. A
  // south/bottom room opens from its north wall. Door orientation is stable
  // across building widths, while row numbers can change with a floor plan.
  const topRoom = shell.door ? shell.door.y >= shell.rect.y + shell.rect.h - 2 : shell.rect.y < 6;
  const doorX = shell.door ? (shell.door.x - shell.rect.x) / TILE + shell.door.w / TILE / 2 : -99;
  if (!lobby && topRoom) {
    const windowXs = [3, 8, 13].filter((x) => Math.abs(x - doorX) > 2.2).slice(0, 2);
    for (const x of windowXs) b.wall('window', x);
  } else if (!lobby) {
    for (const [kind, x] of [['whiteboard', 3], ['tv', 8], ['clock', 13] ] as const) {
      if (Math.abs(x - doorX) > 2.2) b.wall(kind, x);
    }
    for (const x of [3, 8, 13].filter((value) => Math.abs(value - doorX) > 2.2).slice(0, 2)) {
      b.wall('window', x, undefined, { on: 'south', ly: 11 });
    }
  }
  // 6 x 3 tiled fixture. Its front row participates in depth sorting.
  function fixture(x: number, y: number, part = d) {
    b.block(x, y, 6, 3);
    b.furn('meeting_table', x, y + 1, 'department:' + part, { dx: 24 });
  }
  function chairs(x: number, y: number, n: number, kind: 'armchair' | 'cafe_seat' = 'armchair') {
    for (let i = 0; i < n; i++)
      b.seat(kind, kind === 'armchair' ? 'armchair' : 'cafe_chair', x + i * 2, y, 'up', 'up', {
        group: 'visit:' + d,
      });
  }
  function plant(x: number, y: number) {
    b.furn('plant_tall', x, y, styleFor(d) === styles.garden ? 'palm' : 'monstera');
  }
  function drink(x: number, y: number) {
    b.furn('coffee_machine', x, y);
    b.spot('coffee', x, y + 1, 'up');
  }
  function pair(x: number, y: number) {
    b.spot('talk', x, y, 'right', { group: 'talk:' + shell.id });
    b.spot('talk', x + 1, y, 'left', { group: 'talk:' + shell.id });
  }
  if (lobby) {
    b.rug(4, 4, 3, 7, stone, 53);
    fixture(8, 3);
    pair(9, 6);
    if (['hospital','airport','base','school','court','football','pool','station','police','fire','pingpong'].includes(place)) {
      b.furn('water_cooler', 1, 5);
      b.spot('water', 1, 6, 'up');
    }
    if (d === 'velvet' || d === 'shrine') {
      for (const x of [3, 7]) for (const y of [5, 8]) b.furn('floor_lamp', x, y);
      b.rug(8.5, 7.5, 5, 2.4, trim, 55);
      chairs(9, 8, 3);
    } else if (d === 'guard' || d === 'checkin' || d === 'tickets') {
      for (const x of [8, 10, 12]) b.furn('glass_partition', x, 8, 'rail');
      chairs(1, 8, 2);
      b.furn('floor_lamp', 14, 5);
    } else {
      b.furn('cafe_table', 10, 8);
      chairs(9, 9, 2, 'cafe_seat');
      plant(2, 8);
    }
    plant(14, 9);
  } else if (d === 'pavilion') {
    fixture(5, 3);
    // One keyboard, one musician. Leave the central approach open.
    b.seat('cafe_seat', 'cafe_chair', 7, 6, 'up', 'up', { group: 'visit:pavilion', dx: 8 });
    for (const x of [2, 13]) {
      plant(x, 4);
      b.furn('floor_lamp', x, 7);
      b.seat('nook', 'armchair', x, 9, 'up', 'up');
    }
    pair(10, 8);
  } else if (['picnic', 'orchard', 'aviary', 'pasture', 'rescue', 'lanterns', 'bleachers', 'kiln'].includes(d)) {
    fixture(1, 3);
    const companion: Partial<Record<Department, Department>> = {
      picnic: 'orchard', orchard: 'produce', aviary: 'garden', pasture: 'orchard',
      rescue: 'surf', lanterns: 'garden', bleachers: 'sport', kiln: 'dining',
    };
    fixture(9, 3, companion[d]);
    chairs(2, 6, 2, 'cafe_seat');
    for (const x of [10, 12]) b.seat('nook', 'armchair', x, 6, 'up', 'up');
    pair(7, 8);
    for (const x of [1, 14]) plant(x, 9);
  } else if (d === 'flight') {
    fixture(1, 3);
    chairs(2, 7, 3);
    fixture(9, 4, 'gate');
    pair(10, 8);
    plant(14, 9);
    drink(1, 9);
  } else if (d === 'bags' || d === 'supply') {
    fixture(1, 4);
    b.furn('meeting_table', 10, 4, 'venue:' + (d === 'bags' ? 'crates' : 'tools'));
    for (const x of [10, 12, 14]) b.furn('filing_cabinet', x, 3);
    chairs(10, 7, 2);
    b.furn('floor_lamp', 14, 7);
    pair(3, 8);
  } else if (d === 'vanity') {
    for (const x of [1, 9]) {
      fixture(x, 3);
      chairs(x + 1, 6, 2, 'cafe_seat');
      b.furn('floor_lamp', x + 5, 6);
    }
    b.rug(4, 8, 8, 2, trim, 12);
    pair(7, 9);
  } else if (d === 'booth') {
    fixture(5, 3);
    b.rug(3, 6, 10, 4.5, trim, 46);
    for (const x of [2, 11]) {
      b.furn('coffee_table', x, 7, 'venue:drinks');
      chairs(x, 8, 2);
      plant(x, 4);
    }
    pair(7, 8);
  } else if (['screen', 'stage', 'brief', 'gate', 'platform'].includes(d)) {
    fixture(5, 3);
    b.rug(4, 6, 8, 4.5, trim, 42);
    for (const y of [7, 9]) chairs(5, y, 4);
    for (const x of [2, 13]) {
      b.furn('floor_lamp', x, 4);
      if (d === 'brief') b.furn('filing_cabinet', x, 6);
      else plant(x, 8);
    }
    pair(2, 9);
  } else if (['bunks', 'beds', 'garden', 'archive', 'sport', 'library', 'produce', 'play'].includes(d)) {
    fixture(1, 3);
    fixture(9, 3);
    chairs(2, 6, 2);
    chairs(10, 6, 2);
    if (d === 'play') {
      for (const x of [3, 5, 10, 12]) {
        b.furn('arcade', x, 8);
        b.spot('arcade', x, 9, 'up');
      }
    } else {
      for (const x of [1, 13])
        b.furn(d === 'garden' || d === 'produce' ? 'plant_tall' : 'filing_cabinet', x, 9);
      b.rug(6.5, 6.5, 3, 4, trim, 21);
    }
    pair(7, 8);
  } else if (['bar', 'bakery', 'dining', 'suite', 'camp'].includes(d)) {
    fixture(1, 3);
    b.rug(9, 3, 5, 6, trim, 32);
    drink(14, 3);
    chairs(2, 6, 3, 'cafe_seat');
    for (const y of [4, 7]) {
      b.furn('coffee_table', 10, y, 'venue:' + (d === 'camp' ? 'camp' : 'drinks'));
      chairs(10, y + 1, 2);
    }
    b.furn('floor_lamp', 9, 3);
    plant(1, 9);
    pair(4, 9);
  } else {
    fixture(9, 4);
    chairs(10, 7, 3);
    b.rug(1, 4, 5.5, 5, trim, 66);
    b.furn(
      'meeting_table',
      2,
      5,
      'venue:' +
        ((
          {
            boats: 'boats',
            surf: 'surf',
            water: 'fish',
            data: 'monitor',
            tools: 'tools',
            trade: 'chart',
            gems: 'gems',
            clinic: 'firstaid',
            shrine: 'candles',
            vault: 'gold',
            sound: 'mixer',
          } as Partial<Record<Department, string>>
        )[d] ?? 'books'),
    );
    chairs(2, 7, 2, 'cafe_seat');
    plant(1, 3);
    b.furn('floor_lamp', 5, 4);
    pair(7, 8);
  }
  // Every department keeps two visible operational positions. They give
  // on-shift agents a stable place to work, present equipment or coordinate,
  // even when a room has no special exhibit furniture.
  b.spot('stand', 7, 10, 'up', { group: 'practice:' + d });
  b.spot('stand', 8, 10, 'up', { group: 'practice:' + d });
  return b.build();
}
