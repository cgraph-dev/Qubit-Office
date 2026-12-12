import type { AgentInfo } from '../../../../shared/types';
export interface OfficeRoom {
  place: string;
  title: string;
  notes: string[];
  desks: string[];
}
export type Rooms = Map<string, OfficeRoom>;
export function room(place: string, title = ''): OfficeRoom {
  return { place, title, notes: ['', '', ''], desks: ['', '', ''] };
}
export function session(a: Pick<AgentInfo, 'provider' | 'account' | 'id' | 'sessionId'>) {
  return JSON.stringify([a.provider ?? 'claude', a.account, a.id, a.sessionId]);
}
export function assign(rooms: Rooms, key: string, index: number, id: string) {
  const target = rooms.get(key);
  if (!target || index < 0 || index >= target.desks.length) return;
  if (id) for (const r of rooms.values()) r.desks = r.desks.map((v) => (v === id ? '' : v));
  target.desks[index] = id;
}
export function restore(raw: string | null): Rooms {
  const result: Rooms = new Map();
  if (!raw) return result;
  const rows: unknown = JSON.parse(raw);
  if (!Array.isArray(rows)) throw Error('rooms');
  for (const pair of rows) {
    if (!Array.isArray(pair)) throw Error('room');
    const [k, r] = pair;
    if (
      typeof k !== 'string' ||
      typeof r?.place !== 'string' ||
      typeof r.title !== 'string' ||
      ![r.notes, r.desks].every(
        (a) => Array.isArray(a) && a.length === 3 && a.every((v) => typeof v === 'string'),
      )
    )
      throw Error('room');
    result.set(k, r);
  }
  return result;
}
