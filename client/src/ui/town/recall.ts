import { session } from './desks';
import { bindAgentButton } from './agentButton';
import { appearanceFromSeed, characterSprite } from '../../art';
import { tr } from '../../../../shared/i18n';
import type { AgentInfo } from '../../../../shared/types';
import type { UiContext } from '../context';

export function recallKind(a: AgentInfo | undefined) {
  if (!a || a.background) return;
  if (a.status === 'waiting') return 'waiting';
  if (a.status === 'working' || a.status === 'shell' ||
      (a.status === 'idle' && a.shells?.length)) return 'work';
}

// Only identities are queued. Resolve status again before drawing or opening
// a session, so an old portrait can never take the user to a different guest.
export function phoneRecall(parent: HTMLDialogElement, ctx: UiContext, quiet: HTMLInputElement) {
  const box = document.createElement('button');
  box.type = 'button';
  box.className = 'town-recall';
  box.hidden = true;
  const portrait = document.createElement('canvas');
  portrait.width = 32;
  portrait.height = 36;
  portrait.setAttribute('aria-hidden', 'true');
  const text = document.createElement('span');
  text.setAttribute('role', 'status');
  box.append(portrait, text);
  parent.querySelector('header')!.append(box);
  const pending = new Map<string, string>();
  let current = '';
  let start = 0;
  let timer: number | undefined;
  function live(id: string) {
    if (!parent.open || ctx.store.replaying || (!ctx.store.mock && ctx.store.connection !== 'open') ||
        ctx.dismissed.has(id)) return;
    const a = ctx.agent(id);
    return a && session(a) === pending.get(id) && recallKind(a) ? a : undefined;
  }
  function hide() {
    window.clearInterval(timer);
    timer = undefined;
    pending.clear();
    current = '';
    box.hidden = true;
    text.textContent = '';
  }
  function draw() {
    const now = performance.now();
    const held = box.matches(':hover') || document.activeElement === box;
    if (current && !held && now - start >= 3800) pending.delete(current);
    let next: AgentInfo | undefined;
    for (const id of pending.keys()) {
      const a = live(id);
      if (!a) pending.delete(id);
      else if (!next || (a.status === 'waiting' && next.status !== 'waiting')) next = a;
    }
    const a = held && pending.has(current) ? live(current) : next;
    if (!a) return hide();
    if (a.id !== current) {
      current = a.id;
      start = now;
    }
    const waiting = a.status === 'waiting';
    const message = waiting ? tr('Aguardando você: {0}', [a.name]) : tr('{0} voltou ao trabalho.', [a.name]);
    const line = message + (pending.size > 1 ? ' +' + (pending.size - 1) : '');
    if (text.textContent !== line) {
      text.textContent = line;
      box.title = line;
    }
    box.classList.toggle('needs-attention', waiting);
    const c = portrait.getContext('2d');
    if (!c) return;
    const s = characterSprite({
      appearance: appearanceFromSeed(a.seed, { look: a.look, parts: a.parts, sub: a.kind === 'sub' }),
      pose: waiting ? 'raise_hand' : 'read',
      dir: 'down',
      held: waiting ? 'none' : 'phone',
      frame: quiet.checked ? 0 : Math.floor((now - start) / 240),
    });
    c.clearRect(0, 0, 32, 36);
    c.drawImage(s.canvas, 16 - s.ax, 34 - s.ay);
  }
  bindAgentButton(box, () => pending.get(current), token => {
    const id = current;
    if (pending.get(id) !== token || !live(id)) return;
    hide();
    parent.close();
    ctx.select({ type: 'agent', id }, { focus: true });
  });
  function show(id: string, token: string) {
    pending.set(id, token);
    if (!live(id)) {
      pending.delete(id);
      return;
    }
    box.hidden = false;
    draw();
    if (pending.size && timer === undefined) timer = window.setInterval(draw, 240);
  }
  function dispose() {
    hide();
    box.remove();
  }
  return { show, hide, dispose, refresh: () => { if (pending.size) draw(); } };
}
