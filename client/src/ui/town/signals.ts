import type { AgentInfo } from '../../../../shared/types';
import type { UiContext } from '../context';
import { session, type Rooms } from './desks';

export function connected(ctx: UiContext) {
  return !!ctx.store.snapshot && !ctx.store.replaying && (ctx.store.mock || (ctx.store.connection === 'open' && !ctx.store.awaitingRoster));
}

export function mainSessions(ctx: UiContext) {
  return connected(ctx)
    ? (ctx.store.snapshot?.agents ?? []).filter(
        (a) => a.kind === 'main' && a.status !== 'offline' && !ctx.dismissed.has(a.id),
      )
    : [];
}

// The server can mix demo residents with real sessions on the same connection.
// Never include their example expenses in a live total.
export function scopedSessions(ctx: UiContext, demo = ctx.store.mock) {
  return mainSessions(ctx).filter((a) => (ctx.store.mock || a.id.startsWith('demo:')) === demo);
}

// A temporary project floor follows a visitor. Only an explicit reservation
// counts as an assignment, and the same session must never be counted twice.
export function assignments(rooms: Rooms) {
  const desks = new Map<string, string>();
  for (const [key, room] of rooms) {
    if (key.startsWith('live:')) continue;
    for (const id of room.desks) if (id) desks.set(id, room.place);
  }
  return desks;
}
export function signal(a: Pick<AgentInfo, 'status' | 'permission' | 'reply'>) {
  if (a.permission) return 'decision';
  if (a.reply?.blocked) return 'blocked';
  if (a.status === 'waiting' || a.reply) return 'waiting';
  if (a.status === 'working' || a.status === 'shell') return 'working';
  return 'idle';
}
export type Signal = ReturnType<typeof signal>;
const priority = { idle: 0, working: 1, waiting: 2, blocked: 3, decision: 4 };

export function ledger(agents: AgentInfo[], rooms: Rooms) {
  const desk = assignments(rooms);
  const lights = new Map<string, { state: Signal; agent: AgentInfo }>();
  const entries = agents.map((agent) => {
    const place = desk.get(session(agent)) ?? 'tower';
    const state = signal(agent);
    const prev = lights.get(place);
    if (!prev || priority[state] > priority[prev.state]) lights.set(place, { state, agent });
    return { agent, place, state } as const;
  });
  return { lights, entries };
}

export function reportedCost(agents: Pick<AgentInfo, 'stats'>[]) {
  let total = 0,
    count = 0;
  for (const { stats } of agents) {
    if (stats.costUSD === undefined || !Number.isFinite(stats.costUSD)) continue;
    total += stats.costUSD;
    count++;
  }
  return { total: count ? total : undefined, count };
}
