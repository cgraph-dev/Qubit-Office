import {tr} from '../../../../shared/i18n';
import type {Action,Work} from '../../../../shared/island-work';
import {privateDetails} from '../../../../shared/island-safety';
import {h} from '../dom';

const button=(text:string,click:()=>void)=>h('button',{type:'button',text,on:{click}});
export function localWriter(change:(action:Action)=>void,save?:(text:string)=>void) {
  const title=tr('Strata local · somente texto · US$ 0');
  const role=h('select',{attrs:{'aria-label':tr('Função')}});
  for(const name of [tr('Assistente'),tr('Líder'),tr('Especialista 1'),tr('Especialista 2'),tr('Crítico')])
    role.add(new Option(name,name));
  const prompt=h('textarea',{attrs:{rows:4,maxlength:5960,'aria-label':tr('Pedido')}});
  const run=button(tr('Gerar rascunho local'),()=>{
    if(!prompt.value.trim()) return prompt.focus();
    const text=role.value+' · '+prompt.value.trim();
    if(text.length>6000) return alert(tr('Confira os campos'));
    if(privateDetails(text)) return alert(tr('Remova os dados de pagamento e identidade.'));
    if(confirm(title+'\n\n'+text)) change({kind:'strata',text,confirmed:true});
  });
  const list=h('div');
  const panel=h('details',{},h('summary',{text:title}),role,prompt,run,list);
  const names={failed:tr('Falha'),running:tr('Na fila'),ready:tr('Registrar decisão'),
    accepted:tr('Aceito pelo responsável'),returned:tr('Correção solicitada')};
  function render(work:Work) {
    list.replaceChildren();
    run.disabled=work.paused || !!work.localDrafts?.some(d=>d.state==='running' && Date.now()-d.at<150000);
    for(const d of work.localDrafts??[]){
      const expired=d.state==='running' && Date.now()-d.at>=150000;
      const row=h('article',{},h('strong',{text:names[expired?'failed':d.state]+' · '+new Date(d.at).toLocaleString()}),
        h('p',{text:d.text}));
      if(d.result) row.append(h('small',{text:d.result.model+' · '+d.result.receipt}),h('pre',{text:d.result.answer}));
      if(d.review) row.append(h('p',{text:d.review.owner+' · '+d.review.note}));
      if(save && d.state==='accepted' && d.result) {
        const {answer,model,receipt}=d.result;
        row.append(button(tr('Levar resumo ao assistente'),()=>save([model,receipt,answer,d.review?.note].join('\n'))));
      }
      if(d.state==='ready'){
        const note=h('input',{attrs:{placeholder:tr('Evidência da revisão'),maxlength:2000}});
        const decide=(accepted:boolean)=>{
          if(!note.value.trim()) return note.focus();
          change({kind:'strataReview',id:d.id,note:note.value.trim(),accepted});
        };
        row.append(note,button(tr('Aprovar etapa'),()=>decide(true)),button(tr('Correção solicitada'),()=>decide(false)));
      }
      if(d.state==='returned'||expired||d.state==='failed') row.append(button(tr('Preparar correção'),()=>{
        const author=Array.from(role.options).find(o=>d.text.startsWith(o.value+' · '));
        if(author) role.value=author.value;
        prompt.value=[author?d.text.slice(author.value.length+3):d.text,d.review?.note].filter(Boolean).join('\n');
        prompt.focus();
      }));
      list.append(row);
    }
  }
  return {panel,render};
}
