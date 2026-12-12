import { it, expect } from 'vitest';
import { assign, restore, room, session } from './desks';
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
