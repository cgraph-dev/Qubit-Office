import type { Cue } from '../../ui/town/repertoire';

export type Lot = [x: number, y: number, width: number, height: number];
export type Floor = { key: string; name: string };
export type Portal = { id: string; x: number; y: number; floor: string };
export type Prop = { id: string; kind: Cue[2] | Cue[3] };
export type Activity = { id: string; action: Cue[4]; props: [Prop, Prop] };
export type Place = { id: string; portal: Portal; floors: Floor[]; activities: Activity[] };
export type Lane = { id: string; path: string };

export const floorId = (place: string, level: number) => place + ':' + level;

// Saved keys must not depend on translations, map coordinates or menu order.
export function catalog(
  lots: Record<string, Lot>, floorsFor: (id: string) => Floor[], cues: readonly Cue[],
): Place[] {
  const sites = new Map<string, Place>();
  for (const [id,[x,y]] of Object.entries(lots)) {
    sites.set(id, { id, floors: floorsFor(id), activities: [],
      portal: { id: id + ':gate', x, y, floor: floorId(id, 0) } });
  }
  for (const [site,,left,right,action] of cues) {
    const place = sites.get(site);
    if (!place) throw Error('Unknown activity destination ' + site);
    const id = site + ':action:' + action;
    place.activities.push({ id, action, props: [
      { id: id + ':left', kind: left }, { id: id + ':right', kind: right },
    ] });
  }
  return [...sites.values()];
}

type Route = (x: number, y: number, u: number, v: number) => number[];
export function auditTown(places: Place[], lanes: Lane[], route: Route) {
  const errors: string[] = [];
  const seen = new Set<string>();
  function register(id: string) {
    if (!id || seen.has(id)) errors.push('Duplicate or empty ID ' + id);
    seen.add(id);
  }
  const home = places.find(p => p.id === 'tower')?.portal;
  if (!home) errors.push('Missing HQ');
  for (const lane of lanes) {
    register(lane.id);
    if (!lane.path) errors.push('Missing path ' + lane.id);
  }
  for (const place of places) {
    const { portal, floors } = place;
    register(place.id);
    register(portal.id);
    for (const floor of floors) register(floor.key);
    if (!floors.some(f => f.key === portal.floor)) errors.push('Missing landing ' + portal.id);
    for (const activity of place.activities) {
      register(activity.id);
      for (const prop of activity.props) register(prop.id);
    }
    if (!home || portal === home) continue;
    for (const [from,to] of [[home,portal],[portal,home]]) {
      const path = route(from.x,from.y,to.x,to.y);
      if (!path.length || path.at(-2) !== to.x || path.at(-1) !== to.y)
        errors.push('Unreachable ' + from.id + ' → ' + to.id);
    }
  }
  return errors;
}
