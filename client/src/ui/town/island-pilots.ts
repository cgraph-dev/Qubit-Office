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
  const audit:string[]=[];
  faq.oninput=()=>{result.textContent='';};

  const check=()=>{
    const allowed=new Set(correction.split(/[.!?]\s+/).map(s=>s.trim().toLowerCase().replace(/[.!?]$/,'')));
    const claims=faq.value.trim().split(/[.!?]\s+/).map(s=>s.trim().toLowerCase().replace(/[.!?]$/,''));
    const approved=claims.length===allowed.size && new Set(claims).size===allowed.size && claims.every(c=>allowed.has(c));
    result.textContent=approved ? '✓ '+tr('Testes de aceitação') : '× '+tr('A política permite apenas rastreio e suporte.');
    const item=faq.value+' · '+result.textContent;
    if(audit.at(-1)!==item) audit.push(item);
  };
  const button=(text:string,click:()=>void)=>h('button',{type:'button',text,on:{click}});
  panel.append(h('strong',{text:'FAQ · 017'}),h('p',{text:tr('A política permite apenas rastreio e suporte.')}),faq,
    button(tr('Revisar FAQ'),check),button(tr('Preparar correção'),()=>{faq.value=correction;result.textContent='';}),result,
    button(tr('Adicionar à memória'),()=>{check();append(audit.join('\n'));}));
  const tickets=['A-17 · GET /draft → 404','B-08 · POST /draft → 409','C-41 · GET /draft → 404'];
  const grouped=new Map<string,string[]>();
  for(const ticket of tickets){
    const [id,issue]=ticket.split(' · ');
    grouped.set(issue,[...grouped.get(issue) ?? [],id]);
  }
  const test=tr('Salve o rascunho, recarregue e confira o mesmo ID. Revise antes de publicar.');
  const fix=tr('Preserve o ID ao recarregar e mostre conflitos de versão.');
  const summary=[...Array.from(grouped,([issue,ids])=>ids.join(', ')+' · '+issue),fix,test].join('\n');
  const reproduction=`import assert from 'node:assert/strict';
import test from 'node:test';
test('A-17 / C-41 / B-08', () => {
  const saved = new Map();
  function save(draft) {
    if ((saved.get(draft.id)?.version ?? 0) !== draft.version) return 409;
    saved.set(draft.id, {...draft, version: draft.version+1});
    return 200;
  }
  const draft = { id:'A-17', version:0, text:'synthetic' };
  assert.equal(save(draft),200);
  const reopened = new Map(JSON.parse(JSON.stringify([...saved])));
  assert.deepEqual(reopened.get(draft.id), {...draft, version:1});
  assert.equal(save(draft),409);
});`;
  const reviewed=h('input',{type:'checkbox'});
  const attach=button(tr('Adicionar à memória'),()=>append(summary+'\n'+reproduction));
  attach.disabled=true;
  reviewed.onchange=()=>{attach.disabled=!reviewed.checked;};
  panel.append(h('strong',{text:'SaaS'}),h('pre',{text:summary}),
    button(tr('Baixar teste'),()=>{
      const href=URL.createObjectURL(new Blob([reproduction],{type:'text/javascript'}));
      h('a',{attrs:{href,download:'island-drafts.test.mjs'}}).click();
      setTimeout(()=>URL.revokeObjectURL(href),3000);
    }),h('label',{},reviewed,tr('Revisei a correção e o teste.')),attach);
  const series=h('textarea',{attrs:{rows:3}});
  series.value='100,104,97,103\n100,102,96,101';
  const fees=h('input',{type:'number',attrs:{min:0,max:10000,value:10}});
  const assumptions=h('input',{attrs:{maxlength:512,value:tr('Mesmo período e capital inicial.')}});
  const file=h('input',{type:'file',attrs:{accept:'.json'}});
  const risk=h('pre');
  file.onchange=async()=>{
    const source=file.files?.[0];
    if(!source) return;
    try {
      if(source.size>65536) throw Error();
      const data=JSON.parse(await source.text());
      if(!data || Object.keys(data).sort().join(',')!=='assumptions,baseline,feeBps,strategy' ||
        typeof data.assumptions!=='string' || !data.assumptions.trim() || data.assumptions.length>512 ||
        !Number.isInteger(data.feeBps) || data.feeBps<0 || data.feeBps>10000 ||
        ![data.strategy,data.baseline].every(r=>Array.isArray(r) && r.length>1 && r.length<=1000 &&
          r.every(n=>Number.isFinite(n) && n>0)) || data.strategy.length!==data.baseline.length ||
          data.strategy[0]!==data.baseline[0]) throw Error();
      assumptions.value=data.assumptions;
      series.value=data.strategy.join(',')+'\n'+data.baseline.join(',');
      fees.value=String(data.feeBps);
      compare();
    } catch { risk.textContent=tr('Confira os campos'); }
    file.value='';
  };
  const compare=()=>{
    const rows=series.value.trim().split('\n').map(line=>line.split(',').map(Number));
    if(!assumptions.value.trim() || !fees.value || !fees.validity.valid || rows.length!==2 || rows[0].length!==rows[1].length ||
      rows.some(r=>r.length<2 || r.length>1000 || r.some(n=>!Number.isFinite(n)||n<=0)) || rows[0][0]!==rows[1][0]) {
      risk.textContent=tr('Confira os campos');return;
    }
    risk.textContent=assumptions.value+' · '+fees.value+' bp\n'+rows.map((r,i)=>{
      let peak=r[0],draw=0;
      for(const price of r){peak=Math.max(peak,price);draw=Math.max(draw,1-price/peak);}
      const net=r.at(-1)!/r[0]-1-fees.valueAsNumber/10000;
      return (i?'B':'A')+' · '+(net*100).toFixed(2)+'% · '+tr('Queda máxima')+' '+(draw*100).toFixed(2)+'%';
    }).join('\n');
  };
  assumptions.oninput=series.oninput=fees.oninput=()=>{risk.textContent='';};
  panel.append(h('strong',{text:tr('Simulação sem ordens')}),
    h('label',{},tr('Importar simulação em JSON'),file),h('label',{},tr('Premissas'),assumptions),h('label',{},tr('Duas séries de preços no mesmo período'),series),
    h('label',{},tr('Taxa total em pontos-base'),fees),button(tr('Comparar risco'),compare),risk,
    button(tr('Adicionar à memória'),()=>{compare();append([series.value,fees.value+' bp',risk.textContent].join('\n'));}));
  return panel;
}
