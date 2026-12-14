import { floorId, type Floor } from '../../world/town/catalog';
import { tr } from '../../../../shared/i18n';
import type { AgentInfo } from '../../../../shared/types';
import { room, session, type Rooms } from './desks';

const multilevel = new Set([
  'hotel', 'tech', 'hall', 'hospital', 'studio', 'bank', 'exchange', 'brokerage',
  'school', 'police', 'airport',
]);

export function floorsFor(place: string): Floor[] {
  const names = [place === 'hotel' ? tr('Recepção') : tr('Escritório')];
  if (multilevel.has(place)) names.push(tr('1º andar · Administração'), tr('2º andar · Reuniões'));
  return names.map((name, i) => ({ key: floorId(place, i), name }));
}

export function ensureFloors(rooms: Rooms, place: string) {
  const floors = floorsFor(place);
  for (const { key } of floors) if (!rooms.has(key)) rooms.set(key, room(place));
  return floors;
}

// A desk can be reserved in a different building. Only this building's
// occupants take part, and a manual reservation wins over a stale live seat.
export function floorAssignments(rooms: Rooms, place: string) {
  const assigned = new Map<string, string>();
  for (const [key, r] of rooms) {
    if (r.place !== place) continue;
    for (const token of r.desks)
      if (token && (!key.startsWith('live:') || !assigned.has(token))) assigned.set(token, key);
  }
  return assigned;
}

export function floorVisitors(guests: AgentInfo[], place: string, key: string, assigned: Map<string, string>) {
  return guests.filter(a => (assigned.get(session(a)) ?? floorId(place, 0)) === key);
}
