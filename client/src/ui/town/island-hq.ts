import type { Assignments, Company, CompanySummary, IslandSeat } from '../../../../shared/companies';
import { tr } from '../../../../shared/i18n';
import { access } from '../../net/access';
import type { UiContext } from '../context';
import { h } from '../dom';
import { businessConnection, chooseBusinessArea } from './business-access';
import { editCompanies } from './companies';
import { session, type Rooms } from './desks';
import { memoryPanel } from './island-memory';
import { departments, signalLabel } from './mission';
import { supervisor } from './recruit';
import { scopedSessions, signal } from './signals';
import './island-hq.css';

const button = (text: string, click: () => void) =>
  h('button', { type: 'button', text, on: { click } });
const field = (text: string, el: HTMLElement) => h('label', {}, h('span', { text }), el);
const note = (text: string) => h('p', { text });
const area = (rows: number) => h('textarea', { attrs: { rows, maxlength: 12000 } });

export function islandWorkers(ctx: UiContext) {
  const permissions = access();
  return !ctx.store.mock && permissions.local && permissions.messages && !permissions.remote
    ? scopedSessions(ctx, false).filter(supervisor) : [];
}

type Section = 'assistant' | 'departments';
export function islandHQ(ctx: UiContext, city: HTMLDialogElement, rooms: Rooms, places: Map<string, string>,
  section: Section, remember: (token: string, leads: string[]) => void) {
  chooseBusinessArea(login => openIsland(ctx, city, businessConnection(login), places,
    connection => editCompanies(rooms, places, new Map(departments()), connection), section, remember));
}

export function openIsland(ctx: UiContext, city: HTMLDialogElement, connection: ReturnType<typeof businessConnection>,
  places: Map<string, string>, manage: (account: ReturnType<typeof businessConnection>) => void,
  section: Section = 'assistant', remember?: (token: string, leads: string[]) => void) {
  const title = tr('Sede da ilha');
  const dialog = h('dialog', { class: 'island-hq', attrs: { 'aria-label': title } });
  const list = h('select', { attrs: { 'aria-label': tr('Empresas') } });
  const content = h('div', { class: 'island-content' });
  const status = h('div', { role: 'status' });
  let transferred = false;
  const edit = button(tr('Criar ou editar empresa'), () => {
    if (busy || transferred) return;
    // The company editor now owns this login and signs out when it closes.
    manage(connection);
    transferred = true;
    dialog.close();
  });
  const close = button(tr('Fechar'), () => dialog.close());
  let loading = 0;
  let busy = false;
  let refresh = () => {};
  const help = h('details', {}, h('summary', { text: tr('Como começar') }),
    h('ol', {}, ...[
      tr('Crie a empresa, escolha um espaço de trabalho e ative os departamentos. Salve e reabra a sede na mesma conta.'),
      tr('Escolha um assistente e peça duas opções. Revise cada mensagem. Enviar pode consumir créditos.'),
      tr('Abra o agente para ver a resposta. Compare as propostas, peça correções e registre sua decisão na memória.'),
      tr('Na próxima revisão, confira os resultados na Prefeitura. O envio é único, sem repetição automática.'),
      tr('Livre significa disponível. Trabalhando indica atividade. Se aparecer uma espera ou pedido de decisão, abra o agente. Na fila não significa concluído.'),
      tr('A empresa é contexto da mensagem. Confira a conta e as permissões do agente antes de enviar.'),
    ].map(text => h('li', { text }))));
  dialog.append(h('div', { class: 'island-hero' }, h('h2', { text: title }), close),
    h('div', { class: 'island-actions' }, list, edit), help, status, content);
  document.body.append(dialog);
  dialog.onkeydown = e => e.stopPropagation();
  dialog.oncancel = e => { if (busy) e.preventDefault(); };
  const timer = window.setInterval(() => refresh(), 1500);
  dialog.onclose = () => {
    ++loading;
    clearInterval(timer);
    if (!transferred) connection.close();
    dialog.remove();
  };
  dialog.showModal();
  function lock(value: boolean) {
    busy = value;
    list.disabled = edit.disabled = close.disabled = value;
  }
  async function load() {
    remember?.('', []);
    const req = ++loading;
    refresh = () => {};
    content.replaceChildren();
    status.textContent = tr('Carregando…');
    try {
      if (!list.length) {
        const companies: CompanySummary[] = await connection.request('');
        if (req !== loading) return;
        for (const co of companies) list.add(new Option(co.name + ' · ' + co.workspace, co.id));
        if (!companies.length) {
          list.hidden = true;
          help.open = true;
          status.textContent = tr('Crie sua primeira empresa para começar.');
          return;
        }
      }
      const company: Company = await connection.request('/' + list.value);
      if (req !== loading || !dialog.open) return;
      status.textContent = company.workspace + ' · ' + company.owner;
      show(company);
    } catch {
      if (req === loading) status.replaceChildren(tr('Não foi possível abrir a empresa.'), button(tr('Tentar novamente'), load));
    }
  }
  list.onchange = load;
  void load();

  function show(company: Company) {
    const goal = area(3);
    goal.value = company.goal;
    const report = area(5);
    const receipts = h('div', { class: 'island-log', attrs: { 'aria-live': 'polite' } });
    const advice = note(tr('Os rascunhos são temporários. Exporte antes de fechar ou trocar de empresa.'));
    const intro = h('div', { class: 'island-block' }, field(tr('Objetivo'), goal),
      button(tr('Usar exemplo'), () => {
        if (!goal.value.trim() || window.confirm(tr('Substituir o objetivo deste rascunho?'))) {
          goal.value = tr('Proponha duas formas de reduzir dúvidas sobre entregas. Compare custos e riscos. Use dados fictícios e não publique nada.');
          goal.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }), advice);
    const teams = new Map(departments());
    const brief = area(3);
    const sections = [h('div'), h('div', {}, field(tr('Orientação comum para os departamentos'), brief)), h('div', {},
      field(tr('Decisão e próxima revisão'), report), memoryPanel(company, connection, report))];
    const tabs = [tr('Assistente'), tr('Departamentos'), tr('Memória')].map((name, i) =>
      button('0' + (i + 1) + '  ' + name, () => select(i)));
    function select(index: number) {
      intro.hidden = index === 2;
      sections.forEach((s, i) => {
        s.hidden = i !== index;
        tabs[i].setAttribute('aria-pressed', String(i === index));
      });
    }
    const available = () => islandWorkers(ctx);
    const choices = new Map<IslandSeat, HTMLSelectElement>();
    const departmentSeats: HTMLSelectElement[] = [];
    const cards: ((agents: ReturnType<typeof available>) => void)[] = [];
    const alerts = h('div', { class: 'island-alerts', attrs: { 'aria-live': 'polite' } });
    const watched = new Set<string>();
    let alertKey = '';
    function focusAgent(token: string) {
      const current = available().find(a => session(a) === token);
      if (busy || !current) {
        refresh();
        return;
      }
      dialog.close();
      if (!city.classList.contains('native-view')) city.close();
      ctx.select({ type: 'agent', id: current.id }, { focus: true });
    }
    const notice = note('');
    function card(name: string, plan: string, key: IslandSeat) {
      const assistant = key === 'assistant';
      const seat = h('select');
      choices.set(key, seat);
      if (!assistant) departmentSeats.push(seat);
      const conversation = button(tr('Abrir agente'), () => focusAgent(seat.value));
      const draft = area(4);
      const preview = h('pre', { hidden: true });
      const state = h('strong', { role: 'status' });
      const result = h('div', { role: 'status' });
      const addressed = () => seat.selectedOptions[0].text + '\n\n' + text();
      const review = button(tr('Revisar mensagem'), () => {
        preview.textContent = addressed();
        preview.hidden = false;
        confirmSend.hidden = false;
        review.hidden = true;
        confirmSend.focus();
      });
      const text = () => [company.name + ' · ' + company.workspace, name, goal.value.trim(),
        assistant ? '' : brief.value.trim(), draft.value.trim()].filter(Boolean).join('\n\n');
      const sentRequests = new Set<string>();
      const duplicate = () => !assistant && !!seat.value && departmentSeats.some(other => other !== seat && other.value === seat.value);
      let roster = '';
      const invalidate = () => {
        preview.hidden = confirmSend.hidden = true;
        review.hidden = false;
      };
      const confirmSend = button(tr('Enviar e executar'), async () => {
        const token = seat.value;
        const message = text();
        const target = available().find(a => session(a) === token);
        if (busy || !target || preview.hidden || preview.textContent !== addressed() || duplicate() || sentRequests.has(token + ':' + message)) return;
        invalidate();
        lock(true);
        refresh();
        result.textContent = tr('Enviando…');
        const open = button(tr('Abrir agente'), () => focusAgent(token));
        const recipient = seat.selectedOptions[0].text;
        const row = h('div', { class: 'island-actions' }, h('strong', { text: name + ' · ' + target.name }));
        try {
          const current: Company = await connection.request('/' + company.id);
          if (current.revision !== company.revision || current.id !== company.id || !available().some(
            a => session(a) === token && a.name + ' · ' + a.account === recipient)) {
            result.textContent = tr('A empresa ou o agente mudou. Reabra a sede.');
            return;
          }
          const sent = await ctx.store.sendMessage(target.id, message, [], true);
          if ('error' in sent) {
            row.append(tr('Falha') + ' · ' + sent.error);
          } else {
            sentRequests.add(token + ':' + message);
            row.append((sent.message.runState === 'scheduled' ? tr('Agendada') : tr('Na fila')) + ' · ' + sent.message.id);
          }
        } catch {
          row.append(tr('Sem confirmação. Confira a fila antes de repetir.'));
        } finally {
          lock(false);
          refresh();
        }
        result.textContent = '';
        row.append(open);
        receipts.prepend(row);
      });
      invalidate();
      draft.value = plan;
      seat.onchange = draft.oninput = invalidate;
      if (!assistant) brief.addEventListener('input', invalidate);
      goal.addEventListener('input', invalidate);
      report.addEventListener('input', () => { if (assistant) invalidate(); });
      cards.push(agents => {
        const signature = JSON.stringify(agents.map(a => [session(a), a.name]));
        if (roster !== signature) {
          roster = signature;
          const previous = seat.options.length ? seat.value : company.assignments?.[key];
          seat.replaceChildren(new Option(tr('Escolha um agente'), ''));
          for (const a of agents) seat.add(new Option(a.name + ' · ' + a.account, session(a)));
          if (previous && !agents.some(a => session(a) === previous)) {
            const unavailable = new Option(tr('Agente indisponível'), previous);
            unavailable.disabled = true;
            seat.add(unavailable);
          }
          seat.value = previous ?? '';
          invalidate();
        }
        const selected = agents.find(a => session(a) === seat.value);
        if (selected) watched.add(selected.id);
        conversation.disabled = busy || !selected;
        const conflict = duplicate();
        if (conflict) invalidate();
        const label = conflict ? tr('Escolha um agente diferente para cada departamento.') : selected ? signalLabel(signal(selected)) : '';
        if (state.textContent !== label) {
          state.textContent = label;
          state.dataset.signal = selected ? signal(selected) : '';
        }
        seat.disabled = draft.disabled = busy;
        review.disabled = busy || !selected || !goal.value.trim() || !draft.value.trim() || conflict || sentRequests.has(seat.value + ':' + text());
        confirmSend.disabled = busy;
        if (!preview.hidden && preview.textContent !== addressed()) invalidate();
      });
      const copy = button(tr('Adicionar decisão ao pedido'), () => {
        if (report.value.trim() && !busy) {
          draft.value = draft.value + '\n' + report.value.trim();
          invalidate();
          refresh();
        }
      });
      copy.hidden = !assistant;
      return h('div', { class: 'island-block' }, h('h3', { text: name }), field(tr('Agente'), seat), state, conversation,
        field(tr('Pedido'), draft), copy, preview, review, confirmSend, result);
    }
    sections[0].append(card(tr('Assistente'), tr('Compare duas opções, riscos, custos e uma forma de medir o resultado. Aguarde minha decisão.'), 'assistant'));
    const active = company.departments.filter(d => d.enabled);
    if (!active.length) sections[1].append(note(tr('Ative departamentos ao editar a empresa.')));
    for (const d of active) sections[1].append(card([teams.get(d.place), places.get(d.place)].filter(Boolean).join(' · ') || d.place,
      d.plan || tr('Proponha um teste pequeno com critérios de sucesso. Aguarde minha decisão.'), d.place));
    const save = button(tr('Salvar atribuições'), async () => {
      if (busy || save.disabled) return;
      const assignments: Assignments = {};
      for (const [key, seat] of choices) if (seat.value) assignments[key] = seat.value;
      lock(true);
      refresh();
      try {
        const saved: Company = await connection.request('/' + company.id, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...company, assignments }),
        });
        if (saved.id !== company.id || saved.revision !== company.revision + 1) throw Error();
        company = saved;
        status.textContent = tr('Salvo no servidor · versão {0}', [saved.revision]);
      } catch {
        status.textContent = tr('Não foi possível salvar as atribuições. Reabra a sede.');
      } finally {
        lock(false);
        refresh();
      }
    });
    content.append(h('div', { class: 'island-actions island-tabs' }, ...tabs), save, alerts, receipts, notice, intro, ...sections);
    select(section === 'departments' ? 1 : 0);
    refresh = () => {
      brief.disabled = goal.disabled = report.disabled = busy;
      const agents = available();
      watched.clear();
      notice.textContent = agents.length ? '' : tr('Para enviar, conecte um agente Qubit local. Você pode preparar rascunhos agora.');
      for (const update of cards) update(agents);
      const live = new Set(agents.map(session));
      const assistant = choices.get('assistant')!.value;
      const leads = departmentSeats.map(s => s.value).filter(Boolean);
      remember?.(live.has(assistant) ? assistant : '', leads.filter(token => live.has(token)));
      save.disabled = busy || leads.length !== new Set(leads).size ||
        [...choices.values()].some(s => s.value && !live.has(s.value));
      const urgent = agents.filter(a => watched.has(a.id) && ['waiting', 'blocked', 'decision'].includes(signal(a)));
      const key = JSON.stringify(urgent.map(a => [session(a), a.name, signal(a)]));
      if (key !== alertKey) {
        alertKey = key;
        alerts.replaceChildren(...urgent.map(a => h('div', { class: 'island-actions' },
          h('strong', { text: a.name + ' · ' + signalLabel(signal(a)), attrs: { 'data-signal': signal(a) } }),
          button(tr('Abrir agente'), () => focusAgent(session(a))))));
      }
    };
    content.oninput = content.onchange = refresh;
    refresh();
  }
}
