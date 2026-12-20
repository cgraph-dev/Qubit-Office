import { annex, civicWing, names } from '../../world/layout/departments';
import { floorsFor } from './floors';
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
  const wing = annex[place as keyof typeof annex];
  if (wing) room(home + '/public-wing', names[wing]());
  const civic = civicWing[place as keyof typeof annex];
  if (civic) room(home + '/civic-wing', names[civic]());
  const levels = new Map(floorsFor(place).slice(1).map(f => [f.key, f.name]));
  for (const [key, name] of levels) {
    // Service floors appear in the simulation on first use, never as empty wings.
    const desk = rooms.get(key);
    if (key.includes(':service:') && !desk?.desks.some(Boolean) && !desk?.notes.some(Boolean)) continue;
    room(home + '/' + key, name);
  }
  for (const [key, r] of rooms) {
    if (r.place !== place) continue;
    if (key.startsWith('live:')) {
      // The first three seats retain the source project ID. Overflow floors
      // need separate rooms so the two interior views agree on occupancy.
      if (key.startsWith('live:' + place + '/1:') ||
          !guests.some(a => r.desks.includes(session(a)))) continue;
      const id = home + '/' + key;
      room(id, r.title);
      for (const token of r.desks) if (token && !pinned.has(token)) pinned.set(token, id);
      continue;
    }
    const id = levels.has(key) || r.title ? home + '/' + key : home;
    if (r.title && !levels.has(key)) room(id, r.title);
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

// Append a real Office room after fixed wings and jobs. Its identity belongs to
// this activity, so normal snapshot teardown handles the previous cast and desks.
export function projectScene(local: OfficeSnapshot, place: string, activity: string | undefined, title: string | undefined, cast: string[]) {
  if (!activity || !cast.length) return;
  const home = 'venue/' + place;
  const id = home + '/scene/' + encodeURIComponent(activity);
  const participants = local.agents.filter(a => a.status === 'idle' && cast.includes(a.id) && a.roomId === home);
  if (!participants.length) return;
  const name = title || local.rooms[0].name + ' · Studio';
  let seed = 0;
  for (const letter of id) seed = (Math.imul(seed, 31) + letter.charCodeAt(0)) >>> 0;
  local.rooms.push({id, name, path:name, slot:local.rooms.length, seed, createdAt:local.meta.startedAt});
  local.agents = local.agents.map(a => participants.includes(a) ? {...a, roomId:id} : a);
}
