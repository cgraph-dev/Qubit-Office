import {workHistory,workOptions,terms,type Operations} from './mansion-work';
import {h} from '../dom';
import type {Rooms} from './desks';

type Turn={author:string;text:string;run?:string;seat?:number;cost?:number;session?:string};
type State=Operations&{
  pilot?:string;revision:number;project:string;thread:Turn[];phase:string;status:string;stopped:boolean;lease?:string;
  expires:number;grant:string;
  error?:string;unsettled:number;artifact?:string;hash?:string;passed?:boolean;notes:Record<string,string[]>;
  work:{id:number;status:string;assignee_id:number;run_id:string}[];
  events:{seq:number;kind:string;project:string;detail:string}[];
};
const line=(text:string)=>h('div',{text});
const button=(text:string,click:()=>void)=>h('button',{type:'button',text,on:{click}});
function download(name:string,data:string){
  const href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));
  const link=h('a',{attrs:{href,download:name}});
  link.click();
  setTimeout(()=>URL.revokeObjectURL(href),30000);
}

export function mansion(parent:HTMLElement,workspace:string,rooms:Rooms,place:string,meeting=false,demo=false){
  const key='office.city.proof.'+workspace;
  const proof=localStorage.getItem(key)??crypto.randomUUID();
  localStorage.setItem(key,proof);
  const title=h('strong',{text:'Mansion · local profile'});
  const notice=h('small',{role:'status',text:'Connecting to Qubit…'});
  const main=h('div',{class:'mansion-flow'});
  const input=h('textarea',{attrs:{rows:4,maxlength:4000,placeholder:'Ask a question or describe a letter'}});
  const mode=h('select',{attrs:{'aria-label':'Conversation mode'}});
  for(const [id,name] of [['chat','Chat · no task'],['plan','Prepare a letter'],['council','Council · up to four local turns']])
    mode.add(new Option(name,id));
  mode.value=meeting?'council':'chat';
  const actions=h('div',{class:'crew-tabs'});
  const tabs=h('div',{class:'crew-tabs'});
  const options=workOptions();
  const panel=h('div',{class:'mansion-flow'},title,notice,main,mode,options.el,input,actions,tabs);
  parent.append(panel);
  const draft='office.city.mansion.draft.'+workspace;
  input.value=sessionStorage.getItem(draft)??'';
  let invalidate:(()=>void)|undefined;
  input.oninput=()=>{sessionStorage.setItem(draft,input.value);invalidate?.();};
  const modeKey=draft+'.mode';
  if(!meeting&&['chat','plan','council'].includes(sessionStorage.getItem(modeKey)??''))
    mode.value=sessionStorage.getItem(modeKey)!;
  mode.onchange=()=>{sessionStorage.setItem(modeKey,mode.value);options.show(mode.value);};
  const scope=line('Dedicated Qubit seats · no production dispatch');
  panel.insertBefore(scope,notice);
  let current:State|undefined;
  let busy=false;
  let timer=0;
  async function send(kind:string,fields:Record<string,unknown>={},clear=false){
    if(busy||!panel.isConnected)return;
    const value=input.value;
    if(clear&&!value.trim())return input.focus();
    busy=true;
    clearTimeout(timer);
    try{
      const response=await fetch('/api/city-team',{method:'POST',headers:{'Content-Type':'application/json',
        'X-City-Workspace':workspace,'X-City-Proof':proof},
        body:JSON.stringify({demo,action:{kind:'mansion'},command:{kind,revision:current?.revision,key:crypto.randomUUID(),
          ...(clear?{text:value}:{}),...(['plan','council'].includes(kind)?options.payload(kind):{}),...fields}})});
      const result=await response.json();
      if(!panel.isConnected)return;
      if(!response.ok){
        notice.textContent=result.errorCode??'Local Qubit unavailable';
        if(result.errorCode==='stale')current=undefined;
        return;
      }
      if(clear&&input.value===value){input.value='';sessionStorage.removeItem(draft);}
      if(kind!=='read'||result.revision!==current?.revision)render(result);
      current=result;
    }catch{notice.textContent='Disconnected · reopen to inspect the last saved turn';}
    finally{
      busy=false;
      if(panel.isConnected&&(!current||current.schedule||['running','queued','paused'].includes(current.status)))
        timer=window.setTimeout(()=>void send('read'),current?.schedule&&current.status==='accepted'?30000:3000);
    }
  }
  function render(s:State){
    const working=['queued','running','paused'].includes(s.status);
    notice.textContent=['Local Strata · $0',s.stopped?'Stopped':s.status,s.phase,s.error,
      s.unsettled?'Unsettled receipts: '+s.unsettled:''].filter(Boolean).join(' · ');
    const log=h('div',{class:'mansion-log'});
    for(const t of s.thread){
      const card=h('article',{},h('strong',{text:t.author}),line(t.text));
      if(t.run)card.append(h('small',{text:'Seat '+t.seat+' · '+t.run+' · '+(t.cost===0?'$0':'unknown cost')}));
      log.append(card);
    }
    main.replaceChildren(log);
    if(s.project)main.append(h('small',{text:'Project '+s.project.slice(0,8)}));
    log.scrollTop=log.scrollHeight;
    actions.replaceChildren();
    tabs.replaceChildren(button('Refresh',()=>void send('read')));
    options.show('');
    options.el.oninput=null;invalidate=undefined;
    input.hidden=mode.hidden=true;
    if(!s.stopped){
      tabs.append(button('Pause workspace',()=>void send('stop')));
      if(s.schedule)tabs.append(button('End schedule',()=>void send('unschedule')));
    }
    if(s.unsettled&&!working){
      main.append(line('Execution blocked. Check the receipt in this profile. A missing cost cannot be recorded as zero.'));
    }
    if(s.pilot&&!s.stopped&&!['idle','accepted','cancelled','failed','interrupted'].includes(s.status)){
      main.append(line('Open '+(s.pilot==='paper'?'Paper':s.pilot==='saas'?'SaaS':'Store')+' to review this work.'),workHistory(s));
      return;
    }
    if(s.stopped)actions.append(button('Reset stop',()=>void send('reset')));
    else if(working){
      actions.append(button(s.status==='paused'?'Resume':'Pause after turn',()=>void send(s.status==='paused'?'resume':'pause')),
        button('Cancel',()=>void send('cancel')));
      if(['proposal','counterpoint','discussion'].includes(s.phase)){
        input.hidden=false;actions.append(button('Join discussion',()=>void send('comment',{},true)));
      }
      if(s.lease)tabs.append(button('Check interrupted turn',()=>void send('recover')));
    }else if(s.status==='interrupted'){
      actions.append(button('Cancel interrupted work',()=>void send('cancel')));
    }else if(s.status==='approval'){
      options.show('plan',s.plan);
      main.append(line(s.plan.goal),terms(s.plan),line(s.plan.steps.join(' → ')),line(s.plan.checks.join(' · ')),
        line('Editor #'+s.plan.worker+' → reviewer #'+s.plan.reviewer+' · two local turns · todo only · $0'),
        line('Approval expires '+new Date(s.expires*1000).toLocaleTimeString()));
      input.hidden=false;
      main.append(line('Two connection retries before dispatch. Stops on unresolved cost, rejected review or owner stop.'));
      const approve=button('Approve this plan',()=>void send('approve',{grant:s.grant}));
      invalidate=()=>{approve.disabled=true;notice.textContent='Replace the plan to review changes';};
      options.el.oninput=()=>{invalidate?.();if(!input.value)input.value=s.plan.goal;};
      actions.append(approve,
        button('Edit goal',()=>{input.value=s.plan.goal;input.focus();}),
        button('Replace plan',()=>void send('plan',{},true)),button('Cancel',()=>void send('cancel')));
    }else if(s.status==='review'){
      input.hidden=false;
      if(s.passed)actions.append(button('Accept letter',()=>void send('accept',{hash:s.hash})));
      else main.append(line('Review failed. Specify the correction.'));
      actions.append(button('Request revision',()=>void send('revise',{hash:s.hash},true)),
        button('Cancel',()=>void send('cancel')));
    }else{
      mode.hidden=input.hidden=!!s.unsettled;
      if(s.schedule){mode.value='chat';mode.hidden=true;}
      if(!s.unsettled)options.show(mode.value);
      if(!s.unsettled)actions.append(button('Send request',()=>void send(mode.value,{},true)));
    }
    if(s.artifact&&!s.pilot)main.append(h('details',{},h('summary',{text:'Read letter'}),line(s.artifact)),
      button('Download '+(s.status==='accepted'?'letter':'draft'),()=>download('letter.md',s.artifact!)));
    const evidence=h('details',{},h('summary',{text:'Work and receipts · revision '+s.revision}),
      ...s.work.map(w=>line('#'+w.id+' · '+w.status+' · '+(w.run_id||'—'))),
      ...s.events.map(e=>line(e.seq+' · '+e.kind+' · '+e.project.slice(0,8))),
      button('Export record',()=>download('mansion.json',JSON.stringify(s,null,2))));
    main.append(workHistory(s),evidence);
    const notes=h('details',{},h('summary',{text:'Room notebooks · '+workspace.slice(0,8)}));
    const select=h('select',{attrs:{'aria-label':'Source room'}});
    const preview=h('div');
    for(const [id,r] of rooms)if(!id.startsWith('live:')&&(!place||r.place===place))
      select.add(new Option(r.title||id,id));
    function compare(){
      const room=select.value;
      const before=s.notes[room]??null;
      const values=rooms.get(room)?.notes.slice();
      preview.replaceChildren();
      if(!values)return;
      preview.append(line('Destination · Mansion / '+room));
      for(const [i,name] of ['Ideas','Plan','Reports'].entries())
        preview.append(line(name+' · '+(before?.[i]||'—')+' → '+(values[i]||'—')));
      preview.append(button(before?'Replace saved copy':'Save copy',()=>void send('note',{room,before,notes:values})));
    }
    select.onchange=compare;
    notes.append(select,button('Preview changes',compare),preview);
    for(const [room,values] of Object.entries(s.notes))
      notes.append(h('details',{},h('summary',{text:room}),...values.map(line)));
    const restore=h('input',{attrs:{type:'file',accept:'.json','aria-label':'Restore room notes'}});
    restore.onchange=async()=>{
      try{
        const file=restore.files?.[0];
        if(!file||file.size>8000000)throw Error();
        const saved=JSON.parse(await file.text()).notes;
        const choose=h('select',{attrs:{'aria-label':'Backup room'}});
        for(const [id,n] of Object.entries(saved)){
          if(!Array.isArray(n)||n.length!==3||!n.every(v=>typeof v==='string'&&v.length<=12000))throw Error();
          choose.add(new Option(id,id));
        }
        const changes=h('div');
        const show=()=>{
          const room=choose.value;
          const before=s.notes[room]??null;
          changes.replaceChildren(line('Destination · '+workspace.slice(0,8)+' / '+room));
          for(const [i,name] of ['Ideas','Plan','Reports'].entries())
            changes.append(line(name+' · '+(before?.[i]||'—')+' → '+(saved[room][i]||'—')));
          changes.append(button('Restore this notebook',()=>void send('restore',{room,before,notes:saved[room]})));
        };
        choose.onchange=show;
        preview.replaceChildren(choose,changes);show();
      }catch{preview.replaceChildren(line('Invalid notebook backup'));}
    };
    notes.append(line('Restore from an exported record'),restore);
    main.append(notes);
  }
  void send('read');
}
