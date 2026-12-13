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
  expect(local.rooms.map((r) => r.id)).toEqual(['venue/cafe', 'venue/cafe/study', 'project0']);
  expect(venueSnapshot(snapshot, 'cafe', 'Cafe', [], rooms).rooms.map((r) => r.id)).toEqual([
    'venue/cafe',
    'venue/cafe/study',
  ]);
  expect(agents[2].roomId).toBe('project2');
});
