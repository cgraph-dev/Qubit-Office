import {h} from '../dom';

type Send=<T>(kind:string,fields?:Record<string,unknown>)=>Promise<T>;
type Profile={id:string;name:string;owner:string;access:string;departments:string[];revision:number};
type Log={at:number;status:string;operation:string;record:string;receipt?:string};
type Info={directory:string;profile:Profile;available:string[];logs:Log[]};
type Accepted={revision:number;hash?:string;pilot?:string;plan:{evidence:{rows:Record<string,unknown>[]}}};
const line=(text:string)=>h('div',{text});
const input=(name:string,value='')=>h('input',{attrs:{value,placeholder:name,'aria-label':name}});
const button=(text:string,click:()=>void)=>h('button',{text,type:'button',on:{click}});
function choose(name:string,options:string[]){
  const el=h('select',{attrs:{'aria-label':name}});
  for(const key of options)el.add(new Option(key,key));
  return el;
}
export async function workspacePanel(panel:HTMLElement,send:Send,demo:boolean){
  const info=await send<Info>('connections');
  const p=info.profile;
  const name=input('Workspace name',p.name),owner=input('Owner name',p.owner);
  const policy=choose('Access',['private','invited']);policy.value=p.access;
  const teams=['operations','saas','store','research'].map(k=>({k,box:h('input',{type:'checkbox',attrs:{checked:p.departments.includes(k)}})}));
  const status=h('small',{role:'status'});
  const save=button('Save workspace',async()=>{
    save.disabled=true;
    try{
      const data=await send<Profile>('workspace',{name:name.value,owner:owner.value,access:policy.value,
        departments:teams.filter(t=>t.box.checked).map(t=>t.k),profileRevision:p.revision});
      p.revision=data.revision;
      status.textContent='Saved · revision '+data.revision;
    }catch{status.textContent='Check your settings and reload if another tab changed them.';}
    finally{save.disabled=false;}
  });
  const actions=h('article',{},h('strong',{text:'Connections'}));
  for(const kind of ['reply','deploy','publish','purchase','refund']){
    actions.append(line(kind+' · '+(demo?'Simulated':info.available.includes(kind)?'Installed':'No destination')));
  }
  if(!demo)actions.append(h('details',{},h('summary',{text:'Connect an action'}),
    line('Install a private HTTPS connector file on the host. Use the operation name, for example reply.json, with url and bearer fields. Keep secrets out of chat.'),
    line(info.directory)));
  panel.replaceChildren(h('strong',{text:demo?'Demo workspace':'Workspace settings'}),
    line('Server ID · '+p.id),line('Name'),name,line('Owner'),owner,line('Shared team access'),policy,
    line('Private blocks guest access. Invited devices share team spaces. Direct messages stay separate.'),
    h('strong',{text:'Departments'}),...teams.map(({k,box})=>h('label',{class:'city-enable'},box,line(k))),save,status,actions,
    h('strong',{text:'Action receipts'}),...info.logs.map(l=>line(new Date(l.at).toLocaleString()+' · '+l.operation+' · '+l.record+' · '+l.status+' '+(l.receipt??''))),
    ...(info.logs.length?[]:[line('No actions recorded')]));
}

export function startPanel(s:Accepted,send:Send,demo:boolean){
  const wrap=h('article',{class:'mansion-flow'});
  const select=choose('Operation',s.pilot==='store'?['publish','purchase','refund']:['reply','deploy']);
  const rows=s.plan.evidence.rows;
  const record=choose('Reviewed record',rows.map(r=>String(r.sku??r.ids)));
  const target=input('Destination or order ID');
  const body=h('textarea',{attrs:{rows:4,maxlength:4000,'aria-label':'Exact action details'}});
  const amount=input('Amount in minor units'),currency=input('Currency code');
  const money=h('div',{},line('Amount in minor units and currency'),amount,currency);
  const review=h('div',{class:'mansion-flow',role:'status'});
  function reset(){
    money.hidden=!['purchase','refund'].includes(select.value);
    body.value=['publish','reply'].includes(select.value)?String(rows[record.selectedIndex]?.draft??''):'';
    target.value=amount.value=currency.value='';
    review.replaceChildren();
  }
  select.onchange=record.onchange=reset;reset();
  for(const el of [target,body,amount,currency])el.oninput=()=>review.replaceChildren();
  const prepare=button('Review action',async()=>{
    const fields={revision:s.revision,hash:s.hash,operation:select.value,record:record.value,
      target:target.value,content:body.value,cents:Number(amount.value),currency:currency.value.toUpperCase()};
    try{
      const r=await send<{packet:Record<string,unknown>;destination:string;ready:boolean;token:string}>('prepareAction',fields);
      if(fields.content!==body.value||fields.target!==target.value||fields.operation!==select.value||fields.record!==record.value||
        fields.cents!==Number(amount.value)||fields.currency!==currency.value.toUpperCase())return;
      review.replaceChildren(line("Connection · "+r.destination),...Object.entries(r.packet).map(([k,v])=>line(k+' · '+v)));
      if(!r.ready){review.append(line('Set up the owner and destination in Workspace before starting.'));return;}
      const start=button((demo?'Simulate ':'Start live ')+select.value,async()=>{
        start.disabled=true;
        try{
          const log=await send<Log>('startAction',{...fields,token:r.token});
          review.replaceChildren(line(log.status+' · '+log.receipt));
        }catch{review.replaceChildren(line('No confirmation. Check Workspace receipts before any further action.'));}
      });
      review.append(line(demo?'No external effect.':'Starting authorizes exactly the action shown above.'),start);
    }catch{review.replaceChildren(line('Check the record, destination, amount and details.'));}
  });
  wrap.append(h('strong',{text:demo?'Demo action':'Owner approval'}),select,record,target,money,line('Exact action details'),body,prepare,review);
  return wrap;
}
