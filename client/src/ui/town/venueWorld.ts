import { venueSnapshot } from './venueSnapshot';
import type { AgentInfo } from '../../../../shared/types';
import { OfficeStore } from '../../net/store';
import { createWorld } from '../../world';
import type { UiContext } from '../context';
import { session, type Rooms } from './desks';

// A private, disconnected snapshot source feeds the original Office room
// builder, pathfinder, social planner and renderer. Never publish venue state.
export function venueWorld(
  ctx: UiContext,
  canvas: HTMLCanvasElement,
  guests: () => AgentInfo[],
  rooms: Rooms,
) {
  let active: ReturnType<typeof createWorld> | undefined;
  let timer = 0, layoutRevision = 0;
  function hide() {
    window.clearInterval(timer);
    active?.destroy();
    active = undefined;
    canvas.hidden = true;
  }
  function show(place: string, label: string) {
    hide();
    canvas.hidden = false;
    canvas.setAttribute('aria-label', label);
    const source = new OfficeStore();
    let previous = '';
    function refresh() {
      const snap = ctx.store.snapshot;
      const here = guests();
      const key = JSON.stringify([snap?.rev, here.map(session), layoutRevision]);
      if (key === previous) return;
      previous = key;
      if (!snap && !source.snapshot) return;
      const local = venueSnapshot((snap ?? source.snapshot)!, place, label, here, rooms);
      source.pushReplay(local);
      canvas.dataset.rooms = String(local.rooms.length);
      canvas.dataset.present = String(here.length);
    }
    refresh();
    active = createWorld(canvas, source, { venue: true });
    active.setOptions({ ...ctx.world.getOptions(), carArrivals: false });
    active.onSelect((hit) => {
      if (hit?.type === 'room') active?.focusRoom(hit.id);
      if (hit?.type === 'agent') active?.focusAgent(hit.id);
    });
    timer = window.setInterval(refresh, 200);
  }
  return { hide, show, invalidate: () => layoutRevision++ };
}
