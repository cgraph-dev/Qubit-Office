import { tr } from '../../../../shared/i18n';
import type { IslandSeat } from '../../../../shared/companies';
import type { Action, Task, Work } from '../../../../shared/island-work';
import { h } from '../dom';

const button = (text: string, click: () => void) => h('button', { type:'button', text, on:{ click } });

export function islandInbox(work: Work, label: (seat: IslandSeat) => string, open: (token: string) => void,
  change: (action: Action) => void, resume: (goal: string) => void, revise: (task: Task) => void) {
  const states = {
    pending: tr('Confira a fila'), queued: tr('Na fila'), failed: tr('Falha'),
    accepted: tr('Aceito pelo responsável'), returned: tr('Correção solicitada'), cancelled: tr('Encerrado na sede'),
  };
  const root = h('div', { class:'island-inbox' });
  const groups = new Map<string, HTMLElement>();
  for (const task of work.tasks) {
    let group = groups.get(task.goal);
    if (!group) {
      group = h('details', {}, h('summary', { text: task.goal }),
        button(tr('Retomar objetivo'), () => resume(task.goal)));
      groups.set(task.goal, group);
      root.append(group);
    }
    const card = h('article', { attrs: { 'data-state': task.state, 'data-task': task.id } },
      h('strong', { text: label(task.seat) + ' · ' + task.recipient }),
      h('p', { text: states[task.state] + ' · ' + new Date(task.at).toLocaleString() }),
      h('small', { text: task.id }), h('pre', { text: task.message }));
    if (task.correction) card.append(h('p', { text: tr('Correção de') + ' · ' + task.correction }));
    for (const event of task.events) card.append(h('p', {
      text: new Date(event.at).toLocaleString() + ' · ' + states[event.state] + ' · ' + event.note,
    }));
    const actions = h('div', { class:'island-actions' },
      button(tr('Abrir agente'), () => open(task.token)));
    for (const token of task.reviewers) {
      const [, account, id] = JSON.parse(token);
      actions.append(button(tr('Abrir revisor') + ' · ' + account + ' · ' + id, () => open(token)));
    }
    if (task.state === 'pending' || task.state === 'queued') {
      const evidence = h('textarea', { attrs: { rows: 2, maxlength: 4000 } });
      const pending = task.state === 'pending';
      card.append(h('label', {}, pending ? tr('Confira a fila antes de registrar o recibo ou confirmar a falha.') :
        tr('Decisão do responsável · resultado, evidência ou teste que falhou'), evidence));
      const record = (kind: 'failed' | 'queued' | 'accepted' | 'returned' | 'cancelled', title: string) =>
        button(title, () => {
          if (!evidence.value.trim()) { evidence.focus(); return; }
          change({ kind, id: task.id, note: evidence.value.trim() });
        });
      if (pending) actions.append(record('queued', tr('Registrar recibo')), record('failed', tr('Confirmar que não foi enviado')));
      else actions.append(record('accepted', tr('Aceitar resultado')), record('returned', tr('Pedir correção')),
        record('cancelled', tr('Encerrar acompanhamento sem parar o agente')));
    }
    if (task.state === 'returned' && !work.tasks.some(t => t.correction === task.id && !['failed','cancelled'].includes(t.state)))
      actions.append(button(tr('Preparar correção'), () => revise(task)));
    card.append(actions);
    group.append(card);
  }
  return root;
}
