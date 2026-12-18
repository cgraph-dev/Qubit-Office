import {finishes,roomStyle} from './roomStyle';
import { expect, it } from 'vitest';
import { roomTheme } from '../../art/theme';
import { services } from '../../ui/town/serviceDesks';
import { hasWorkrooms } from '../../ui/town/venueLife';
import { venueSnapshot } from '../../ui/town/venueSnapshot';
import type { AgentInfo, OfficeSnapshot } from '../../../../shared/types';
import { assembleBuilding, coreAreas } from './building';
import { layoutProjectRoom } from './room';
import { columnsFor } from './geometry';
import { annex, civicWing, plans } from './departments';
import { exhibits, venueStyle } from './venue';

it('covers every destination with a distinct installation pair', () => {
  expect(Object.keys(exhibits).sort()).toEqual(Object.keys(services).sort());
  expect(new Set(Object.values(exhibits).map((v) => v.slice(1).join('/'))).size).toBe(49);
});

it('assigns a different set of four wings to every destination', () => {
  expect(new Set(Object.values(plans).map((p) => p.join('/'))).size).toBe(49);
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
    for(const area of [...b.core,...b.rooms,b.corridor])expect(finishes[roomStyle(area,place)]).toBeDefined();
    for(const level of ['scene','retreat/library']){
      const id='venue/'+place+'/'+level;
      const layout=layoutProjectRoom({id,slot:level==='scene'?2:3,seed:42},venueStyle(site,id,roomTheme(42)));
      expect(layout.door).toBeDefined();
      if(level==='scene')expect(layout.furniture).toHaveLength(0);
      else expect(layout.department).toBe('library');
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
      if (hall.ground) expect(publicArea.walls).toHaveLength(0);
    }
    expect(rooms[0].spots.filter((s) => s.group?.startsWith('exhibit:'))).toHaveLength(6);
    expect(b.spots.filter((s) => s.areaId === 'team' && s.kind === 'desk')).toHaveLength(
      site.workplace ? 6 : 0,
    );
    expect(JSON.stringify(coreAreas())).toBe(original);
  },
);
