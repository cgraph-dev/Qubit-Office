import { expect, it } from 'vitest';
import type { AgentInfo } from '../../../../shared/types';
import { visitors } from './presence';

it('never fills an empty room with an idle agent from elsewhere', () => {
  const agent = { id: 'outside', status: 'idle' } as AgentInfo;
  expect(visitors([agent], new Set(), new Set())).toEqual([]);
});

it('drops dismissed, busy and background visitors from local activities', () => {
  const agents = ['here', 'dismissed', 'busy', 'other'].map(
    (id) => ({ id, background: id === 'other', status: id === 'busy' ? 'working' : 'idle' }) as AgentInfo,
  );
  expect(visitors(agents, new Set(agents.map((a) => a.id)), new Set(['dismissed']))).toEqual([agents[0]]);
});

import type { OfficeSnapshot } from '../../../../shared/types';
import { venueSnapshot } from './venueSnapshot';
import { room, session, assign } from './desks';

it('builds local rooms from arrivals and pins without importing other sessions or desk reservations', () => {
  const agents = ['local', 'worker', 'pinned', 'shell'].map((id, i) => ({
    id,
    roomId: 'project' + i,
    status: id === 'worker' ? 'working' : 'idle',
    shells: id === 'shell' ? [{}] : [],
  })) as AgentInfo[];
  const snapshot = {
    meta: { startedAt: 123 },
    rooms: agents.map((a) => ({ id: a.roomId })),
    agents,
  } as OfficeSnapshot;
  const rooms = new Map([
    ['study', room('cafe', 'Study')],
    ['private', room('hotel', 'Other')],
  ]);
  assign(rooms, 'study', 1, session(agents[2]));
  assign(rooms, 'study', 2, session(agents[1]));
  const here = visitors(agents, new Set(agents.map((a) => a.id)), new Set());
  const local = venueSnapshot(snapshot, 'cafe', 'Cafe', here, rooms);
  expect(local.agents.map((a) => a.roomId)).toEqual(['project0', 'venue/cafe/study']);
  expect(local.rooms.map((r) => r.id)).toEqual(['venue/cafe', 'venue/cafe/public-wing', 'venue/cafe/study', 'project0']);
  expect(venueSnapshot(snapshot, 'cafe', 'Cafe', [], rooms).rooms.map((r) => r.id)).toEqual([
    'venue/cafe',
    'venue/cafe/public-wing',
    'venue/cafe/study',
  ]);
  expect(agents[2].roomId).toBe('project2');
});

import { ensureFloors, floorAssignments, floorVisitors } from './floors';
import { syncProjects } from './desks';

it('keeps upper floors and project overflow distinct from reception in both renderers', () => {
  const guests = Array.from({ length: 7 }, (_, i) =>
    ({ id: String(i), roomId: i === 6 ? 'unknown' : 'repo', status: 'idle' }) as AgentInfo);
  const snap = { meta: { startedAt: 1 }, rooms: [{ id: 'repo', name: 'Team' }], agents: guests } as OfficeSnapshot;
  const rooms = new Map();
  ensureFloors(rooms, 'hotel');
  assign(rooms, 'hotel:1', 0, session(guests[0]));
  assign(rooms, 'hotel:2', 0, session(guests[1]));
  syncProjects(rooms, 'hotel', guests, new Map([['repo', 'Team']]));
  const assignments = floorAssignments(rooms, 'hotel');
  const residents = (key: string) => floorVisitors(guests, 'hotel', key, assignments);
  expect(residents('hotel:0')).toEqual([guests[6]]);
  expect(residents('hotel:1')).toEqual([guests[0]]);
  expect(residents('live:hotel/2:repo')).toEqual([guests[5]]);
  const local = venueSnapshot(snap, 'hotel', 'Hotel', guests, rooms);
  expect(local.agents.map(a => a.roomId)).toEqual([
    'venue/hotel/hotel:1', 'venue/hotel/hotel:2', 'repo', 'repo', 'repo',
    'venue/hotel/live:hotel/2:repo', 'venue/hotel',
  ]);
  expect(local.agents.every(a => local.rooms.some(r => r.id === a.roomId))).toBe(true);
});

it('keeps arrival order through snapshot sorting and removes a visitor on new work', () => {
  const [a, b] = ['a', 'b'].map(id => ({ id, status: 'idle' }) as AgentInfo);
  const ids = new Set(['b', 'a']);
  expect(visitors([a, b], ids, new Set())).toEqual([b, a]);
  expect(visitors([{ ...b, status: 'working' }, a], ids, new Set())).toEqual([a]);
  expect(visitors([], ids, new Set())).toEqual([]);
});

it('retains the followed overflow visitor across roster changes and both floor views', () => {
  const guests = Array.from({ length: 14 }, (_, i) =>
    ({ id: 'guest-' + i, roomId: 'repo', status: 'idle' }) as AgentInfo);
  const target = guests[12];
  const rooms = new Map();
  ensureFloors(rooms, 'hotel');
  const projects = new Map([['repo', 'Launch']]);
  syncProjects(rooms, 'hotel', guests, projects);
  const key = floorAssignments(rooms, 'hotel').get(session(target))!;
  expect(key).toMatch(/^live:hotel\/[2-9]:repo$/);
  const ids = new Set([target.id, ...guests.map(a => a.id)]);
  const reordered = guests.slice(2).reverse();
  const here = visitors(reordered, ids, new Set());
  syncProjects(rooms, 'hotel', here, projects);
  expect(floorVisitors(here, 'hotel', key, floorAssignments(rooms, 'hotel'))[0]).toBe(target);
  const snap = { meta: { startedAt: 1 }, rooms: [{ id: 'repo', name: 'Launch' }], agents: reordered } as OfficeSnapshot;
  const local = venueSnapshot(snap, 'hotel', 'Hotel', here, rooms);
  const occupant = local.agents.find(a => a.id === target.id);
  expect(occupant?.roomId).toBe('venue/hotel/' + key);
  expect(local.rooms.some(r => r.id === occupant?.roomId)).toBe(true);
});
