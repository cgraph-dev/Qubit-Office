import { it, expect } from 'vitest';
import { syncProjects, localRooms, assign, restore, room, session } from './desks';
it('moves one assignment without losing either room notebook', () => {
  const rooms = new Map([
    ['a', room('hotel')],
    ['b', room('cafe')],
  ]);
  rooms.get('a')!.notes[1] = 'day plan';
  assign(rooms, 'a', 1, 'worker');
  assign(rooms, 'b', 2, 'worker');
  const copy = restore(JSON.stringify([...rooms]));
  expect(copy.get('a')!.notes[1]).toBe('day plan');
  expect(copy.get('a')!.desks[1]).toBe('');
  expect(copy.get('b')!.desks[2]).toBe('worker');
  assign(copy, 'b', 2, '');
  expect(copy.get('b')!.desks[2]).toBe('');
});
it('does not retarget a recycled process ID or another account', () => {
  const a = { id: '123', account: 'store', sessionId: 'old' };
  expect(session(a)).not.toBe(session({ ...a, sessionId: 'new' }));
  expect(session(a)).not.toBe(session({ ...a, account: 'two' }));
  expect(() => restore('[["a",{}]]')).toThrow();
});

it('mirrors project activity without saving live assignments or moving pinned seats', () => {
  const members = Array.from({ length: 5 }, (_, i) => ({
    roomId: 'repo:client', status: 'working' as const, id: String(i), account: 'a', sessionId: String(i),
  }));
  const names = new Map([['repo:client', 'Client']]);
  const rooms = new Map([['manual', room('tech')]]);
  assign(rooms, 'manual', 0, session(members[0]));
  syncProjects(rooms, 'tech', members, names);
  const a = rooms.get('live:tech/1:repo:client')!;
  expect(a.desks).toEqual(members.slice(1, 4).map(session));
  expect(rooms.get('live:tech/2:repo:client')!.desks[0]).toBe(session(members[4]));
  a.notes[0] = 'Review';
  syncProjects(rooms, 'tech', members.slice(2).reverse(), names);
  expect(a.desks).toEqual(['', session(members[2]), session(members[3])]);
  syncProjects(rooms, 'hotel', [{ ...members[1], status: 'waiting' }], names);
  expect(rooms.get('live:hotel/1:repo:client')!.desks[0]).toBe(session(members[1]));
  const saved = restore(JSON.stringify(localRooms(rooms)));
  expect(saved.size).toBe(2);
  expect(saved.get('live:tech/1:repo:client')!.notes[0]).toBe('Review');
  expect(saved.get('live:tech/1:repo:client')!.desks).toEqual(['', '', '']);
  expect(saved.get('manual')!.desks[0]).toBe(session(members[0]));
});

it('appends civic offices without changing old floor keys or losing their assigned desks', async () => {
  const { civicDirectory, ensureFloors } = await import('./floors');
  const { repertoire } = await import('./repertoire');
  const catalog = repertoire();
  for (const section of civicDirectory()) {
    const rooms = new Map();
    const floors = ensureFloors(rooms, section.place);
    const key = section.place + ':' + section.level;
    expect(floors[section.level]).toEqual({key, name:section.name});
    expect(catalog.some(c => c[0] === section.place && c[4] === section.action)).toBe(true);
    rooms.get(key).desks[0] = 'reserved';
    ensureFloors(rooms, section.place);
    expect(rooms.get(key).desks[0]).toBe('reserved');
    expect(floors.slice(0,3).map(f => f.key)).toEqual([0,1,2].map(n => section.place + ':' + n));
  }
});

it('keeps visiting residents out of live project floors even on a room ID collision', () => {
  const rooms = new Map();
  syncProjects(rooms, 'hotel', [{id: 'resident/Kira', account: '', sessionId: '', roomId: 'local', status: 'idle'}], new Map([['local', 'Desk']]));
  expect(rooms.size).toBe(0);
});

it('retains a Qubit seat across new chats and migrates a saved reservation',()=>{
  const a={provider:'qubit' as const,id:'qubit:demo:3',account:'demo',sessionId:'old'};
  const r=room('hotel');
  r.desks[0]=JSON.stringify([a.provider,a.account,a.id,a.sessionId]);
  expect(restore(JSON.stringify([['hotel:0',r]])).get('hotel:0')!.desks[0]).toBe(session({...a,sessionId:'new'}));
  expect(session(a)).not.toBe(session({...a,id:'qubit:other:3'}));
  const chat={...a,id:'qubit:demo:chat:3'};
  expect(session(chat)).not.toBe(session({...chat,sessionId:'new'}));
});
