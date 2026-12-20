import type { Place } from './grounds';
import { paths } from './venuePalette';
import { AreaBuilder } from './builder';
import type { AreaLayout } from './types';
import type { FloorKind, WallPattern } from '../../art/api';
import { names, type Department } from './departments';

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
  b.area.shade = shell.shade;
  b.area.wallItems = shell.wallItems.filter((w) => ['door_frame', 'elevator', 'sign'].includes(w.kind));
  b.area.spots = shell.spots.filter((s) => s.kind === 'elevator');
  // Coordinates here are local tiles. The lift bank ends at 7.5. The
  // corridor door spans 7..9 or 7..10, including the open lounge passage.
  if (lobby) {
    b.area.wallItems = b.area.wallItems.filter(item => item.kind !== 'sign');
    b.wall('window', 11.25, 'panorama');
  } else if (shell.door?.y === shell.rect.y) {
    b.wall('window', 8, 'panorama', { on: 'south', ly: 12 });
    b.wall('whiteboard', 12);
    b.wall('clock', 14.25);
  } else {
    if (shell.id.includes('/scene/')) b.wall('whiteboard', 4.5);
    else b.wall('window', 4.5, 'panorama');
    b.wall('window', 11.5, 'panorama');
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
  function bench(x: number, y: number) {
    const furnitureId = b.furn('bench', x, y);
    for (let i=0;i<2;i++) b.seat('bench','bench',x+i,y,'down',undefined,{noFurniture:true,furnitureId});
  }
  function sofa(x: number, y: number) {
    const furnitureId = b.furn('sofa', x, y, 'up');
    for (let i=0;i<3;i++) b.seat('sofa','sofa',x+i,y,'up','up',{noFurniture:true,furnitureId});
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
      if (['clinic','office','trade','data','tools'].includes(d)) {
        bench(2, 8);
        b.furn(d === 'clinic' ? 'counter_sink' : 'printer', 13, 8);
        chairs(10, 8, 2);
      } else {
        b.furn('cafe_table', 10, 8);
        chairs(9, 9, 2, 'cafe_seat');
      }
      plant(1, 9);
    }
    plant(14, 9);
  } else if (d === 'pavilion') {
    fixture(5, 3);
    // One keyboard, one musician. Leave the central approach open.
    b.seat('cafe_seat', 'cafe_chair', 7, 6, 'up', 'up', { group: 'visit:pavilion', dx: 8 });
    for (const x of [2, 13]) {
      plant(x, 5);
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
      plant(x, 5);
    }
    pair(7, 8);
  } else if (['screen', 'stage', 'brief', 'gate', 'platform'].includes(d)) {
    fixture(5, 3);
    b.rug(4, 6, 8, 4.5, trim, 42);
    if (d === 'platform' || d === 'gate') {
      bench(3, 8);
      bench(11, 8);
      chairs(4, 6, 1);
    } else {
      for (const y of [7, 9]) {
        chairs(3, y, 2);
        chairs(10, y, 2);
      }
    }
    for (const x of [2, 13]) {
      b.furn('floor_lamp', x, 4);
      if (d === 'brief') b.furn('filing_cabinet', x, 6);
      else plant(x, 8);
    }
    pair(1, 9);
  } else if (d === 'clinic' || d === 'beds' || d === 'bunks') {
    // Beds face a service aisle. Keep visitors away from the headboards.
    fixture(1, 3, d === 'clinic' ? 'beds' : d);
    fixture(9, 3);
    b.furn(d === 'bunks' ? 'binder_shelf' : 'counter_sink', 1, 8);
    b.furn('filing_cabinet', 2, 8);
    if (d === 'clinic') {
      b.furn('desk', 10, 8);
      b.furn('printer', 12, 8);
      chairs(10, 9, 1);
      chairs(4, 8, 1);
    } else {
      bench(10, 9);
      chairs(13, 8, 1);
      b.furn(d === 'beds' ? 'water_cooler' : 'bookshelf', 4, 8);
    }
    pair(7, 7);
  } else if (d === 'library' || d === 'archive') {
    fixture(1, 3);
    if (d === 'archive') {
      fixture(9, 3);
      b.furn('printer', 1, 8);
      b.furn('desk', 2, 8);
      chairs(2, 9, 1);
      for (const x of [10,12,14]) b.furn('binder_shelf', x, 9);
    } else {
      b.rug(9, 3, 5, 6, trim, 19);
      b.furn('meeting_table', 10, 5, 'venue:books');
      chairs(10, 7, 2);
      b.furn('floor_lamp', 14, 5);
      b.furn('bookshelf', 1, 9);
      b.furn('bookshelf', 3, 9);
      plant(13, 9);
    }
    pair(6, 7);
  } else if (d === 'garden' || d === 'produce') {
    fixture(1, 3);
    fixture(9, 3, d === 'garden' ? 'orchard' : 'produce');
    b.furn(d === 'garden' ? 'counter_sink' : 'counter', 1, 8);
    b.furn('counter', 2, 8);
    chairs(3, 9, 1, 'cafe_seat');
    for (const x of [10,12,14]) b.furn(d === 'garden' ? 'plant_tall' : 'plant_small', x, 9);
    pair(7, 7);
  } else if (d === 'sport') {
    for (const x of [1,9]) {
      fixture(x, 3);
      bench(x+1, 7);
    }
    b.furn('water_cooler', 14, 9);
    chairs(2, 9, 1);
    pair(7, 6);
  } else if (d === 'suite') {
    fixture(1, 3);
    b.furn('floor_lamp', 1, 6);
    b.furn('bookshelf', 2, 9);
    b.rug(9, 4, 5, 6, trim, 32);
    b.furn('coffee_table', 10, 6, 'venue:drinks');
    sofa(10, 8);
    chairs(12, 4, 1);
    plant(14, 5);
    pair(5, 8);
  } else if (d === 'tools' || d === 'data' || d === 'trade' || d === 'sound' || d === 'office') {
    fixture(9, 3);
    b.furn('meeting_table', 2, 5, 'venue:' + ({tools:'tools',data:'monitor',trade:'chart',sound:'mixer',office:'files'} as const)[d]);
    chairs(2, 7, 2, 'cafe_seat');
    b.furn('floor_lamp', 1, 4);
    if (d === 'tools') {
      for (const x of [10,11,12]) b.furn('counter', x, 8);
      b.furn('binder_shelf', 14, 8);
    } else if (d === 'sound') {
      sofa(10, 8);
      for (const x of [9,14]) b.furn('floor_lamp', x, 7);
    } else {
      b.furn('desk', 10, 8);
      b.furn('printer', 12, 8);
      chairs(10, 9, 1);
      if (d === 'office') bench(2, 9);
      else b.furn('filing_cabinet', 14, 8);
    }
    pair(7, 7);
  } else if (d === 'play') {
    fixture(1, 3);
    fixture(9, 3);
    chairs(2, 6, 2);
    for (const x of [3, 5, 10, 12]) {
      b.furn('arcade', x, 8);
      b.spot('arcade', x, 9, 'up');
    }
    pair(7, 8);
  } else if (['bar', 'bakery', 'dining', 'camp'].includes(d)) {
    fixture(1, 3);
    b.rug(9, 3, 5, 6, trim, 32);
    if (d === 'bakery' || d === 'bar') {
      b.furn('fridge', 14, 4);
      b.furn('counter_sink', 14, 5);
      b.furn(d === 'bakery' ? 'microwave' : 'coffee_machine', 14, 6);
    } else if (d === 'camp') plant(14, 4);
    else drink(14, 4);
    chairs(2, 6, 3, 'cafe_seat');
    for (const y of [4, 7]) {
      b.furn('coffee_table', 10, y, 'venue:' + (d === 'camp' ? 'camp' : 'drinks'));
      chairs(10, y + 1, 2);
    }
    b.furn('floor_lamp', 9, 4);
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
            gems: 'gems',
            shrine: 'candles',
            vault: 'gold',
          } as Partial<Record<Department, string>>
        )[d] ?? 'books'),
    );
    chairs(2, 7, 2, 'cafe_seat');
    plant(1, 5);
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
