import type { AgentInfo, OfficeSnapshot, RoomInfo } from '../../../../shared/types';
import { session, type Rooms } from './desks';

// A project can have a notebook or a reserved desk here without its owner
// being physically present. Only visitors can appear in the local simulation.
export function venueSnapshot(
  snapshot: OfficeSnapshot,
  place: string,
  label: string,
  guests: AgentInfo[],
  rooms: Rooms,
): OfficeSnapshot {
  const local: RoomInfo[] = [];
  const pinned = new Map<string, string>();
  const projects = new Set<string>();
  const home = 'venue/' + place;
  function room(id: string, name: string) {
    let seed = 0;
    for (const letter of id) seed = (Math.imul(seed, 31) + letter.charCodeAt(0)) >>> 0;
    local.push({ id, name, seed, path: name, slot: local.length, createdAt: snapshot.meta.startedAt });
  }
  room(home, label);
  for (const [key, r] of rooms) {
    if (r.place !== place || key.startsWith('live:')) continue;
    const id = r.title ? home + '/' + key : home;
    if (r.title) room(id, r.title);
    for (const token of r.desks) if (token) pinned.set(token, id);
  }
  const agents = guests.map((a) => {
    const assigned = pinned.get(session(a));
    if (assigned) return { ...a, roomId: assigned };
    projects.add(a.roomId);
    return snapshot.rooms.some((r) => r.id === a.roomId) ? a : { ...a, roomId: home };
  });
  for (const r of snapshot.rooms) if (projects.has(r.id)) local.push({ ...r, slot: local.length });
  return { ...snapshot, rooms: local, agents, ptys: [] };
}
