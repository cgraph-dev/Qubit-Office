import { tr } from '../../../../shared/i18n';
import { lines, type Journey } from './journeys';

export function departures(x:number, y:number) {
  const options: Journey[] = [];
  lines.forEach(({stops},line) => {
    const from = stops.findIndex(([u,v]) => u*2===x && v*2===y);
    if(from<0) return;
    for(let i=1;i<stops.length;i++){
      const to=(from+i)%stops.length;
      options.push({from,to,line,service:'bus',destination:stops[to][2]});
    }
  });
  return options;
}

export function stationPanel(parent:HTMLDialogElement,x:number,y:number,names:Map<string,string>,
  select:(trip?:Journey)=>boolean){
  const options=departures(x,y);
  const first=options[0];
  if(!first)return;
  const dialog=document.createElement('dialog');
  dialog.className='city-departures';
  const heading=document.createElement('strong');
  const site=lines[first.line].stops[first.from][2];
  heading.textContent=tr('Ônibus')+' · '+(names.get(site)??site);
  dialog.setAttribute('aria-label',heading.textContent);
  const style=document.createElement('style');
  style.textContent=`
    dialog.city-departures{box-sizing:border-box;width:min(360px,calc(100vw - 24px));max-height:calc(100dvh - 32px);overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere;background:#201833;color:#fff4da;border:2px solid #f779a8;box-shadow:0 5px #100a1f,0 0 24px #d940862e;padding:14px;border-radius:6px}
    .city-departures::backdrop{background:#100a225e}
    .city-departures strong{display:block;color:#ffdd85;padding:10px;background:linear-gradient(110deg,#962653,#43214f);border-bottom:2px solid #ffbd58}
    .city-departures button{display:block;width:100%;margin-top:7px;min-height:44px;text-align:left;background:#48325b;color:white;border:1px solid #856398;box-shadow:0 2px #10091f;padding:8px 12px;border-radius:4px;font-weight:bold}
    .city-departures button:is(:hover,:focus-visible){color:#221127;background:#ffc75a;outline:2px solid #ff789e}
    .city-departures button:focus-visible,.city-departures summary:focus-visible{outline:2px solid #ffde85;outline-offset:2px}
    .city-departures summary{cursor:pointer;padding:14px 0 5px;color:#ffde85}`;
  const message=document.createElement('div');
  message.setAttribute('role','status');
  function button(label:string,action:()=>boolean){
    const b=document.createElement('button');
    b.type='button';
    b.textContent=label;
    b.onclick=()=>{if(action())dialog.close();else message.textContent=tr('Indisponível agora');};
    return b;
  }
  const list=document.createElement('details');
  const summary=document.createElement('summary');
  summary.textContent=tr('Viajar de ônibus');
  list.append(summary);
  for(const trip of options) list.append(button('B'+(trip.line+1)+'  →  '+(names.get(trip.destination)??trip.destination),()=>select(trip)));
  dialog.append(style,heading,button(tr('Sentar-se'),()=>select()),list,message,button('← '+tr('Voltar à cidade'),()=>true));
  dialog.onclose=()=>dialog.remove();
  dialog.onkeydown=e=>e.stopPropagation();
  parent.append(dialog);
  dialog.showModal();
}
