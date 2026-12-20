import { FURNITURE, TILE } from '../../art/api';
import type { AreaLayout } from './types';
import {finishes,roomStyle} from './roomStyle';
import { expect, it } from 'vitest';
import { roomTheme } from '../../art/theme';
import { services } from '../../ui/town/serviceDesks';
import { hasWorkrooms } from '../../ui/town/venueLife';
import { venueSnapshot } from '../../ui/town/venueSnapshot';
import type { AgentInfo, OfficeSnapshot } from '../../../../shared/types';
import { assembleBuilding, coreAreas } from './building';
import { layoutProjectRoom } from './room';
import { columnsFor, scenicWindowWidth } from './geometry';
import { annex, civicWing, plans, venueWings } from './departments';
import { exhibits, venueStyle } from './venue';

it('covers every destination with a distinct installation pair', () => {
  expect(Object.keys(exhibits).sort()).toEqual(Object.keys(services).sort());
  expect(new Set(Object.values(exhibits).map((v) => v.slice(1).join('/'))).size).toBe(49);
});

it('assigns a different set of four wings to every destination', () => {
  expect(new Set(Object.values(plans).map((p) => p.join('/'))).size).toBe(49);
});

// Wall item centres are world pixels. Doors are world tiles. Include the
// complete painted frame, since the generic window footprint is only 2 tiles.
function checkFace(area: AreaLayout) {
  expect(area.walls.some(w => w.kind === 'face'), area.id).toBe(true);
  expect(area.walls.filter(w => w.kind === 'cap'), area.id).toHaveLength(2);
  expect(area.door, area.id).toBeDefined();
  if (area.kind === 'room') expect(area.shade, area.id).toBeDefined();
  const face = area.wallItems.filter(item => item.on === 'face');
  const windows = area.wallItems.filter(item => item.kind === 'window');
  for (const w of windows) {
    expect(w.on, area.id).toBe(area.rect.y === 0 ? 'face' : 'south');
    expect(w.baseY).toBe((area.rect.y + (w.on === 'south' ? area.rect.h : 2)) * TILE);
  }
  if (area.department) expect(windows.length, area.id).toBeGreaterThan(0);
  const door = area.door;
  const spans = face.filter(item => item.kind !== 'door_frame').map(item => {
    const width = scenicWindowWidth(item.variant) ?? FURNITURE[item.kind].footprint.w * TILE;
    return { kind: item.kind as string, l: item.cx - width / 2, r: item.cx + width / 2 };
  });
  if (door) {
    const wall = door.y === area.rect.y ? 'face' : 'south';
    const segments = area.walls.filter(w => w.kind === wall);
    const start = door.x * TILE, end = (door.x + door.w) * TILE;
    const cutout = segments.some(w => w.kind !== 'cap' && w.doorways?.some(o => o.x === start && o.w === end - start));
    // The lounge has a masonry wall on the left and glass on the right.
    const gap = segments.some(w => w.x + w.w === start) && segments.some(w => w.x === end)
      && segments.every(w => w.x + w.w <= start || w.x >= end);
    expect(cutout || gap, area.id + ' missing passage').toBe(true);
  }
  for (const f of area.furniture) {
    if (f.ty !== area.rect.y + 2 || !['plant_tall', 'bookshelf', 'fridge', 'arcade', 'water_cooler', 'vending_machine', 'toilet_stall'].includes(f.kind)) continue;
    const l = f.tx * TILE + (f.dx ?? 0);
    spans.push({kind: f.kind, l, r: l + FURNITURE[f.kind].footprint.w * TILE});
  }
  if (door && door.y === area.rect.y) {
    spans.push({ kind: 'door', l: door.x * TILE, r: (door.x + door.w) * TILE });
  }
  for (const a of spans) {
    if (a.kind !== 'window' && a.kind !== 'door') continue;
    expect(a.l).toBeGreaterThanOrEqual(area.rect.x * TILE);
    expect(a.r).toBeLessThanOrEqual((area.rect.x + area.rect.w) * TILE);
    for (const b of spans) {
      if (a === b) continue;
      expect(a.r <= b.l || a.l >= b.r, area.id + ' ' + a.kind + ' overlaps ' + b.kind).toBe(true);
    }
  }
}

it('keeps HQ windows clear of entrances on both sides of the corridor', () => {
  for (const area of coreAreas()) checkFace(area);
  for (const slot of [0, 1]) {
    for (let seed = 0; seed < 24; seed++) {
      const room = layoutProjectRoom({ id: 'office', slot, seed }, roomTheme(seed));
      checkFace(room);
      expect(room.wallItems.some(item => item.kind === 'window')).toBe(true);
    }
  }
});

it.each(Object.keys(exhibits))(
  '%s connects visiting projects to shared rooms without changing HQ',
  (place) => {
    const site = { place, label: place, workplace: hasWorkrooms(place) };
    const guest = { id: 'guest', roomId: 'team', status: 'idle' } as AgentInfo;
    const snapshot = {
      meta: { startedAt: 1 },
      rooms: [{ id: 'team', name: 'Team', seed: 42 }],
      agents: [guest],
    } as OfficeSnapshot;
    const here = venueSnapshot(snapshot, place, place, [guest], new Map());
    expect(here.rooms.some((r) => r.id === 'team')).toBe(true);
    expect(venueSnapshot(snapshot, place, place, [], new Map()).rooms.some((r) => r.id === 'team')).toBe(
      false,
    );
    const original = JSON.stringify(coreAreas());
    const rooms = here.rooms.map((r) => layoutProjectRoom(r, venueStyle(site, r.id, roomTheme(r.seed))));
    const b = assembleBuilding(columnsFor(here.rooms.map((r) => r.slot)), rooms, 1, site);
    for (const area of [...b.core, ...b.rooms]) checkFace(area);
    for(const area of [...b.core,...b.rooms,b.corridor])expect(finishes[roomStyle(area,place)]).toBeDefined();
    for(const level of ['scene/test','retreat/library','retreat/garden','retreat/archive','retreat/gallery']){
      const id='venue/'+place+'/'+level;
      const layout=layoutProjectRoom({id,slot:level==='scene/test'?2:3,seed:42},venueStyle(site,id,roomTheme(42)));
      expect(layout.door).toBeDefined();
      if(level==='scene/test')expect(layout.furniture.length).toBeGreaterThan(0);
      else expect(layout.department).toBe(level.split('/')[1]);
      checkFace(layout);
    }
    expect(b.corridor.furniture.some(f => f.kind === 'water_cooler')).toBe(false);
    expect(b.corridor.spots.some(s => s.kind === 'water')).toBe(false);
    if (['cave','dungeon','cemetery','port','base'].includes(place))
      expect(b.corridor.spots.some(s => s.kind === 'bench')).toBe(false);
    const visits = b.spots.filter((s) => s.group?.startsWith('visit:'));
    const civic = civicWing[place as keyof typeof plans];
    expect(new Set(visits.map((s) => s.areaId)).size).toBe(civic ? 6 : 5);
    expect((rooms.length - 1) % 2).toBe(0);
    expect(new Set(visits.map((s) => s.group?.slice(6)))).toEqual(
      new Set([...plans[place as keyof typeof plans], annex[place as keyof typeof annex], ...(civic ? [civic] : [])]),
    );
    const elevator = b.spots.find((s) => s.kind === 'elevator')!;
    const reach = b.grid.reachableFrom(elevator.tx, elevator.ty);
    expect(b.spots.filter((s) => reach[s.ty * b.grid.w + s.tx] !== 1).map((s) => s.id)).toEqual([]);
    const hall = rooms[0];
    expect(hall.feature).toBe(place);
    expect(b.corridor.promenade).toBe(place);
    expect(b.corridor.rugs).toHaveLength(0);
    expect(hall.spots.some((s) => s.kind === 'switch')).toBe(!hall.ground);
    for (const room of rooms.filter((r) => r.ground)) {
      expect(room.spots.filter((s) => ['switch', 'whiteboard', 'window'].includes(s.kind))).toEqual([]);
    }
    expect(hall.furniture.some((f) => f.kind === 'meeting_table')).toBe(false);
    const practice = hall.spots.filter((s) => s.group?.startsWith('practice:'));
    expect(practice).toHaveLength(
      ['court', 'football', 'pingpong'].includes(place) ? 2 : place === 'park' ? 1 : 0,
    );
    for (const block of hall.blocked!) {
      for (let y = block.y; y < block.y + block.h; y++)
        for (let x = block.x; x < block.x + block.w; x++) expect(reach[y * b.grid.w + x]).not.toBe(1);
    }
    for (const publicArea of [...b.core, b.corridor]) {
      expect(publicArea.ground).toBe(hall.ground);
      if (hall.ground && publicArea === b.corridor) expect(publicArea.walls).toHaveLength(0);
    }
    expect(rooms[0].spots.filter((s) => s.group?.startsWith('exhibit:'))).toHaveLength(6);
    expect(b.spots.filter((s) => s.areaId === 'team' && s.kind === 'desk')).toHaveLength(
      site.workplace ? 6 : 0,
    );
    expect(JSON.stringify(coreAreas())).toBe(original);
  },
);

it.each(Object.keys(exhibits) as (keyof typeof exhibits)[])('%s keeps both orientations of live rooms accessible', place => {
  const site = {place, label:place, workplace:hasWorkrooms(place)};
  const [set, support] = venueWings[place];
  for (const order of [['scene/test','retreat/'+support],['retreat/'+support,'scene/test']]) {
    const rooms = order.map((path,slot)=>{
      const id = 'venue/'+place+'/'+path;
      const area = layoutProjectRoom({id,slot,seed:42},venueStyle(site,id,roomTheme(42)));
      expect(area.department).toBe(path.startsWith('scene/') ? set : support);
      if (path.startsWith('scene/')) expect(area.wallItems.some(w=>w.kind==='whiteboard')).toBe(true);
      checkFace(area);
      return area;
    });
    const b = assembleBuilding(columnsFor([0,1]), rooms, 1, site);
    const lift = b.spots.find(s=>s.kind==='elevator')!;
    const reach = b.grid.reachableFrom(lift.tx,lift.ty);
    expect(b.spots.filter(s=>!reach[s.ty*b.grid.w+s.tx]).map(s=>s.id)).toEqual([]);
    for (const area of [...b.core,...rooms]) {
      const tiles = new Map<number,string>();
      for (const f of area.furniture) {
        const {w,h}=FURNITURE[f.kind].footprint;
        for(let i=0;i<w;i++) for(let j=0;j<h;j++){
          const tile=(f.ty+j)*b.grid.w+f.tx+i;
          expect(tiles.get(tile), area.id+' '+f.kind+' '+tile).toBeUndefined();
          tiles.set(tile,f.kind);
        }
      }
    }
  }
});

it.each(['tech','beach'])('provides actual work seats and task equipment in %s',place=>{
  const site={place,label:place,workplace:hasWorkrooms(place)};
  const rooms = ['brainstorming','incident-response','debug-lab'].map((task,slot)=>{
    const id='venue/'+place+'/usecase/'+task+'/example/0';
    const area=layoutProjectRoom({id,slot,seed:42},venueStyle(site,id,roomTheme(42)));
    expect(area.spots.filter(s=>s.kind==='desk')).toHaveLength(6);
    expect(area.furniture.some(f=>f.variant==='venue:'+['model','monitor','tools'][slot])).toBe(true);
    checkFace(area);
    return area;
  });
  const b=assembleBuilding(columnsFor([0,1,2]),rooms,1,site);
  const lift=b.spots.find(s=>s.kind==='elevator')!;
  const reach=b.grid.reachableFrom(lift.tx,lift.ty);
  expect(b.spots.filter(s=>!reach[s.ty*b.grid.w+s.tx]).map(s=>s.id)).toEqual([]);
});
