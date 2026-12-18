import {localWriter} from './island-strata';
import {privateDetails,needsConfirmation} from '../../../../shared/island-safety';
import { planning } from './island-plan';
import { checkpoint } from '../../../../shared/island-plan';
import { operations, type Project } from './island-operations';
import { voiceDraft } from './island-voice';
import { totals } from '../../../../shared/island-operations';
import { duplicate as alreadySent, type Work, type Task } from '../../../../shared/island-work';
import { islandInbox, type InboxAction } from './island-inbox';
import { parseSupervisors } from '../../../../shared/companies';
import type { Assignments, Company, CompanySummary, IslandSeat } from '../../../../shared/companies';
import { tr } from '../../../../shared/i18n';
import { access } from '../../net/access';
import type { UiContext } from '../context';
import { h } from '../dom';
import { businessConnection, chooseBusinessArea } from './business-access';
import { editCompanies } from './companies';
import { exactSession as session, type Rooms } from './desks';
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

type Section = 'assistant' | 'departments' | 'meeting';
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
      const project = (query:string):Promise<Project> => connection.request('/'+company.id+'/project',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query}),
      });
      const [work, mapping] = await Promise.all([connection.request('/'+company.id+'/work'), project('').catch(()=>null)]);
      if (req === loading && dialog.open) show(company, work, mapping, project);
    } catch {
      if (req === loading) status.replaceChildren(tr('Não foi possível abrir a empresa.'), button(tr('Tentar novamente'), load));
    }
  }
  list.onchange = load;
  void load();

  function show(company: Company, work: Work, mapping:Project|null, project:(query:string)=>Promise<Project>) {
    const goal = area(3);
    const threadKey='office:island:thread:'+company.id;
    const previousThread=localStorage.getItem(threadKey);
    goal.value=work.tasks.find(t=>(t.thread??t.id)===previousThread)?.goal ?? company.goal;
    function rememberThread() {
      const t=work.tasks.find(t=>t.goal===goal.value.trim());
      if(t) localStorage.setItem(threadKey,t.thread??t.id);
    }
    goal.addEventListener('input',rememberThread);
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
    const dependency = h('select');
    const limits = [tr('Prazo'), tr('Custo máximo'), tr('Dados permitidos'), tr('Testes de aceitação'),
      tr('Ações externas permitidas'), tr('Quando parar')].map(title => ({ title, input: h('input', { attrs: { maxlength: 512 } }) }));
    const cap = limits[1].input;
    cap.type='number'; cap.min='0'; cap.step='0.01'; cap.placeholder='USD';
    const cents = () => cap.value ? Math.round(cap.valueAsNumber*100) : undefined;
    const tools = h('div');
    const sound=h('input',{type:'checkbox'});
    const audio=field(tr('Som nos novos alertas'),sound);
    let chime:AudioContext|undefined;
    sound.onchange=()=>{
      if(sound.checked && window.AudioContext) {
        chime ??= new AudioContext();
        void chime.resume();
      }
    };
    dialog.addEventListener('close',()=>void chime?.close(),{once:true});
    const criteria = h('details', {}, h('summary', { text: tr('Condições do pedido') }),
      note(tr('Estas instruções fazem parte da mensagem. Confira os limites do agente antes de enviar.')),
      ...limits.map(({ title, input }) => field(title, input)), field(tr('Depende de'), dependency));
    intro.append(criteria);
    const inbox = h('details', { class: 'island-history' });
    inbox.open = window.matchMedia('(min-width: 1050px)').matches;
    const revisions = new Map<IslandSeat, (task: Task) => void>();
    const label = (key: IslandSeat) => key === 'assistant' ? tr('Assistente') :
      [teams.get(key), places.get(key)].filter(Boolean).join(' · ') || key;
    const pause = button('', () => change({kind: work.paused ? 'resume' : 'pause'}));
    const stepEditors=new Map<IslandSeat,(id:string)=>void>();
    const issue=h('input',{attrs:{readonly:true}});
    const issueBar=h('div',{hidden:true},field('Paperclip',issue),button('×',()=>chooseIssue('')));
    function chooseIssue(id:string) {
      issue.value=id;
      issueBar.hidden=!id;
      issue.dispatchEvent(new Event('input',{bubbles:true}));
      if(id) select(1);
    }
    intro.append(issueBar);
    let invite:(token:string,goal:string,body:string)=>void;
    const local=localWriter(change,text=>{
      if(report.value.trim() && !confirm(tr('Substituir o relatório pelo resumo revisado?'))) return;
      report.value=text;
      report.dispatchEvent(new Event('input',{bubbles:true}));
      select(2);
      report.focus();
    });
    function renderWork() {
      local.render(work);
      const currentTools = tools.querySelectorAll<HTMLDetailsElement>('.island-tools > details');
      const expanded = [...currentTools].map(d=>d.open);
      tools.replaceChildren(operations(company,work,goal,report,label,
        available().map(a=>[session(a),a.name+' · '+a.account]),change,focusAgent,project,mapping,invite));
      tools.querySelector('.island-tools')!.append(planning(company,work,label,change,id=>{
        const plan=work.plans?.find(p=>p.id===id);
        const point=plan && checkpoint(work,plan);
        if(point) stepEditors.get(point.step.seat)?.(id);
      }));
      tools.querySelectorAll<HTMLDetailsElement>('.island-tools > details').forEach((d,i)=>d.open=!!expanded[i]);
      const drafts = new Map([...inbox.querySelectorAll<HTMLTextAreaElement>('article textarea')]
        .map(t => [t.closest('article')!.dataset.task, t.value]));
      const prior = dependency.value;
      dependency.replaceChildren(new Option(tr('Sem dependência'), ''));
      for (const t of work.tasks) dependency.add(new Option(label(t.seat) + ' · ' + t.goal.slice(0,40) + ' · ' + t.id.slice(0,8), t.id));
      dependency.value = prior;
      pause.textContent = work.paused ? tr('Retomar envios') : tr('Pausar envios');
      inbox.replaceChildren(h('summary', { text: tr('Histórico por objetivo') + ' · ' + work.tasks.length }),
        islandInbox(work, label, focusAgent, change, token=>available().some(a=>session(a)===token), task=>{
          const text=[task.goal,label(task.seat),task.recipient,task.receipt,
            ...task.reviews?.map(r=>r.evidence)??[],task.events.at(-1)?.note,...task.runs?.map(r=>r.runId+' · '+r.result)??[]]
            .filter(Boolean).join('\n');
          if(report.value.trim() && !confirm(tr('Substituir o relatório pelo resumo revisado?'))) return;
          report.value=text;
          report.dispatchEvent(new Event('input',{bubbles:true}));
          goal.value=task.goal;
          goal.dispatchEvent(new Event('input',{bubbles:true}));
          select(0);
          inbox.open=false;
          editor.querySelector<HTMLButtonElement>('[data-add-decision]')?.click();
        },previous => {
          if (goal.value.trim() && goal.value.trim() !== previous && !window.confirm(tr('Substituir o objetivo deste rascunho?'))) return;
          select(0);
          goal.value = previous;
          goal.dispatchEvent(new Event('input', { bubbles:true }));
          goal.focus();
        }, task => {
          const prepare = revisions.get(task.seat);
          if (!prepare || !available().some(a => session(a) === task.token)) {
            status.textContent = tr('Agente indisponível');
            return;
          }
          prepare(task);
          inbox.open = false;
        }));
      for (const t of inbox.querySelectorAll<HTMLTextAreaElement>('article textarea'))
        t.value = drafts.get(t.closest('article')!.dataset.task) ?? '';
    }
    async function update(action: InboxAction) {
      const next: Work = await connection.request('/' + company.id + '/work', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({version:work.version, action}),
      });
      if (next.version !== work.version + 1) throw Error();
      work = next;
      if(action.kind==='threadNote'){
        const t=work.tasks.find(t=>t.id===action.id);
        if(t) localStorage.setItem(threadKey,t.thread??t.id);
      }
      renderWork();
    }
    async function change(action: InboxAction) {
      if (busy) return;
      lock(true);
      refresh();
      try {
        await update(action);
        status.textContent = company.workspace + ' · ' + company.owner;
      } catch {
        status.textContent = tr('A empresa ou o agente mudou. Reabra a sede.');
      } finally {
        lock(false);
        refresh();
      }
    }
    const sections = [h('div'), h('div', {}, field(tr('Orientação comum para os departamentos'), brief)), h('div', {},
      field(tr('Decisão e próxima revisão'), report), memoryPanel(company, connection, report,chooseIssue))];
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
        if (!current) status.textContent = tr('Agente indisponível');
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
      const replacement = button(tr('Usar substituto'),()=>{
        const alternate=work.policies?.[key]?.alternate;
        if(!busy && alternate && available().some(a=>session(a)===alternate)){
          seat.value=alternate;seat.dispatchEvent(new Event('change',{bubbles:true}));
        }
      });
      const conversation = button(tr('Abrir agente'), () => focusAgent(seat.value));
      const draft = area(4);
      const voice = voiceDraft(dialog,()=>company.id+':'+key,area(3),value=>{
        if (busy) return;
        draft.value=[draft.value,value].filter(Boolean).join('\n');
        draft.dispatchEvent(new Event('input',{bubbles:true}));
      },mapping?.voice ? async (voice,text)=>(await connection.request('/'+company.id+'/voice',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,voice,confirm:true}),
      })).wav : undefined);
      const scope=mapping?.folders?.[key] ?? '';
      const editFile=h('input',{attrs:{maxlength:512}});
      const fileField=field(tr('Arquivo para edição na árvore de trabalho'),editFile);
      fileField.hidden=!scope;
      const profile=()=>work.policies?.[key];
      if(assistant) invite=(token,subject,text)=>{
        if(!available().some(a=>session(a)===token)) {status.textContent=tr('Agente indisponível');return;}
        if(!confirm(tr('Substituir o objetivo deste rascunho?'))) return;
        select(0);
        goal.value=subject;
        goal.dispatchEvent(new Event('input',{bubbles:true}));
        seat.value=token;
        seat.dispatchEvent(new Event('change',{bubbles:true}));
        draft.value=text;
        draft.dispatchEvent(new Event('input',{bubbles:true}));
        draft.focus();
      };
      const decision=h('dl',{class:'island-decision',hidden:true});
      let planId:string|undefined,stepIndex:number|undefined;
      const planLabel=h('strong');
      stepEditors.set(key,id=>{
        const plan=work.plans?.find(p=>p.id===id);
        const point=plan && checkpoint(work,plan);
        if(!plan || !point || point.step.seat!==key) return;
        if(!available().some(a=>session(a)===point.step.token)) {status.textContent=tr('Agente indisponível');return;}
        select(assistant?0:1);
        goal.value=plan.goal;
        goal.dispatchEvent(new Event('input',{bubbles:true}));
        seat.value=point.step.token;
        dependency.value=point.dependency;
        cap.value=String(point.step.cents/100);
        limits[3].input.value=point.step.check;
        draft.value=point.step.request;
        planId=id;stepIndex=point.index;
        planLabel.textContent=tr('Plano de execução')+' · '+(point.index+1);
        invalidate();refresh();draft.focus();
      });
      let reviewedRevision=0;
      const preview = h('pre', { hidden: true });
      const state = h('strong', { role: 'status' });
      const result = h('div', { role: 'status' });
      const addressed = () => seat.selectedOptions[0].text + '\n\n' + text();
      const review = button(tr('Revisar mensagem'), () => {
        reviewedRevision=company.revision;
        const fields=[
          [tr('Objetivo'),goal.value.trim()],[tr('Pasta do projeto'),scope || company.workspace],
          ...limits.map(l=>[l.title,l.input===cap && l.input.value?'USD '+l.input.value:l.input.value.trim()]),
          [tr('Depende de'),dependency.value],
        ];
        decision.replaceChildren(...fields.flatMap(([title,value])=>[
          h('dt',{text:title}),h('dd',{text:value || '—'}),
        ]));
        decision.hidden=false;
        preview.textContent = addressed();
        preview.hidden = false;
        confirmSend.hidden = false;
        review.hidden = true;
        confirmSend.focus();
      });
      const text = () => [company.name + ' · ' + company.workspace, name, goal.value.trim(),
        assistant ? '' : brief.value.trim(), draft.value.trim(),
        issue.value && 'Paperclip · '+issue.value,
        planId && tr('Plano de execução')+' · '+planId+' · '+(stepIndex!+1),
        editFile.value.trim() && tr('Arquivo para edição na árvore de trabalho')+' · '+editFile.value.trim(),
        scope && tr('Pasta do projeto')+' · '+scope,
        profile()?.role && tr('Função')+' · '+profile()!.role,
        profile()?.model && tr('Modelo')+' · '+profile()!.model,
        profile()?.tools && tr('Ferramentas')+' · '+profile()!.tools,
        ...limits.filter(l => l.input.value.trim()).map(l => l.title + ' · ' + (l.input===cap?'USD ':'') + l.input.value.trim()),
        dependency.value && tr('Depende de') + ' · ' + dependency.value,
        correction && tr('Correção de') + ' · ' + correction.id].filter(Boolean).join('\n\n');
      let correction: Task | undefined;
      const request = () => ({ seat: key, token: seat.value, recipient: seat.selectedOptions[0]?.text ?? '',
        goal: goal.value.trim(), issue:issue.value||undefined,plan:planId,step:stepIndex,cap:cents(), file:editFile.value.trim(), deadline:limits[0].input.value, scope, message: text(), dependency: dependency.value, correction: correction?.id ?? '' });
      const overBudget = () => {
        const amount=cents();
        if (!cap.validity.valid || (profile() && (amount===undefined || amount>profile()!.cents))) return true;
        if (work.budget===undefined) return false;
        const {spent,reserved,unknown}=totals(work.tasks);
        return unknown>0 || amount===undefined || spent+reserved+amount>work.budget;
      };
      const blocked = () => privateDetails(text()) || privateDetails(goal.value) || (!!issue.value && (cents()===undefined || work.tasks.some(t=>t.issue===issue.value &&
        !['failed','cancelled'].includes(t.state) && !(correction && t.state==='returned')))) || !mapping || overBudget() || work.paused || alreadySent(work, request()) ||
        (!!dependency.value && !work.tasks.some(t => t.id === dependency.value && t.state === 'accepted')) ||
        (!!correction && (correction.token !== seat.value || correction.goal !== goal.value.trim()));
      revisions.set(key, task => {
        select(assistant ? 0 : 1);
        goal.value = task.goal;
        seat.value = task.token;
        correction = task;
        planId=task.plan;stepIndex=task.step;
        if(task.cap!==undefined) cap.value=String(task.cap/100);
        chooseIssue(task.issue??'');
        select(assistant?0:1);
        dependency.value = task.dependency;
        draft.value = task.message + '\n\n' + tr('Correção solicitada') + ' · ' + task.events.at(-1)!.note;
        invalidate();
        refresh();
        draft.focus();
      });
      const duplicate = () => !assistant && !!seat.value && departmentSeats.some(other => other !== seat && other.value === seat.value);
      let roster = '';
      const invalidate = () => {
        decision.hidden = preview.hidden = confirmSend.hidden = true;
        review.hidden = false;
      };
      const confirmSend = button(tr('Enviar e executar'), async () => {
        const proposed = request();
        if (limits[4].input.value.trim() && !window.confirm(tr('Confirme as ações externas desta mensagem. Não inclua dados de pagamento ou identidade.')+'\n'+limits[4].input.value.trim())) return;
        const token = seat.value;
        const message = text();
        const target = available().find(a => session(a) === token);
        if (busy || !target || preview.hidden || reviewedRevision!==company.revision || preview.textContent !== addressed() || duplicate() || blocked()) return;
        const sensitive=needsConfirmation(proposed.message) || needsConfirmation(proposed.goal);
        if(sensitive && !window.confirm(tr('Autorizar esta ação uma única vez?')+'\n\n'+addressed())) return;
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
          await update({kind:'reserve', brief: proposed, confirmed:sensitive, revision: company.revision});
          const id = work.tasks[0].id;
          rememberThread();
          const showTask=()=>{
            const record=[...inbox.querySelectorAll('article')].find(a=>a.dataset.task===id);
            if(!record) return;
            const group=record.closest('details')!;
            record.hidden=group.hidden=false;
            inbox.open=group.open=true;
            record.tabIndex=-1;
            record.focus();
          };
          const transit=button(tr('Enviando…'),showTask);
          transit.className='island-transit';
          result.replaceChildren(transit);
          row.append(button(tr('Ver registro'),showTask));
          if (!dialog.open || !available().some(a => session(a) === token)) {
            await update({kind:'failed', id, note: tr('Agente indisponível')});
            result.textContent = tr('Agente indisponível');
            return;
          }
          const sent = await ctx.store.sendMessage(target.id, message, [], true);
          if ('error' in sent) {
            if (!sent.uncertain) await update({kind:'failed', id, note: sent.error});
            row.append((sent.uncertain ? tr('Sem confirmação. Confira a fila antes de repetir.') : tr('Falha')) + ' · ' + sent.error);
          } else {
            const taskId = (sent.message as {task_id?:number}).task_id;
            // Keep the receipt on screen even if another tab changed the journal.
            row.append(sent.message.id+' · ');
            await update({kind:'queued', id, note:sent.message.id, taskId});
            correction = undefined;
            planId=undefined;stepIndex=undefined;planLabel.textContent='';
            row.append(sent.message.runState === 'scheduled' ? tr('Agendada') : tr('Na fila'));
          }
        } catch {
          row.append(tr('Sem confirmação. Confira a fila antes de repetir.'));
        } finally {
          result.querySelector('.island-transit')?.remove();
          lock(false);
          refresh();
        }
        result.textContent = '';
        row.append(open);
        receipts.prepend(row);
      });
      invalidate();
      draft.value = plan;
      function resetLink(){
        planId=undefined;stepIndex=undefined;planLabel.textContent='';
        correction=undefined;invalidate();
      }
      seat.onchange=resetLink;
      draft.oninput = invalidate;
      if (!assistant) brief.addEventListener('input', invalidate);
      goal.addEventListener('input',resetLink);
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
        replacement.hidden=!agents.some(a=>session(a)===work.policies?.[key]?.alternate);
        replacement.disabled=busy;
        conversation.disabled = busy || !selected;
        const conflict = duplicate();
        if (conflict) invalidate();
        const label = privateDetails(text()) || privateDetails(goal.value) ? tr('Remova os dados de pagamento e identidade.') : issue.value && cents()===undefined ? tr('Defina o custo máximo para vincular a tarefa.') : !mapping ? tr('Indisponível agora') : overBudget() ? tr('Confira o custo máximo e o saldo disponível.') : conflict ? tr('Escolha um agente diferente para cada departamento.') : selected ? signalLabel(signal(selected)) : '';
        if (state.textContent !== label) {
          state.textContent = label;
          state.dataset.signal = selected ? signal(selected) : '';
        }
        editFile.disabled = seat.disabled = draft.disabled = busy;
        review.disabled = busy || !selected || !goal.value.trim() || !draft.value.trim() || conflict || blocked();
        confirmSend.disabled = busy || blocked();
        if (blocked()) invalidate();
        if (!preview.hidden && (reviewedRevision!==company.revision || preview.textContent !== addressed())) invalidate();
      });
      const copy = button(tr('Adicionar decisão ao pedido'), () => {
        if (report.value.trim() && !busy) {
          draft.value = draft.value + '\n' + report.value.trim();
          invalidate();
          refresh();
        }
      });
      if(assistant) copy.dataset.addDecision='';
      copy.hidden = !assistant;
      return h('div', { class: 'island-block' }, h('h3', { text: name }), field(tr('Agente'), seat), state, conversation, replacement,
        fileField,planLabel,field(tr('Pedido'), draft), voice, copy, decision, preview, review, confirmSend, result);
    }
    sections[0].append(card(tr('Assistente'), tr('Compare duas opções, riscos, custos e uma forma de medir o resultado. Aguarde minha decisão.'), 'assistant'));
    const active = company.departments.filter(d => d.enabled);
    if (!active.length) sections[1].append(note(tr('Ative departamentos ao editar a empresa.')));
    for (const d of active) sections[1].append(card([teams.get(d.place), places.get(d.place)].filter(Boolean).join(' · ') || d.place,
      d.plan || tr('Proponha um teste pequeno com critérios de sucesso. Aguarde minha decisão.'), d.place));
    const routing = h('details', {}, h('summary', {text: tr('Supervisor')}));
    const links = active.map(({place}) => {
      const supervisor = h('select');
      supervisor.add(new Option(tr('Assistente'), ''));
      for (const d of active) if (place !== d.place) supervisor.add(new Option(label(d.place), d.place));
      supervisor.value = company.supervisors?.[place] ?? '';
      routing.append(field(label(place), supervisor));
      return { place, supervisor };
    });
    const routingError = note('');
    routing.append(routingError);
    const assignments = (): Assignments => Object.fromEntries([...choices].filter(([,s]) => s.value).map(([k,s]) => [k,s.value]));
    const supervisors = () => parseSupervisors(Object.fromEntries(links.filter(l => l.supervisor.value)
      .map(l => [l.place, l.supervisor.value])), assignments());
    const save = button(tr('Salvar atribuições'), async () => {
      if (busy || save.disabled) return;
      lock(true);
      refresh();
      try {
        const saved: Company = await connection.request('/' + company.id, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...company, assignments: assignments(), supervisors: supervisors() }),
        });
        if (saved.id !== company.id || saved.revision !== company.revision + 1) throw Error();
        company = saved;
        renderWork();
        status.textContent = tr('Salvo no servidor · versão {0}', [saved.revision]);
      } catch {
        status.textContent = tr('Não foi possível salvar as atribuições. Reabra a sede.');
      } finally {
        lock(false);
        refresh();
      }
    });
    renderWork();
    const editor = h('div', {class:'island-editor'}, h('div', { class: 'island-actions island-tabs' }, ...tabs),
      h('div', {class:'island-actions'}, save, pause, audio), routing, alerts, receipts, notice, intro, ...sections, local.panel, tools);
    content.append(editor, inbox);
    if(section==='meeting') {
      const room=tools.querySelector<HTMLDetailsElement>('[data-meeting]');
      if(room){room.open=true;room.scrollIntoView({block:'nearest'});}
    }
    select(section === 'departments' ? 1 : 0);
    let polling=false;
    refresh = () => {
      local.panel.inert=busy;
      const pending=work.localDrafts?.find(d=>d.state==='running');
      if(!busy && !polling && pending) {
        if(Date.now()-pending.at>=150000) local.render(work);
        else {
          polling=true;
          const before=work.version;
          connection.request('/'+company.id+'/work').then((latest:Work)=>{
            if(!local.panel.isConnected || busy || work.version!==before || latest.version<=before) return;
            if(latest.version===before+1 && latest.localDrafts?.some(d=>d.id===pending.id && d.state!=='running')){
              work=latest;
              local.render(work);
            } else status.textContent=tr('A empresa ou o agente mudou. Reabra a sede.');
          }).catch(()=>{status.textContent=tr('Indisponível agora');}).finally(()=>{polling=false;});
        }
      }
      tools.inert = busy;
      pause.disabled = dependency.disabled = brief.disabled = goal.disabled = report.disabled = busy;
      for (const {input} of limits) input.disabled = busy;
      inbox.inert = busy;
      const agents = available();
      watched.clear();
      notice.textContent = agents.length ? '' : tr('Para enviar, conecte um agente Qubit local. Você pode preparar rascunhos agora.');
      for (const update of cards) update(agents);
      const live = new Set(agents.map(session));
      const assistant = choices.get('assistant')!.value;
      const leads = departmentSeats.map(s => s.value).filter(Boolean);
      remember?.(live.has(assistant) ? assistant : '', leads.filter(token => live.has(token)));
      for (const {supervisor} of links) supervisor.disabled = busy;
      const invalid = !supervisors();
      routingError.textContent = invalid ? tr('Escolha departamentos com agentes e evite ciclos de supervisão.') : '';
      save.disabled = busy || invalid || leads.length !== new Set(leads).size ||
        [...choices.values()].some(s => s.value && !live.has(s.value));
      const urgent = agents.filter(a => watched.has(a.id) && ['waiting', 'blocked', 'decision'].includes(signal(a)));
      const key = JSON.stringify(urgent.map(a => [session(a), a.name, signal(a)]));
      if (key !== alertKey) {
        if(alertKey && urgent.length && chime && sound.checked && chime.state==='running'){
          const osc=chime.createOscillator(), gain=chime.createGain();
          osc.frequency.value=660;gain.gain.value=.04;
          gain.gain.exponentialRampToValueAtTime(.0001,chime.currentTime+.22);
          osc.connect(gain).connect(chime.destination);osc.start();osc.stop(chime.currentTime+.22);
        }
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
