import { it, expect } from 'vitest';
import type { AgentInfo } from '../../../../shared/types';
import type { UiContext } from '../context';
import { room, session, assign } from './desks';
import { ledger, scopedSessions, reportedCost } from './signals';

function actor(id: string, costUSD?: number): AgentInfo {
  return {
    id,
    account: 'north',
    sessionId: 'original',
    kind: 'main',
    status: 'idle',
    stats: { costUSD },
  } as AgentInfo;
}
it('charges neither visitors nor a new session to a previously assigned department', () => {
  const a = actor('a');
  const rooms = new Map([
    ['live:project', room('alley')],
    ['cinema:0', room('cinema')],
  ]);
  rooms.get('live:project')!.desks[0] = session(a);
  expect(ledger([a], rooms).entries[0].place).toBe('tower');
  assign(rooms, 'cinema:0', 0, session(a));
  expect(ledger([a], rooms).entries[0].place).toBe('cinema');
  expect(ledger([{ ...a, sessionId: 'replacement' }], rooms).entries[0].place).toBe('tower');
});
it('prioritizes decisions, blocked replies, waiting, work and idle in either order', () => {
  const a = actor('a'),
    b = actor('b'),
    c = actor('c'),
    d = actor('d'),
    e = actor('e');
  b.status = 'shell';
  c.status = 'waiting';
  d.reply = { id: 'ask', ask: 'Ready?', at: 1, blocked: true, options: [] };
  e.permission = {} as AgentInfo['permission'];
  const agents = [a, b, c, d, e];
  for (const [i, state] of ['idle', 'working', 'waiting', 'blocked', 'decision'].entries()) {
    const group = agents.slice(0, i + 1);
    expect(ledger(group, new Map()).lights.get('tower')?.state).toBe(state);
    expect(ledger(group.reverse(), new Map()).lights.get('tower')?.state).toBe(state);
  }
});
it('keeps demo costs separate, drops unavailable sessions and clears a replay', () => {
  const real = actor('real', 1),
    demo = actor('demo:1', 500);
  const ctx = {
    store: {
      mock: false,
      connection: 'open',
      snapshot: {
        agents: [real, demo, actor('hidden'), { ...real, status: 'offline' }, { ...demo, kind: 'sub' }],
      },
    },
    dismissed: new Set(['hidden']),
  } as unknown as UiContext;
  expect(scopedSessions(ctx)).toEqual([real]);
  expect(scopedSessions(ctx, true)).toEqual([demo]);
  expect(reportedCost(scopedSessions(ctx))).toEqual({ total: 1, count: 1 });
  Object.assign(ctx.store, { replaying: true });
  expect(scopedSessions(ctx)).toEqual([]);
  Object.assign(ctx.store, { connection: 'closed', replaying: false });
  expect(scopedSessions(ctx)).toEqual([]);
});
it('distinguishes unknown from zero and reports the number of sources', () => {
  expect(reportedCost([actor('a'), actor('b', NaN)])).toEqual({ total: undefined, count: 0 });
  expect(reportedCost([actor('a'), actor('b', 0)])).toEqual({ total: 0, count: 1 });
});
