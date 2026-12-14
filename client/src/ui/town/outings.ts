import { tr } from '../../../../shared/i18n';
import type { UiContext } from '../context';

// Per dashboard session. Switching between demo and live rosters must never
// transfer a pin, even if the two rosters happen to reuse the same ID.
export function outingRules() {
  const pinned = new Set<string>();
  let paused = false;
  return {
    pinned,
    get paused() { return paused; },
    toggle() { paused = !paused; },
    pin(id: string) {
      if (pinned.has(id)) pinned.delete(id);
      else pinned.add(id);
    },
    stay(id: string) { return paused || pinned.has(id); },
  };
}

const policies = new WeakMap<UiContext, ReturnType<typeof outingRules>[]>();

export function outingControls(ctx: UiContext, tools: HTMLElement) {
  const pair = policies.get(ctx) ?? [outingRules(), outingRules()];
  policies.set(ctx, pair);
  const current = () => pair[ctx.store.mock || ctx.store.liveSnapshot?.meta.demo ? 1 : 0];
  const seat = document.createElement('select');
  const pause = document.createElement('button');
  const pin = document.createElement('button');
  pause.type = pin.type = 'button';
  seat.setAttribute('aria-label', tr('Agente para manter na sede'));
  seat.style.gridColumn = '1 / -1';
  const refresh = () => {
    const policy = current();
    pause.textContent = tr('Pausar passeios');
    pause.setAttribute('aria-pressed', String(policy.paused));
    pin.textContent = tr('Manter na sede');
    pin.disabled = !seat.value;
    pin.setAttribute('aria-pressed', String(policy.pinned.has(seat.value)));
  };
  function roster() {
    const previous = seat.value;
    const policy = current();
    seat.replaceChildren(new Option(tr('Agente para manter na sede'), ''));
    for (const agent of ctx.store.snapshot?.agents ?? []) {
      if (agent.background || ctx.dismissed.has(agent.id)) continue;
      const label = policy.pinned.has(agent.id) ? tr('{0} · na sede', [agent.name]) : agent.name;
      seat.add(new Option(label, agent.id, false, agent.id === previous));
    }
    refresh();
  }
  pause.onclick = () => {
    current().toggle();
    refresh();
  };
  seat.onchange = refresh;
  pin.onclick = () => {
    if (!seat.value || !ctx.agent(seat.value)) return;
    current().pin(seat.value);
    roster();
  };
  tools.append(seat, pause, pin);
  tools.addEventListener('beforetoggle', roster);
  refresh();
  return (id: string) => current().stay(id);
}
