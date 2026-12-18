import { tr } from '../../../../shared/i18n';
import { h } from '../dom';

// Local exercises never call the bridge, publish content or place orders.
export function pilots(append:(text:string)=>void) {
  const panel=h('details',{},h('summary',{text:tr('Exercícios locais')}));
  const faq=h('textarea',{attrs:{rows:3}});
  const unsupported=tr('Pedido 017 · O rastreio está pendente. Reembolso garantido em 24 horas.');
  const correction=tr('Pedido 017 · O rastreio está pendente. Consulte o suporte com o número do pedido.');
  faq.value=unsupported;
  const result=h('p',{role:'status'});
  const check=()=>{
    result.textContent=faq.value.trim()===correction ? '✓ '+tr('Testes de aceitação') : '× '+tr('A política permite apenas rastreio e suporte.');
  };
  const button=(text:string,click:()=>void)=>h('button',{type:'button',text,on:{click}});
  panel.append(h('strong',{text:'FAQ · 017'}),h('p',{text:tr('A política permite apenas rastreio e suporte.')}),faq,
    button(tr('Revisar FAQ'),check),button(tr('Preparar correção'),()=>{faq.value=correction;result.textContent='';}),result,
    button(tr('Adicionar à memória'),()=>{check();append([unsupported,faq.value,result.textContent].join('\n'));}));
  const tickets=['A-17 · GET /draft → 404','B-08 · POST /draft → 409','C-41 · GET /draft → 404'];
  const grouped=new Map<string,string[]>();
  for(const ticket of tickets){
    const [id,issue]=ticket.split(' · ');
    grouped.set(issue,[...grouped.get(issue) ?? [],id]);
  }
  const test=tr('Salve o rascunho, recarregue e confira o mesmo ID. Revise antes de publicar.');
  const fix=tr('Preserve o ID ao recarregar e mostre conflitos de versão.');
  const summary=[...Array.from(grouped,([issue,ids])=>ids.join(', ')+' · '+issue),fix,test].join('\n');
  panel.append(h('strong',{text:'SaaS'}),h('pre',{text:summary}),button(tr('Adicionar à memória'),()=>append(summary)));
  const series=h('textarea',{attrs:{rows:3}});
  series.value='100,104,97,103\n100,102,96,101';
  const fees=h('input',{type:'number',attrs:{min:0,max:10000,value:10}});
  const risk=h('pre');
  const compare=()=>{
    const rows=series.value.trim().split('\n').map(line=>line.split(',').map(Number));
    if(!fees.value || !fees.validity.valid || rows.length!==2 || rows[0].length!==rows[1].length ||
      rows.some(r=>r.length<2 || r.length>1000 || r.some(n=>!Number.isFinite(n)||n<=0)) || rows[0][0]!==rows[1][0]) {
      risk.textContent=tr('Confira os campos');return;
    }
    risk.textContent=rows.map((r,i)=>{
      let peak=r[0],draw=0;
      for(const price of r){peak=Math.max(peak,price);draw=Math.max(draw,1-price/peak);}
      const net=r.at(-1)!/r[0]-1-fees.valueAsNumber/10000;
      return (i?'B':'A')+' · '+(net*100).toFixed(2)+'% · '+tr('Queda máxima')+' '+(draw*100).toFixed(2)+'%';
    }).join('\n');
  };
  series.oninput=fees.oninput=()=>{risk.textContent='';};
  panel.append(h('strong',{text:tr('Simulação sem ordens')}),h('label',{},tr('Duas séries de preços no mesmo período'),series),
    h('label',{},tr('Taxa total em pontos-base'),fees),button(tr('Comparar risco'),compare),risk,
    button(tr('Adicionar à memória'),()=>{compare();append([series.value,fees.value+' bp',risk.textContent].join('\n'));}));
  return panel;
}
