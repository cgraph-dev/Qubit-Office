import { terrace } from './island-terrace';
import { signal } from './signals';
import { signalLabel } from './mission';
import { tr } from '../../../../shared/i18n';
import { appearanceFromSeed, characterSprite } from '../../art';
import type { VisitWorld } from '../../world';
import type { UiContext } from '../context';
import { h } from '../dom';
import { hudIcon } from '../icons';
import { bindAgentButton } from './agentButton';
import { session } from './desks';
import { islandWorkers } from './island-hq';

const objects = {
  ledger: ['.kkkkkkkkk.', 'kvkwwwwwwok', 'kvkwooooowk', 'kvkwwwwwwwk', 'kvkwoooowwk', 'kvkwwwwwwwk', 'kvkwooooowk', 'kvkwwwwwwwk', 'kkkwwwwwrrk', '.kkkkkkkrk.'],
  board: ['.....kk.....','....kook....','kkkkkkkkkkkk','kaaaaaaaaaak','kowwwowwwook','kowbbowrrook','kowwwowwwook','kooooowwwook','kkkkkkkkkkkk','..ko....ok..','..kk....kk..'],
  guide: ['....kkk....','....kok....','kkkkkkkkk..','kttttttttk.','kkkkkkkkk..','....kok....','..kkkkkkkkk','.kaaaaaaaak','..kkkkkkkkk','....kok....','....kkk....'],
};

// These are shortcuts in the private venue, never new sessions or assignments.
export function islandRoom(ctx: UiContext, canvas: HTMLCanvasElement, world: VisitWorld) {
  const layer = h('div', { class: 'island-room', hidden: true });
  canvas.after(layer);
  const props = (['ledger', 'board', 'guide'] as const).map((id, i) => {
    const title = [tr('Caixa de entrada'), tr('Pessoas'), tr('Guia da ilha')][i];
    const b = h('button', { type: 'button', title, attrs: { 'aria-label': title, 'data-island-object': id } });
    b.innerHTML = hudIcon(objects[id]);
    b.append(h('span', { text: title }));
    b.onclick = () => canvas.dispatchEvent(new CustomEvent('island-object', { detail: id, bubbles: true }));
    layer.append(b);
    return b;
  });
  const extension=terrace(layer,()=>canvas.dispatchEvent(new CustomEvent('island-object',{detail:'meeting',bubbles:true})));
  let preferred = '';
  let leads: string[] = [];
  let seated:ReturnType<typeof islandWorkers>=[];
  let signature = '';
  let people: HTMLButtonElement[] = [];
  function refresh() {
    const workers = islandWorkers(ctx);
    if (!workers.some(a => session(a) === preferred)) preferred = '';
    const rank = (a: typeof workers[number]) => {
      if (session(a) === preferred) return 0;
      const label = a.name + ' ' + a.role;
      return /\b(assistant|assistente)\b/i.test(label) ? 1 : /\bceo\b/i.test(label) ? 2 : 3;
    };
    workers.sort((a,b) => rank(a) - rank(b) || a.id.localeCompare(b.id, undefined, { numeric: true }));
    // Resolve the assistant first, then prioritize assigned leads in department order.
    const others = workers.slice(1);
    const order = (a: typeof workers[number]) => {
      const i = leads.indexOf(session(a));
      return i < 0 ? leads.length : i;
    };
    others.sort((a,b) => order(a) - order(b));
    const seats = workers.slice(0, 1).concat(others.slice(0, 2));
    seated=seats;
    const key = JSON.stringify(seats.map(a => [session(a), a.name, a.role, a.seed, a.parts, a.look, signal(a)]));
    if (signature === key) return;
    signature = key;
    layer.classList.toggle('has-workers',seats.length>0);
    const focused = people.find(b => b === document.activeElement)?.dataset.agentId;
    for (const b of people) b.remove();
    people = seats.map((a, i) => {
      const token = session(a);
      const label = i ? a.role : tr('Assistente');
      const state=signal(a);
      const mark={decision:'!',blocked:'×',waiting:'?',working:'▶',idle:'•'}[state];
      const title = [label, a.name, a.account,signalLabel(state)].filter(Boolean).join(' · ');
      const b = h('button', { type: 'button', title, attrs: {
        'aria-label': title, 'data-island-seat': i ? 'lead' : 'assistant', 'data-agent-id': a.id,
      } });
      const sprite = characterSprite({
        appearance: appearanceFromSeed(a.seed, { look: a.look, parts: a.parts }),
        pose: i ? 'read' : 'raise_hand', dir: 'down', held: i ? 'papers' : 'none', frame: 0,
      });
      const image = h('img', { attrs: { alt: '', src: sprite.canvas.toDataURL(), draggable: 'false' } });
      b.dataset.signal=state;
      b.append(image, h('span', { text: mark+' '+a.name }));
      if (['decision','blocked','waiting'].includes(state)) b.append(h('b',{text:mark,attrs:{'aria-hidden':true}}));
      bindAgentButton(b, () => token, expected => {
        const live = islandWorkers(ctx).find(worker => session(worker) === expected);
        if (live && layer.isConnected) ctx.select({ type: 'agent', id: live.id }, { focus: true });
      });
      layer.append(b);
      if (a.id === focused) b.focus({ preventScroll: true });
      return b;
    });
    paint();
  }
  let lastView = '';
  function paint() {
    const home = world.roomScreen?.('venue/island');
    const wing = world.roomScreen?.('venue/island/public-wing');
    if (!home || !wing) return;
    const top = canvas.offsetTop;
    const height = canvas.clientHeight;
    const view = [top, height, home.x, home.y, home.w, wing.x, wing.y, signature].join('/');
    if (lastView === view) return;
    lastView = view;
    layer.hidden = false;
    layer.style.top = top + 'px';
    layer.style.height = height + 'px';
    layer.classList.toggle('compact', home.w < 150);
    function position(b: HTMLButtonElement, room: NonNullable<typeof home>, x: number, y: number) {
      b.style.left = Math.round(room.x + room.w * x) + 'px';
      b.style.top = Math.round(room.y + room.h * y) + 'px';
    }
    position(props[0], home, .19, .45);
    position(props[1], home, .81, .45);
    position(props[2], wing, .5, .28);
    position(extension.door,home,.5,.18);
    extension.floor.style.top=top+'px';
    extension.floor.style.height=height+'px';
    people.forEach((b, i) => position(b, i ? wing : home, [.5,.23,.77][i], .74));
  }
  refresh();
  return {
    refresh, paint, seated:()=>seated,
    prefer(token: string, assigned: string[]) { preferred = token; leads = assigned; refresh(); },
    destroy() { extension.floor.remove(); layer.remove(); },
  };
}
