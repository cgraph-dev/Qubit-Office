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
export function exactSession(a: Pick<AgentInfo, 'provider' | 'account' | 'id' | 'sessionId'>) {
  return JSON.stringify([a.provider ?? 'claude', a.account, a.id, a.sessionId]);
}

export function session(a: Pick<AgentInfo, 'provider' | 'account' | 'id' | 'sessionId'>) {
  // The numeric seat is durable. A chat and a process still require an exact session.
  if(a.provider==='qubit'&&/^qubit:.+:\d+$/.test(a.id)&&!a.id.includes(':chat:'))
    return JSON.stringify([a.provider,a.account,a.id,null]);
  return exactSession(a);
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
    r.desks=r.desks.map((v:string)=>{
      if(!v.startsWith('["qubit",'))return v;
      try{
        const [provider,account,id,sessionId]=JSON.parse(v);
        if(typeof id==='string')return session({provider,account,id,sessionId});
      }catch{ /* Unknown reservations must remain unavailable. */ }
      return v;
    });
    result.set(k, r);
  }
  return result;
}

// A live floor mirrors a project in the Office snapshot. Only its notes persist.
// Keep occupied seats stable when another process joins or the snapshot reorders.
export function syncProjects(
  rooms: Rooms,
  place: string,
  agents: Pick<AgentInfo, 'provider' | 'account' | 'id' | 'sessionId' | 'roomId' | 'status'>[],
  names: Map<string, string>,
) {
  const pinned = new Set<string>();
  for (const [key, r] of rooms)
    if (r.place === place && !key.startsWith('live:')) for (const desk of r.desks) if (desk) pinned.add(desk);
  const projects = new Map<string, Set<string>>();
  for (const a of agents) {
    if (a.id.startsWith('resident/') || !names.has(a.roomId) || a.status === 'offline') continue;
    const token = session(a);
    if (pinned.has(token)) continue;
    const members = projects.get(a.roomId) ?? new Set<string>();
    members.add(token);
    projects.set(a.roomId, members);
  }
  for (const [key, r] of rooms) {
    if (!key.startsWith('live:') || r.place !== place) continue;
    const project = key.slice(key.indexOf(':', 5) + 1);
    const name = names.get(project);
    if (name) r.title = name + ' · ' + key.slice(key.indexOf('/') + 1, key.indexOf(':', 5));
    const members = projects.get(project);
    r.desks = r.desks.map((v) => members?.delete(v) ? v : '');
  }
  for (const [project, members] of projects) {
    let floor = 1;
    for (const token of members) {
      for (;;) {
        const key = 'live:' + place + '/' + floor + ':' + project;
        const r = rooms.get(key) ?? room(place, names.get(project) + ' · ' + floor);
        const seat = r.desks.indexOf('');
        if (seat >= 0) {
          r.desks[seat] = token;
          rooms.set(key, r);
          break;
        }
        floor++;
      }
    }
  }
}

export function localRooms(rooms: Rooms) {
  return [...rooms].flatMap(([key, r]) => {
    if (!key.startsWith('live:')) return [[key, r]];
    return r.notes.some(Boolean) ? [[key, { ...r, desks: ['', '', ''] }]] : [];
  });
}
