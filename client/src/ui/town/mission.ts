import { civicDirectory } from './floors';
import { access } from '../../net/access';
import { companyPanel } from './companies';
import { tr } from '../../../../shared/i18n';
import type { UiContext } from '../context';
import { h } from '../dom';
import { aggregateTasks, statusLabel } from '../model';
import { session, type Rooms } from './desks';
import { connected, ledger, scopedSessions, reportedCost, type Signal } from './signals';
import './mission.css';

export function departments(): [string, string][] {
  return [
    ['alley', tr('Marketing')],
    ['cinema', tr('Criação')],
    ['studio', tr('Conteúdo de criadores')],
    ['station', tr('SEO')],
    ['restaurant', tr('Suporte')],
    ['arcade', tr('Produto')],
    ['hospital', tr('Qualidade')],
    ['tech', tr('Operações de modelos')],
    ['school', tr('Formação de agentes')],
  ];
}

const money = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 4,
});
function dollars(amount?: number) {
  return amount === undefined || !Number.isFinite(amount) ? '—' : money.format(amount);
}
export function signalLabel(s: Signal) {
  return {
    decision: tr('Precisa de você'),
    blocked: tr('Resposta pendente'),
    waiting: tr('Aguardando'),
    working: tr('Trabalhando'),
    idle: tr('Livre'),
  }[s];
}
export function missionControl(
  ctx: UiContext,
  rooms: Rooms,
  locations: Map<string, string>,
  openRoom: (id: string, level?: number) => void,
  openAgent: (id: string) => void,
) {
  const title = tr('Central de operações');
  const dialog = h('dialog', { class: 'town-mission', attrs: { 'aria-label': title } });
  const team = h('select', { attrs: { 'aria-label': tr('Departamento') } });
  team.add(new Option(tr('Todas as sessões'), ''));
  for (const [id, name] of departments()) team.add(new Option(name + ' · ' + locations.get(id), id));
  const filter = h('button', {
    type: 'button',
    text: tr('Precisa de você'),
    attrs: { 'aria-pressed': 'false' },
  });
  const close = h('button', { type: 'button', text: tr('Fechar'), on: { click: () => dialog.close() } });
  const go = h('button', {
    type: 'button',
    text: tr('Mesas de trabalho'),
    on: {
      click: () => {
        dialog.close();
        openRoom(team.value || 'hall');
      },
    },
  });
  const summary = h('div', { class: 'mission-summary' });
  const entries = h('div', { class: 'mission-list' });
  const source = h('small');
  let demo = ctx.store.mock;
  const simulation = h('button', {
    type: 'button',
    text: tr('Simulação'),
    on: {
      click: () => {
        demo = !demo;
        refresh();
      },
    },
  });
  const companies = h('button', {
    type: 'button',
    text: tr('Empresas'),
    attrs: { 'data-companies': true },
    on: { click: () => companyPanel(rooms, locations, new Map(departments())) },
  });
  const plans = h('div', { class: 'mission-plans' });
  const directory = h('details', {class:'mission-directory'}, h('summary', {text:tr('Serviços municipais')}));
  for (const section of civicDirectory()) {
    directory.append(h('button', {
      type:'button', text:section.name + ' · ' + locations.get(section.place),
      on:{click:() => { dialog.close(); openRoom(section.place, section.level); }},
    }));
  }
  dialog.append(
    h('header', {}, h('div', {}, source, h('strong', { text: title })), companies, close),
    h('div', { class: 'mission-filter' }, team, simulation, filter, go),
    directory,
    summary,
    plans,
    entries,
  );
  dialog.onkeydown = (e) => e.stopPropagation();
  let attention = false;
  const nodes = new Map<string, HTMLButtonElement>();
  function refresh() {
    const online = connected(ctx);
    simulation.hidden = ctx.store.mock || !ctx.store.snapshot?.meta.demo;
    if (simulation.hidden) demo = ctx.store.mock;
    companies.hidden = demo || !online || access().remote || !access().local;
    simulation.setAttribute('aria-pressed', String(demo));
    source.textContent = !online
      ? tr('Sessões indisponíveis')
      : demo
        ? tr('Simulação')
        : tr('Sessões conectadas');
    const all = ledger(scopedSessions(ctx, demo), rooms).entries;
    const visible = all.filter((row) => !team.value || row.place === team.value);
    const needs = visible.filter(
      (row) => row.state === 'decision' || row.state === 'blocked' || row.state === 'waiting',
    );
    const rows = attention ? needs : visible;
    const agents = rows.map((row) => row.agent);
    const costs = reportedCost(agents);
    const tasks = aggregateTasks(agents);
    const stat = (label: string, value: string) =>
      h('div', {}, h('small', { text: label }), h('b', { text: online ? value : '—' }));
    summary.replaceChildren(
      stat(tr('Sessões'), String(rows.length)),
      stat(tr('Tarefas concluídas'), tasks.completed + ' / ' + tasks.total),
      stat(tr('Precisa de você'), String(needs.length)),
      stat(tr('Custo informado'), dollars(costs.total) + ' · ' + costs.count + '/' + rows.length),
    );
    const notes = [...rooms].filter(
      ([key, r]) => !key.startsWith('live:') && r.place === (team.value || 'hall') && r.notes[1].trim(),
    );
    plans.hidden = !notes.length || (demo && !ctx.store.mock);
    plans.replaceChildren(
      ...notes.map(([, r]) => h('p', { text: (r.title || tr('Plano de trabalho')) + ' · ' + r.notes[1] })),
    );
    const retain = new Set<string>();
    for (const { agent: a, state, place } of rows) {
      const key = session(a);
      retain.add(key);
      let row = nodes.get(key);
      if (!row) {
        row = h('button', {
          type: 'button',
          on: {
            click: () => {
              const live = scopedSessions(ctx, demo).find((candidate) => session(candidate) === key);
              if (!live) return refresh();
              dialog.close();
              openAgent(live.id);
            },
          },
        });
        nodes.set(key, row);
        entries.append(row);
      }
      const current =
        a.tasks.find((t) => t.status === 'in_progress') ?? a.tasks.find((t) => t.status === 'pending');
      const detail = a.waitingFor || a.reply?.ask || current?.title || statusLabel(a.status);
      const values = [
        a.name,
        [locations.get(place), a.provider ?? 'Claude', a.model].filter(Boolean).join(' · '),
        detail,
        state === 'idle' || state === 'working' ? statusLabel(a.status) : signalLabel(state),
        dollars(a.stats.costUSD),
      ];
      if (!row.children.length) row.append(h('b'), h('small'), h('span'), h('em'), h('strong'));
      if (row.dataset.signal !== state) row.dataset.signal = state;
      values.forEach((v, i) => {
        if (row!.children[i].textContent !== v) row!.children[i].textContent = v;
      });
    }
    for (const [id, node] of nodes)
      if (!retain.has(id)) {
        node.remove();
        nodes.delete(id);
      }
    entries.querySelector('p')?.remove();
    if (!rows.length)
      entries.append(
        h('p', {
          text: !online
            ? tr('Sessões indisponíveis')
            : attention
              ? tr('Nenhum pedido pendente')
              : tr('Nenhuma sessão atribuída'),
        }),
      );
  }
  team.onchange = refresh;
  filter.onclick = () => {
    attention = !attention;
    filter.setAttribute('aria-pressed', String(attention));
    refresh();
  };
  const off = [ctx.store.on('snapshot', refresh), ctx.store.on('connection', refresh)];
  window.addEventListener('storage', refresh);
  dialog.onclose = () => {
    off.forEach((f) => f());
    window.removeEventListener('storage', refresh);
    dialog.remove();
  };
  refresh();
  document.body.append(dialog);
  dialog.showModal();
}
