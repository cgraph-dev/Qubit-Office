import { venueSnapshot } from './venueSnapshot';
import type { AgentInfo } from '../../../../shared/types';
import { OfficeStore } from '../../net/store';
import { createWorld } from '../../world';
import type { UiContext } from '../context';
import { session, syncProjects, type Rooms } from './desks';

// A private, disconnected snapshot source feeds the original Office room
// builder, pathfinder, social planner and renderer. Never publish venue state.
export function venueWorld(
  ctx: UiContext,
  canvas: HTMLCanvasElement,
  guests: () => AgentInfo[],
  rooms: Rooms,
  enteringVenue: (id: string) => boolean,
) {
  let active: ReturnType<typeof createWorld> | undefined;
  let timer = 0, layoutRevision = 0;
  function hide() {
    window.clearInterval(timer);
    for (const off of unsubscribe.splice(0)) off();
    active?.destroy();
    active = undefined;
    canvas.hidden = true;
  }
  let unsubscribe: (() => void)[] = [];
  let selected: AgentInfo | undefined;
  function show(place: string, label: string, preferred?: string) {
    hide();
    selected = guests().find(a => a.id === preferred);
    canvas.hidden = false;
    canvas.setAttribute('aria-label', label);
    const source = new OfficeStore();
    let previous = '';
    function refresh() {
      const snap = ctx.store.snapshot;
      const here = guests();
      const key = JSON.stringify([snap?.rev, here.map(a => [session(a), a.roomId]), layoutRevision]);
      if (key === previous) return;
      previous = key;
      if (!snap && !source.snapshot) return;
      const token = selected && session(selected);
      if (token && !here.some(a => session(a) === token)) {
        selected = undefined;
        canvas.dispatchEvent(new CustomEvent('venue-select', { bubbles: true }));
      }
      if (snap) syncProjects(rooms, place, here, new Map(snap.rooms.map(r => [r.id, r.name])));
      const local = venueSnapshot((snap ?? source.snapshot)!, place, label, here, rooms);
      source.pushReplay(local);
      canvas.dataset.rooms = String(local.rooms.length);
      canvas.dataset.present = String(here.length);
    }
    refresh();
    active = createWorld(canvas, source, { venue: true, enteringVenue });
    active.setOptions({ ...ctx.world.getOptions(), carArrivals: false });
    active.onSelect((hit) => {
      if (hit?.type === 'room') active?.focusRoom(hit.id);
      if (hit?.type === 'agent') {
        const guest = guests().find(a => a.id === hit.id);
        if (!guest) return;
        selected = guest;
        active?.focusAgent(hit.id, { follow: true });
        canvas.dispatchEvent(new CustomEvent('venue-select', { detail: hit.id, bubbles: true }));
      }
    });
    // Session changes preempt idle visits immediately. The local walking
    // clock still needs polling between snapshots for threshold crossings.
    unsubscribe = [ctx.store.on('snapshot', refresh), ctx.store.on('connection', refresh)];
    function visibility() {
      window.clearInterval(timer);
      if (document.hidden) return;
      refresh();
      timer = window.setInterval(refresh, 200);
    }
    document.addEventListener('visibilitychange', visibility);
    unsubscribe.push(() => document.removeEventListener('visibilitychange', visibility));
    visibility();
  }
  return { hide, show, selected: () => active ? selected?.id : undefined, invalidate: () => layoutRevision++ };
}
