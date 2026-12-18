import { tr } from '../../../../shared/i18n';
import type { IslandSeat } from '../../../../shared/companies';
import type { Action, Task, Work } from '../../../../shared/island-work';
import { h } from '../dom';

const note = (text:string)=>h('p',{text});
const button = (text: string, click: () => void) => h('button', { type:'button', text, on:{ click } });

export function islandInbox(work: Work, label: (seat: IslandSeat) => string, open: (token: string) => void,
  change: (action: Action) => void, resume: (goal: string) => void, revise: (task: Task) => void) {
  const states = {
    pending: tr('Confira a fila'), queued: tr('Na fila'), failed: tr('Falha'),
    accepted: tr('Aceito pelo responsável'), returned: tr('Correção solicitada'), cancelled: tr('Encerrado na sede'),
  };
  const root = h('div', { class:'island-inbox' });
  const filter = h('select',{attrs:{'aria-label':tr('Filtrar departamento')}});
  filter.add(new Option(tr('Todos os departamentos'),''));
  for(const key of new Set(work.tasks.map(t=>t.seat))) filter.add(new Option(label(key),key));
  const blocked=h('input',{type:'checkbox'});
  const apply=()=>{
    for(const group of groups.values()){
      for(const row of group.querySelectorAll('article')) row.hidden=
        (!!filter.value && row.dataset.seat!==filter.value) ||
        (blocked.checked && !['pending','failed','returned'].includes(row.dataset.state!));
      group.hidden=!group.querySelector('article:not([hidden])');
    }
  };
  filter.onchange=blocked.onchange=apply;
  root.append(filter,h('label',{},blocked,tr('Somente bloqueios')));
  const groups = new Map<string, HTMLElement>();
  for (const task of work.tasks) {
    let group = groups.get(task.goal);
    if (!group) {
      group = h('details', {}, h('summary', { text: task.goal }),
        button(tr('Retomar objetivo'), () => resume(task.goal)));
      groups.set(task.goal, group);
      root.append(group);
    }
    const card = h('article', { attrs: { 'data-seat':task.seat, 'data-state': task.state, 'data-task': task.id } },
      h('strong', { text: label(task.seat) + ' · ' + task.recipient }),
      h('p', { text: (work.dispatch?.task===task.id?tr('Envio autorizado'):states[task.state]) + ' · ' + new Date(task.at).toLocaleString() }),
      h('small', { text: task.id }), h('pre', { text: task.message }));
    if(task.deadline) card.append(note(tr('Prazo')+' · '+task.deadline));
    if(task.cap!==undefined) card.append(note(tr('Custo máximo')+' · USD '+(task.cap/100).toFixed(2)));
    if(task.cost) card.append(note(tr('Gasto registrado')+' · USD '+(task.cost.cents/100).toFixed(2)+' · '+task.cost.evidence));
    else if(task.receipt){
      const amount=h('input',{type:'number',attrs:{min:0,step:1,placeholder:tr('Centavos de dólar')}});
      const proof=h('input',{attrs:{placeholder:tr('Evidência do custo'),maxlength:1024}});
      card.append(h('details',{},h('summary',{text:tr('Registrar gasto')}),amount,proof,
        button(tr('Registrar gasto'),()=>{
          if(proof.value.trim() && amount.value && amount.validity.valid)
            change({kind:'cost',id:task.id,cents:amount.valueAsNumber,evidence:proof.value});
        })));
    }
    if(task.taskId) {
      const result=note('#'+task.taskId);
      card.append(result,button(tr('Consultar execução'),async()=>{
        const [, , id]=JSON.parse(task.token);
        try {
          const res=await fetch('/api/agents/'+encodeURIComponent(id)+'/qubit-tasks',{cache:'no-store'});
          if(!res.ok) throw Error();
          const data=await res.json();
          const item=data.tasks.find((t:{id:number})=>t.id===task.taskId);
          if(!item) throw Error();
          result.textContent=['#'+task.taskId,item.status,item.run_id,item.run_result,item.receipt_status].filter(Boolean).join(' · ');
        } catch { result.textContent=tr('Indisponível agora'); }
      }));
    }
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
    if (work.dispatch?.task!==task.id && (task.state === 'pending' || task.state === 'queued')) {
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
