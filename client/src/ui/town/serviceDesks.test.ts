import { expect, it } from 'vitest';
import type { AgentInfo, OfficeSnapshot } from '../../../../shared/types';
import { services } from './serviceDesks';
import { hasWorkrooms } from './venueLife';
import { ensureFloors } from './floors';
import { lots } from './harbor';
import { assign, localRooms, restore, session, type Rooms } from './desks';
import { venueSnapshot } from './venueSnapshot';

it('covers every city stop outside HQ and keeps service work in buildings', () => {
  expect(Object.keys(services).sort()).toEqual([...Object.keys(lots), 'fair'].filter(k=>k !== 'tower').sort());
  expect(new Set(Object.values(services).map(s=>s.label())).size).toBe(49);
  for (const [site, service] of Object.entries(services)) {
    expect(hasWorkrooms(service.host)).toBe(true);
    expect(site === service.host).toBe(hasWorkrooms(site));
  }
});

it('keeps one reservation across departments while preserving separate workbooks', () => {
  const agent = { id: 'guest', roomId: 'original', status: 'idle' } as AgentInfo;
  const snapshot = { agents: [agent], rooms: [], meta: { startedAt: 1 } } as unknown as OfficeSnapshot;
  const token = session(agent);
  let rooms: Rooms = new Map();
  for (const [site, {host}] of Object.entries(services)) {
    const key = site === host ? host + ':0' : host + ':service:' + site;
    const floors = ensureFloors(rooms,host);
    expect(floors.some(f=>f.key===key)).toBe(true);
    const local = () => venueSnapshot(snapshot,host,host,[agent],rooms);
    const id = 'venue/'+host+(site===host?'':'/'+key);
    if (site !== host) expect(local().rooms.some(r=>r.id===id)).toBe(false);
    assign(rooms,key,1,token);
    rooms.get(key)!.notes=[site,'Plan '+site,'Report '+site];
    rooms=restore(JSON.stringify(localRooms(rooms)));
    expect([...rooms.values()].flatMap(r=>r.desks).filter(Boolean)).toEqual([token]);
    expect(local().agents[0].roomId).toBe(id);
    expect(local().rooms.filter(r=>r.id===id)).toHaveLength(1);
    expect(venueSnapshot(snapshot,host,host,[],rooms).agents).toHaveLength(0);
    expect(agent.roomId).toBe('original');
  }
  expect(new Set([...rooms.values()].map(r=>r.notes[2]).filter(Boolean)).size).toBe(49);
});
