import { pilots } from './island-pilots';
import { tr } from '../../../../shared/i18n';
import type { Company, IslandSeat } from '../../../../shared/companies';
import { nextRun, totals, type Schedule } from '../../../../shared/island-operations';
import type { Work, Action } from '../../../../shared/island-work';
import { h } from '../dom';

const field = (title:string, input:HTMLElement)=>h('label',{},h('span',{text:title}),input);
const button = (text:string,click:()=>void)=>h('button',{type:'button',text,on:{click}});
const section = (title:string,...items:HTMLElement[])=>h('details',{},h('summary',{text:title}),...items);
const note = (text:string)=>h('p',{text});
const input = (value='')=>h('input',{attrs:{value,maxlength:512}});
const number = (value:number,max=100000000)=>h('input',{type:'number',attrs:{min:0,max,value,step:1}});
const choice = (list:string[][],value?:string)=>{
  const select=h('select');
  for(const [id,title] of list) select.add(new Option(title,id));
  if(value!==undefined) select.value=value;
  return select;
};
const account = (token:string)=>JSON.parse(token).slice(1,3).join(' · ');
const time = (at:number)=>new Date(at).toLocaleString();
const usd = (n:number)=>'USD '+(n/100).toFixed(2);
export type Project = {folders:Partial<Record<IslandSeat,string>>; voice?:boolean;
  hits:{file:string;line:number;text:string;modified:string}[]};

export function operations(company:Company, work:Work, goal:HTMLTextAreaElement, report:HTMLTextAreaElement,
  label:(k:IslandSeat)=>string, agents:string[][], change:(a:Action)=>void, open:(t:string)=>void,
  project:(query:string)=>Promise<Project>, mapping:Project|null, invite:(token:string,goal:string,body:string)=>void) {
  const panel=h('div',{class:'island-tools'});
  const seats=Object.keys(company.assignments ?? {}).map(id=>[id,label(id as IslandSeat)]);
  const factory=section(tr('Fábrica'),note(company.name+' · '+company.workspace),note(company.id),
    note(tr('Vincule pastas no servidor local. Desvincular preserva os arquivos.')));
  for(const [seat,folder] of Object.entries(mapping?.folders??{}))
    factory.append(note(label(seat as IslandSeat)+' · '+folder));
  if(!mapping) factory.append(note(tr('Indisponível agora')));
  else if(!Object.keys(mapping.folders).length) factory.append(note(tr('Sem configuração para esta empresa')));
  const {spent,reserved,unknown}=totals(work.tasks);
  const balance=number(work.budget ?? 0);
  const limit=tr('Limite em centavos de dólar');
  const summary=[
    tr('Gasto registrado')+' · '+usd(spent),
    tr('Reservado')+' · '+usd(reserved),
    tr('Custo desconhecido')+' · '+unknown,
    tr('Custo máximo')+' · '+(work.budget===undefined?'—':usd(work.budget)),
  ];
  const pending=work.tasks.filter(t=>['pending','queued','returned','failed'].includes(t.state) &&
    !work.tasks.some(x=>x.correction===t.id && x.state!=='failed'));
  const checks=work.checks?.filter(c=>!c.done) ?? [];
  const incident=work.incident;
  const problem=incident ? ({
    stale:tr('A empresa ou o agente mudou. Reabra a sede.'),retry:tr('Tentativas esgotadas'),
    uncertain:tr('Confira a fila'),withdrawn:tr('Autorização retirada'),
  })[incident.reason] : '';
  const nextDecision = work.paused ? tr('Retomar envios') : checks.length ?
    tr('Concluir revisão')+' · '+checks[0].goal : pending.length ?
    tr('Confira a fila')+' · '+pending[0].recipient : '—';
  const history=work.tasks.flatMap(t=>[{at:t.at,text:label(t.seat)+' · '+t.goal},
    ...t.events.map(e=>({at:e.at,text:label(t.seat)+' · '+e.note})),
    ...t.cost?[{at:t.cost.at,text:usd(t.cost.cents)+' · '+t.cost.evidence}]:[]]);
  for(const task of work.tasks) {
    for(const review of task.reviews??[]) history.push({at:review.at,text:account(review.reviewer)+' · '+review.evidence});
    for(const run of task.runs??[]) history.push({at:run.at,text:run.runId+' · '+run.result});
  }
  for(const meeting of work.meetings??[]) history.push({at:meeting.at,text:tr('Sala de reunião')+' · '+meeting.goal});
  for (const d of work.decisions ?? []) history.push({at:d.at,text:d.source+' · '+d.text});
  for (const c of work.checks ?? []) history.push({at:c.done??c.at,text:(c.done?'✓ ':'… ')+c.goal+' · '+account(c.reviewer)});
  if(incident) history.push({at:incident.at,text:problem+' · '+incident.task});
  history.sort((a,b)=>b.at-a.at);
  const accepted=work.tasks.filter(t=>t.state==='accepted');
  const first=accepted.flatMap(t=>t.events.filter(e=>e.state==='accepted').map(e=>e.at)).sort((a,b)=>a-b)[0];
  const digest=[company.name+' · '+time(Date.now()),...summary,
    tr('Entregas aceitas')+' · '+accepted.length+' · '+(first?time(first):'—'),
    tr('Próxima decisão')+' · '+nextDecision,
    tr('Revisão pendente')+' · '+pending.length,
    ...checks.map(c=>time(c.at)+' · '+account(c.reviewer)+' · '+c.goal+' · '+usd(c.cents)),
    ...work.tasks.filter(t=>t.receipt && !t.cost).map(t=>t.receipt+' · '+tr('Custo desconhecido')),
    ...pending.map(t=>t.recipient+' · '+t.goal+' · '+(t.deadline || '—')),
    ...history.slice(0,20).map(e=>time(e.at)+' · '+e.text)].join('\n');
  panel.append(section(tr('Relatório da manhã'),h('pre',{text:digest}),
    button(tr('Adicionar à memória'),()=>append(digest)),
    field(limit,balance),button(tr('Salvar limite'),()=>change({kind:'budget',cents:balance.valueAsNumber}))));
  function append(text:string) {
    if (report.value.length+text.length+2>report.maxLength) {alert(tr('Texto muito longo'));return;}
    report.value=[report.value,text].filter(Boolean).join('\n\n');
    report.dispatchEvent(new Event('input',{bubbles:true}));
  }
  const decision=input(), query=input(), results=h('div');
  const library=section(tr('Biblioteca e decisões'),field(tr('Fonte'),decision),
    button(tr('Registrar decisão'),()=>change({kind:'decision',source:decision.value,text:report.value})),
    field(tr('Pesquisar Markdown'),query),button(tr('Pesquisar Markdown'),async()=>{
      try {
        const {hits,folders}=await project(query.value);
        results.replaceChildren(...Object.values(folders).map(note));
        if(!hits.length) results.append(note(tr('Nenhum resultado')));
        for(const hit of hits){
          const citation=hit.file+':'+hit.line+' · '+hit.modified+'\n'+hit.text;
          results.append(note(citation),button(tr('Adicionar à memória'),()=>append(citation)));
        }
      } catch {results.replaceChildren(note(tr('Indisponível agora')));}
    }),results);
  const seen=new Map<string,number>();
  for (const d of work.decisions ?? []) {
    const prefix=seen.has(d.source)?tr('Verifique a versão mais recente')+' · '+time(seen.get(d.source)!)+' → ':'';
    library.append(note(prefix+time(d.at)+' · '+d.source+' · '+d.text),button(tr('Adicionar à memória'),()=>append(time(d.at)+' · '+d.source+' · '+d.text)));
    if(!seen.has(d.source)) seen.set(d.source,d.at);
  }
  panel.append(library);
  if(seats.length){
    const who=choice(seats), role=input(), model=input(), tools=input(), cap=number(0);
    const alt=choice([['','—'],...agents]);
    const fill=()=>{
      const p=work.policies?.[who.value as IslandSeat];
      role.value=p?.role ?? label(who.value as IslandSeat);
      model.value=p?.model ?? ''; tools.value=p?.tools ?? ''; cap.value=String(p?.cents ?? 0);
      alt.value=p?.alternate ?? '';
    };
    who.onchange=fill; fill();
    panel.append(section(tr('Perfil do departamento'),field(tr('Agente'),who),field(tr('Função'),role),
      field(tr('Modelo'),model),field(tr('Ferramentas'),tools),field(tr('Substituto'),alt),field(limit,cap),
      note(tr('Modelo e ferramentas são instruções. Confira as permissões no agente.')),
      button(tr('Salvar perfil'),()=>change({kind:'policy',seat:who.value as IslandSeat,
        policy:{role:role.value,model:model.value,tools:tools.value,alternate:alt.value,cents:cap.valueAsNumber}}))));
  }
  const titles=[tr('Líder'),tr('Especialista 1'),tr('Especialista 2'),tr('Crítico')];
  const members=titles.map((_,i)=>choice(agents,agents[i]?.[0] ?? ''));
  const meetings=section(tr('Sala de reunião'),...members.map((m,i)=>field(titles[i],m)),
    button(tr('Criar reunião'),()=>change({kind:'meeting',goal:goal.value,members:members.map(m=>m.value)})));
  for(const m of work.meetings ?? []){
    const room=section(m.goal+' · '+time(m.at));
    m.members.forEach((token,i)=>{
      const entry=m.opinions.find(o=>o.token===token);
      room.append(button(titles[i]+' · '+account(token),()=>open(token)));
      if(!entry) room.append(button(tr('Preparar convite'),()=>invite(token,m.goal,[
        tr('Sala de reunião')+' · '+m.id,titles[i],tr('Proponha uma opção com custo, divergências, riscos e evidências ausentes.'),
      ].join('\n'))));
      if(entry) room.append(note(entry.option+' · '+entry.risk+' · '+usd(entry.cents)));
      else {
        const option=input(),risk=input(),cost=number(0);
        room.append(field(tr('Proposta'),option),field(tr('Risco e evidência ausente'),risk),field(limit,cost),
          button(tr('Registrar proposta'),()=>change({kind:'opinion',id:m.id,entry:{token,option:option.value,risk:risk.value,cents:cost.valueAsNumber}})));
      }
    });
    if(m.decision) room.append(note(m.decision),button(tr('Adicionar à memória'),()=>append(m.decision!)));
    else if(m.opinions.length===4) {
      const decision=input();
      room.append(button(tr('Pedir recomendação ao líder'),()=>invite(m.members[0],m.goal,[
        tr('Sala de reunião')+' · '+m.id,tr('Recomendação'),
        ...m.opinions.map(o=>[titles[m.members.indexOf(o.token)],o.option,o.risk,usd(o.cents)].join(' · '))
      ].join('\n'))),field(tr('Recomendação'),decision),button(tr('Registrar decisão'),()=>change({kind:'recommend',id:m.id,decision:decision.value})));
    }
    meetings.append(room);
  }
  meetings.dataset.meeting='';
  panel.append(meetings);
  const s=work.schedule;
  const maintenance=section(tr('Manutenção'),note(tr('A agenda cria revisões. O envio exige confirmação.')));
  for(const c of work.checks ?? []) {
    maintenance.append(note(time(c.at)+' · '+c.goal+' · '+usd(c.cents)),
      button(account(c.reviewer),()=>open(c.reviewer)));
    const task=work.tasks.find(t=>t.id===c.task);
    if(task) maintenance.append(note(task.receipt ?? task.id));
    if(task && ['pending','queued'].includes(task.state)) continue;
    if (!c.done) maintenance.append(button(tr('Concluir revisão'),()=>change({kind:'finishCheck',id:c.id})));
    else maintenance.append(note('✓ '+time(c.done)));
  }
  if(incident) maintenance.append(note(time(incident.at)+' · '+problem+' · '+incident.task));
  if(s) {
    maintenance.append(note(s.goal+' · '+s.zone+' · '+(s.next?time(s.next):tr('Após aprovação'))+
      ' · '+account(s.token)+' · '+usd(s.cents)));
    if(work.dispatch) {
      const job=work.dispatch;
      const task=work.tasks.find(t=>t.id===job.task)!;
      maintenance.append(note(tr('Envio autorizado')+' · '+account(task.token)),h('pre',{text:task.message}));
      if(job.phase!=='confirming') maintenance.append(button(tr('Retirar autorização'),()=>change({kind:'withdraw'})));
    } else {
      maintenance.append(button(tr('Desativar agenda'),()=>change({kind:'disableSchedule'})));
      const candidates=seats.filter(([id])=>{
        const token=company.assignments![id as IslandSeat]!;
        return JSON.parse(token)[2]!==JSON.parse(s.token)[2] && agents.some(([t])=>t===token);
      });
      if(!candidates.length) maintenance.append(note(tr('Escolha um agente diferente do revisor.')));
      else if(mapping && !work.paused) {
        const worker=choice(candidates);
        const body=h('textarea',{attrs:{rows:4,maxlength:3000}});
        const preview=h('pre');
        const approve=button(tr('Autorizar apenas a próxima execução'),()=>{
          const seat=worker.value as IslandSeat;
          const token=company.assignments![seat]!;
          const text=preview.textContent!;
          if(!body.value.trim() || !confirm(tr('Executar com o navegador fechado? Pode haver cobrança.')+'\n\n'+account(token)+'\n'+text)) return;
          change({kind:'approveNext',seat,token,text,scope:mapping.folders[seat]??'',revision:company.revision});
        });
        const show=()=>{
          const seat=worker.value as IslandSeat;
          const policy=work.policies?.[seat];
          preview.textContent=[company.name+' · '+company.workspace,s.goal,label(seat),mapping.folders[seat],
            policy?.role,policy?.model,policy?.tools,body.value.trim(),tr('Custo máximo')+' · '+usd(s.cents),
            tr('Somente leitura. Pare antes de ações externas e peça aprovação.')].filter(Boolean).join('\n\n');
          approve.disabled=!body.value.trim() || preview.textContent.length>6000 ||
            (policy!==undefined && policy.cents<s.cents) ||
            (work.budget!==undefined && (unknown>0 || spent+reserved+s.cents>work.budget));
        };
        worker.onchange=body.oninput=show;show();
        maintenance.append(field(tr('Agente'),worker),field(tr('Pedido'),body),preview,approve);
      }
    }
  }
  if(seats.length && !work.dispatch){
    const cadence=choice([['daily',tr('Diária')],['weekly',tr('Semanal')],['event',tr('Após aprovação')]],s?.cadence);
    const zone=input(s?.zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone);
    const reviewer=choice(seats,s?.reviewer),hour=number(s?.hour ?? 9,23),day=number(s?.weekday ?? 1,6);
    const from=number(s?.quietFrom ?? 22,23),to=number(s?.quietTo ?? 7,23),cents=number(s?.cents ?? 0);
    const concurrency=number(s?.concurrency??1,4); concurrency.min='1';
    const subject=input(s?.goal ?? company.goal);
    const schedule=():Schedule=>({goal:subject.value,reviewer:reviewer.value as IslandSeat,zone:zone.value,
      hour:hour.valueAsNumber,weekday:day.valueAsNumber,quietFrom:from.valueAsNumber,quietTo:to.valueAsNumber,
      cents:cents.valueAsNumber,concurrency:concurrency.valueAsNumber,cadence:cadence.value as Schedule['cadence']});
    const preview=note('');
    const enable=button(tr('Ativar agenda'),()=>change({kind:'schedule',schedule:schedule()}));
    const show=()=>{
      const next=nextRun(schedule(),Date.now());
      enable.disabled=next===undefined;
      preview.textContent=next===undefined?tr('Confira os campos'):next===0?tr('Após aprovação'):time(next);
    };
    maintenance.append(field(tr('Objetivo'),subject),field(tr('Supervisor'),reviewer),field(tr('Frequência'),cadence),
      field(tr('Fuso horário'),zone),field(tr('Hora local'),hour),field(tr('Dia da semana (0 = domingo)'),day),
      field(tr('Silêncio a partir de'),from),field(tr('Fim do silêncio'),to),field(limit,cents),field(tr('Revisões simultâneas'),concurrency),preview,enable);
    maintenance.oninput=show;show();
  }
  panel.append(maintenance,factory,pilots(append));
  return panel;
}
