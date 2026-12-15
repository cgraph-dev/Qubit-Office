import { services } from './serviceDesks';
import { floorId, type Floor } from '../../world/town/catalog';
import { tr } from '../../../../shared/i18n';
import type { AgentInfo } from '../../../../shared/types';
import { room, session, type Rooms } from './desks';

const multilevel = new Set([
  'hotel', 'tech', 'hall', 'hospital', 'studio', 'bank', 'exchange', 'brokerage',
  'school', 'police', 'airport',
]);

// Append after the original three floors. IDs survive translation and reload.
export function civicDirectory() {
  return [
    {place:'hall', level:3, action:'hearing', name:tr('Tribunal')},
    {place:'hall', level:4, action:'mailroom', name:tr('Correios')},
    {place:'hall', level:5, action:'archive', name:tr('Arquivo municipal')},
    {place:'school', level:3, action:'stacks', name:tr('Biblioteca')},
    {place:'bank', level:3, action:'teller', name:tr('Atendimento bancário')},
  ];
}

export function floorsFor(place: string): Floor[] {
  const names = [place === 'hotel' ? tr('Recepção') : tr('Escritório')];
  if (multilevel.has(place)) names.push(tr('1º andar · Administração'), tr('2º andar · Reuniões'));
  for (const section of civicDirectory()) if (section.place === place) names[section.level] = section.name;
  const floors = names.map((name, i) => ({ key: floorId(place, i), name }));
  for (const [site, service] of Object.entries(services)) {
    if (service.host === place && site !== place)
      floors.push({ key: place + ':service:' + site, name: service.label() });
  }
  return floors;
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
