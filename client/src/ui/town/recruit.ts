import { tr } from '../../../../shared/i18n';
import type { AgentInfo } from '../../../../shared/types';
import { access } from '../../net/access';
import { h } from '../dom';
import type { UiContext } from '../context';
import { session } from './desks';

export function supervisor(a: AgentInfo) {
  return a.provider === 'qubit' && !a.qubitSession && a.kind === 'main' &&
    a.status !== 'offline' && /^qubit:.+:\d+$/.test(a.id);
}

export function recruit(ctx: UiContext, city: HTMLDialogElement, name: string) {
  const local = () => !ctx.store.mock && !ctx.store.replaying && !access().remote && ctx.store.connection === 'open';
  const candidates = () => (ctx.store.snapshot?.agents ?? []).filter(a => supervisor(a) && !ctx.dismissed.has(a.id));
  const select = h('select', { attrs: { 'aria-label': tr('Supervisor') } });
  select.add(new Option(tr('Escolha um supervisor'), ''));
  let roster = '';
  const status = h('p', { role: 'status' });
  const hire = h('button', { type: 'button', class: 'ui-btn ui-btn--primary', text: tr('Contratar no Qubit') });
  const close = h('button', { type: 'button', class: 'ui-btn', text: tr('Fechar') });
  const title = tr('Visitante') + ' · ' + name;
  const dialog = h('dialog', { class: 'ui-dialog town-recruit', attrs: { 'aria-label': title } },
    h('header', { class: 'ui-dialog__head' }, h('h2', { text: title }), close),
    h('div', { class: 'ui-dialog__body' },
      h('p', { text: tr('Cria um agente permanente.') }),
      h('p', { text: tr('O supervisor avalia as tarefas deste agente e pode aprovar o trabalho ou pedir correções. A contratação não inicia uma tarefa.') }),
      select, hire, status));
  city.append(dialog);
  dialog.onkeydown = e => e.stopPropagation();
  close.onclick = () => dialog.close();
  let expected = '';
  let pending = false;
  function refresh() {
    if (!dialog.open) return;
    if (expected) {
      const worker = ctx.agent(expected);
      if (local() && worker?.provider === 'qubit' && worker.cityResident === name) {
        dialog.close();
        city.close();
        ctx.select({ type: 'agent', id: expected }, { focus: true });
      }
      return;
    }
    const seats = local() ? candidates() : [];
    const key = JSON.stringify(seats.map(a => [session(a), a.name]));
    if (key !== roster) {
      roster = key;
      const previous = select.value;
      select.length = 1;
      for (const a of seats) select.add(new Option(a.name + ' · ' + a.account, session(a)));
      select.value = seats.some(a => session(a) === previous) ? previous : '';
    }
    const hired = ctx.store.snapshot?.agents.some(a => a.cityResident === name);
    select.hidden = hire.hidden = !seats.length || !!hired;
    hire.disabled = pending || hire.hidden || !select.value;
    select.disabled = pending;
    const unavailable = tr('Conecte um escritório Qubit local com um supervisor ativo para contratar.');
    if (!pending) {
      if (hired) dialog.close();
      else if (!seats.length) status.textContent = unavailable;
      else if (status.textContent === unavailable) status.textContent = '';
    }
  }
  select.onchange = refresh;
  const off = [ctx.store.on('snapshot', refresh), ctx.store.on('connection', refresh)];
  const cleanup = () => {
    city.removeEventListener('close', cleanup);
    off.forEach(f => f());
    dialog.remove();
  };
  city.addEventListener('close', cleanup);
  dialog.onclose = cleanup;
  hire.onclick = async () => {
    refresh();
    if (hire.hidden || hire.disabled || !local() || expected || pending) return;
    const manager = candidates().find(a => session(a) === select.value)!;
    pending = true;
    refresh();
    status.textContent = tr('Aguardando o Qubit…');
    try {
      const res = await fetch('/api/agents/' + encodeURIComponent(manager.id) + '/qubit-hire', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resident: name, confirmed: true }), signal: AbortSignal.timeout(10000),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !Number.isSafeInteger(data.id) || data.id < 1)
        throw new Error(data.detail || data.error || data.code || tr('Verifique a conexão com o Qubit.'));
      expected = manager.id.replace(/\d+$/, String(data.id));
      status.textContent = tr('Agente contratado. Aguardando a atualização do escritório.');
    } catch (e) {
      status.textContent = String(e);
    } finally {
      pending = false;
      refresh();
    }
  };
  dialog.showModal();
  refresh();
}
