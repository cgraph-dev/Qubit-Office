import { tr } from '../../../../shared/i18n';
import type { Company, IslandSeat } from '../../../../shared/companies';
import { checkpoint,type PlanAction } from '../../../../shared/island-plan';
import type { Work } from '../../../../shared/island-work';
import { h } from '../dom';

const btn=(text:string,click:()=>void)=>h('button',{type:'button',text,on:{click}});
export function planning(company:Company,work:Work,label:(seat:IslandSeat)=>string,change:(action:PlanAction)=>void,
  prepare:(id:string)=>void) {
  const panel=h('details',{},h('summary',{text:tr('Plano de execução')}));
  for(const plan of work.plans??[]) {
    const next=checkpoint(work,plan);
    panel.append(h('strong',{text:plan.goal+' · '+JSON.parse(plan.lead)[2]}));
    for(const [i,s] of plan.steps.entries()) {
      const row=work.tasks.find(t=>t.plan===plan.id && t.step===i);
      panel.append(h('p',{text:[row?.state==='accepted'?'✓':next?.index===i?'▶':'○',label(s.seat),
        JSON.parse(s.token)[2],s.request,s.check,'USD '+(s.cents/100).toFixed(2),row?.receipt].filter(Boolean).join(' · ')}));
    }
    if(next && (!next.task || ['failed','cancelled'].includes(next.task.state)))
      panel.append(btn(tr('Preparar próxima etapa'),()=>prepare(plan.id)));
  }
  for(const m of work.meetings??[]) {
    if(!m.decision || work.plans?.some(p=>p.meeting===m.id)) continue;
    const steps=h('div');
    const add=()=>{
      if(steps.childElementCount>=10) return;
      const seat=h('select',{attrs:{'aria-label':tr('Agente')}});
      for(const [id,token] of Object.entries(company.assignments??{}))
        seat.add(new Option(label(id as IslandSeat)+' · '+JSON.parse(token)[2],id));
      const request=h('textarea',{attrs:{placeholder:tr('Pedido'),rows:2,maxlength:2000}});
      const check=h('input',{attrs:{placeholder:tr('Testes de aceitação'),maxlength:2000}});
      const cap=h('input',{type:'number',attrs:{min:0,step:1,placeholder:tr('Centavos de dólar')}});
      const row=h('fieldset',{},seat,request,check,cap,btn('−',()=>row.remove()));
      steps.append(row);
    };
    add();add();
    panel.append(h('strong',{text:m.goal}),h('p',{text:m.decision}),steps,btn(tr('Adicionar etapa'),add),
      btn(tr('Aprovar plano'),()=>{
        const rows=[...steps.querySelectorAll('fieldset')].map(row=>{
          const seat=row.querySelector('select')!.value as IslandSeat;
          const [check,cap]=row.querySelectorAll('input');
          return {seat,token:company.assignments![seat]!,request:row.querySelector('textarea')!.value.trim(),
            check:check.value.trim(),cents:cap.valueAsNumber};
        });
        if(rows.length<2 || rows.some(s=>!s.token || !s.request || !s.check || !Number.isInteger(s.cents) || s.cents<0))
          return alert(tr('Confira os campos'));
        if(confirm(rows.map((s,i)=>[i+1,label(s.seat),JSON.parse(s.token)[2],s.request,s.check,'USD '+(s.cents/100).toFixed(2)].join(' · ')).join('\n')))
          change({kind:'plan',meeting:m.id,steps:rows});
      }));
  }
  if(panel.childElementCount===1) panel.append(h('p',{text:tr('Registre a recomendação da reunião primeiro.')}));
  return panel;
}
