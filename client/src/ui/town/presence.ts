import type { AgentInfo } from '../../../../shared/types';
import { tr } from '../../../../shared/i18n';

export function canVisit(a: AgentInfo, dismissed: ReadonlySet<string>) {
  return a.status === 'idle' && !a.background && !a.shells?.length && !dismissed.has(a.id);
}

export function visitors(
  agents: readonly AgentInfo[],
  ids: ReadonlySet<string>,
  dismissed: ReadonlySet<string>,
) {
  const available = new Map(agents.map(agent => [agent.id, agent]));
  // The city orders the followed visitor first. Snapshot ordering can
  // change on any update and must not silently swap people's roles.
  const here: AgentInfo[] = [];
  for (const id of ids) {
    const agent = available.get(id);
    if (agent && canVisit(agent, dismissed)) here.push(agent);
  }
  return here;
}

// The city keeps running in an interior. Resolve names against the live snapshot
// so a disconnected session never stays on the roster or becomes a participant.
export function roomRoster(
  dialog: HTMLDialogElement,
  header: HTMLElement,
  present: () => AgentInfo[],
  assigned: () => AgentInfo[],
  inspect: (id: string) => void,
) {
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.dataset.roster = '';
  header.append(toggle);
  const panel = document.createElement('div');
  panel.className = 'town-roster';
  panel.id = 'town-roster';
  panel.hidden = true;
  toggle.setAttribute('aria-controls', panel.id);
  toggle.setAttribute('aria-expanded', 'false');
  dialog.append(panel);
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '×';
  close.setAttribute('aria-label', tr('Fechar'));
  const content = document.createElement('div');
  panel.append(close, content);
  function expand(on: boolean) {
    if (on) refresh();
    panel.hidden = !on;
    toggle.setAttribute('aria-expanded', String(on));
    if (on) close.focus();
    else if (toggle.closest('[popover]')) dialog.querySelector<HTMLButtonElement>('[data-island-object=guide]')?.focus({ preventScroll: true });
    else toggle.focus({ preventScroll: true });
  }
  toggle.onclick = () => expand(!!panel.hidden);
  close.onclick = () => expand(false);
  let signature = '';
  let timer = 0;
  function refresh() {
    const desks = assigned(),
      seated = new Set(desks.map((a) => a.id));
    const guests = present().filter((a) => !seated.has(a.id));
    const key = JSON.stringify([guests, desks].map((group) => group.map((a) => [a.id, a.name])));
    if (key === signature) return;
    signature = key;
    toggle.textContent = tr('Nesta sala') + ' · ' + new Set([...guests, ...desks].map((a) => a.id)).size;
    const active = document.activeElement;
    const focused = active instanceof HTMLButtonElement && content.contains(active)
      ? active.dataset.agentId : undefined;
    let restore = close;
    content.replaceChildren();
    function section(label: string, agents: AgentInfo[]) {
      const title = document.createElement('strong');
      title.textContent = label + ' · ' + agents.length;
      content.append(title);
      for (const agent of agents) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.agentId = agent.id;
        if (agent.id === focused) restore = b;
        b.textContent = agent.name;
        b.onclick = () => {
          if ([...present(), ...assigned()].some((a) => a.id === agent.id)) inspect(agent.id);
        };
        content.append(b);
      }
    }
    section(tr('Visitantes'), guests);
    if (desks.length) section(tr('Mesas de trabalho'), desks);
    if (focused && !panel.hidden) restore.focus({ preventScroll: true });
  }
  function visibility() {
    clearInterval(timer);
    if (document.hidden || toggle.hidden) return;
    refresh();
    timer = window.setInterval(refresh, 600);
  }
  function show(visible: boolean) {
    clearInterval(timer);
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.hidden = !visible;
    if (visible) {
      document.addEventListener('visibilitychange', visibility);
      visibility();
    } else document.removeEventListener('visibilitychange', visibility);
  }
  return {
    show,
    back() {
      if (panel.hidden) return false;
      expand(false);
      return true;
    },
  };
}
