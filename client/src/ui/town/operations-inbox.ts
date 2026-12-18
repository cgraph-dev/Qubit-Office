import {comparePaper} from '../../../../shared/city-paper';
import {workspacePanel,startPanel} from './city-start';
import {h} from '../dom';
import type {Team} from '../../../../shared/city-team';

type Evidence={kind:string;imported?:boolean;sources:string[];rows:Record<string,string|number|null>[];metrics:Record<string,number>;
  tests:string[];unresolved:string[];boundary:string;fingerprint:string};
type Report={asOf:number;start:number;sources:string[];decisions:string[];accepted:number;heartbeat?:number;
  scheduled:boolean;unknown:number;settled:number;failures:{state:string;project:string;event:number}[];
  jobs:{task:number;goal:string;status:string;released?:number;evidence?:Evidence;run_id?:string;review_run?:string;review_note?:string}[];
  runs:{run_id:string;provider:string;model:string;status:string;settled_cents:number|null}[]};
type State={revision:number;pilot?:string;status:string;stopped:boolean;unsettled:number;schedule?:unknown;
  plan:{goal:string;evidence:Evidence;worker:number;reviewer:number;hours:number};grant:string;expires:number;
  phase:string;error?:string;passed?:boolean;reviewNote?:string;artifact?:string;hash?:string;tasks:number[]};

const line=(text:string)=>h('div',{text});
const heading=(text:string)=>h('strong',{text});
const button=(text:string,click:()=>void)=>h('button',{type:'button',text,on:{click}});
const section=(text:string,...children:HTMLElement[])=>h('details',{},h('summary',{text}),...children);
const when=(ts:number)=>new Date(ts*1000).toLocaleString();
const metrics=(e:Evidence)=>line(Object.entries(e.metrics).map(([k,v])=>v+' '+k).join(' · '));
const cents=(v:number)=>'$'+(v/100).toFixed(2);
function evidence(e:Evidence){
  const study=e.kind==='paper'?comparePaper(e.rows,e.metrics['paper P&L cents']):undefined;
  const compare=e.kind!=='paper'?[]:study?[section('Compare simulated exits',
    line('EUR 100 bought on '+study.entry+'. Both cases use one tick of slippage and a 1¢ fee per fill.'),
    line('40-tick stop · exit '+study.exit+' · '+study.stopped+'¢'),
    line('Hold to end · exit '+study.end+' · '+study.held+'¢'),
    line('Stop minus hold · '+study.difference+'¢. Cash baseline · 0¢.'),
    line('Historical reference marks only. The stop executes on the next available mark.'))]:
    [line('Scenario comparison unavailable. Check replay inputs and reported costs.')];
  const cards=e.rows.map(r=>{
    if(e.kind==='paper')return h('article',{},heading(r.day+' · '+r.decision),
      line('Mark '+r.mark+' · fill '+r.fill+' · fee '+r.fee+'¢ · stop '+r.stop),line(String(r.draft)));
    const support=e.kind==='saas';
    const title=support?r.priority+' · '+r.ids:r.sku+' · '+r.item;
    const desc=support?[line(r.endpoint+' · '+r.issue),line(String(r.status))]:
      [line('Stock '+r.stock+' · reserved '+r.reserved+' · available '+r.available),
       line('Supplier · '+(r.supplier??'Unavailable')),line('Listed · '+r.listing)];
    return h('article',{},heading(title),...desc,heading(support?'Response draft':'Listing draft'),line(String(r.draft)));
  });
  return h('div',{class:'mansion-flow'},heading(e.imported?'Workspace import':e.kind==='paper'?'Paper simulation':'Demo fixture'),metrics(e),line(e.boundary),...compare,...cards,
    heading('Local checks'),...e.tests.map(line),heading('Unresolved'),...e.unresolved.map(line),
    section('Sources',...e.sources.map(line),line(e.fingerprint)));
}

export function operationsInbox(body:HTMLElement,workspace:string,tab:string,demo:boolean){
  const key='office.city.proof.'+workspace;
  const proof=localStorage.getItem(key)??crypto.randomUUID();
  localStorage.setItem(key,proof);
  const headers={'Content-Type':'application/json','X-City-Workspace':workspace,'X-City-Mode':demo?'demo':'live','X-City-Proof':proof};
  const status=h('small',{role:'status',text:'Loading…'});
  const contents=h('div',{class:'mansion-flow'});
  const panel=h('div',{class:'mansion-flow'},status,contents);
  body.append(panel);
  async function command<T>(kind:string,fields={}):Promise<T>{
    const response=await fetch('/api/city-team',{method:'POST',headers,body:JSON.stringify({
      demo,action:{kind:'mansion'},command:{kind,key:crypto.randomUUID(),...fields}})});
    if(!response.ok)throw Error('Unavailable');
    return response.json();
  }
  if(tab==='workspace'){
    void workspacePanel(panel,command,demo).catch(()=>status.textContent='Workspace unavailable');
    return;
  }
  if(tab==='reports'){
    const days=h('select',{attrs:{'aria-label':'Reporting window'}});
    for(const n of [1,7,30])days.add(new Option(n===1?'Last 24 hours':'Last '+n+' days',String(n)));
    days.value='7';
    let revision=0;
    async function refresh(){
      const ticket=++revision;
      status.textContent='Refreshing…';
      contents.replaceChildren();
      try{
        const [r,t]=await Promise.all([command<Report>('reports',{days:Number(days.value)}),
          fetch('/api/city-team',{headers,cache:'no-store'}).then(async response=>response.ok?await response.json() as Team:null).catch(()=>null)]);
        if(!panel.isConnected||ticket!==revision)return;
        status.textContent='Snapshot · '+when(r.asOf);
        setTimeout(()=>{if(panel.isConnected&&revision===ticket)status.textContent='Stale snapshot · '+when(r.asOf)+' · refresh to update';},300000);
        contents.append(line(when(r.start)+' – '+when(r.asOf)),heading('Office · local workspace'),
          line(r.jobs.length+' tasks opened · '+r.accepted+' released · '+r.failures.length+' failed or interrupted turns'),
          line(!r.runs.length?'No provider receipts in this window':cents(r.settled)+' settled · '+r.unknown+' charges unknown'),
          heading('Pending decisions · now'),...(r.decisions.length?r.decisions.map(line):[line('None pending')]));
        if(r.scheduled)contents.append(line(!r.heartbeat?'Heartbeat unavailable':(r.asOf-r.heartbeat>90?'Stale heartbeat · ':'Heartbeat · ')+when(r.heartbeat)));
        for(const j of r.jobs){
          const card=section('#'+j.task+' · '+(j.released?'Released':j.status)+' · '+j.goal.slice(0,64),
            line(j.goal),line('Worker · '+(j.run_id||'Unavailable')),line('Review · '+(j.review_run||'Pending')),
            line(j.review_note||'No verdict yet'));
          if(j.evidence)card.append(evidence(j.evidence));
          contents.append(card);
        }
        if(r.failures.length)contents.append(section('Failures',...r.failures.map(f=>line('#'+f.event+' · '+f.state+' · '+f.project.slice(0,8)))));
        contents.append(section('Provider receipts',...r.runs.map(v=>line([v.provider||'Unknown provider',v.model,v.run_id,
          v.status==='settled'&&v.settled_cents!=null?cents(v.settled_cents):'Unknown charge'].join(' · ')))));
        if(t){
          const jobs=t.jobs.filter(j=>j.at>=r.start*1000&&j.at<=r.asOf*1000);
          contents.append(heading('City team · separate jobs'),line(jobs.length+' opened · '+jobs.filter(j=>j.state==='failed').length+
            ' failed · '+jobs.filter(j=>j.state==='ready').length+' awaiting review'),
            ...jobs.map(j=>section(j.state+' · '+j.brief.slice(0,64),line(j.review||'No review yet'),
              ...j.outputs.map(o=>line(o.model+' · '+o.receipt+' · '+(o.usage?'$'+o.usage.cost:'Charge unavailable'))))));
        }else contents.append(line('City team data unavailable'));
        contents.append(section('Sources',...r.sources.map(line),line('Visible City team jobs')));
      }catch{if(ticket===revision)status.textContent='Report unavailable · refresh to retry';}
    }
    days.onchange=()=>void refresh();
    panel.prepend(heading(demo?'Demo report inbox':'Report inbox'),days,button('Refresh reports',()=>void refresh()));
    void refresh();return;
  }

  const title=tab==='paper'?'Paper research':tab==='saas'?'SaaS support':'Store catalog';
  const goal=!demo?(tab==='store'?'Review imported inventory and supplier availability.':'Triage imported support tickets and draft replies.'):tab==='paper'?'Audit the recorded EUR/USD replay, simulated exposure and stop conditions.':tab==='saas'?'Triage synthetic tickets, verify the local fix and prepare support drafts.':
    'Compare test inventory with supplier availability and review listing and order drafts.';
  const note=h('textarea',{attrs:{rows:2,maxlength:1000,placeholder:'Optional review instructions'}});
  const records=h('textarea',{attrs:{rows:6,maxlength:6000,'aria-label':'Workspace records',placeholder:'Paste a JSON array from your export'}});
  const file=h('input',{attrs:{type:'file',accept:'.json','aria-label':'Import records'}});
  file.onchange=async()=>{
    const f=file.files?.[0];
    if(f&&f.size<=24000)records.value=await f.text();
    else status.textContent='Choose a JSON file up to 24 KB.';
  };
  panel.prepend(heading(title+(demo?(tab==='paper'?' · demo replay':' · demo data'):' · workspace records')));
  let busy=false;
  async function refresh(kind='read',fields={}){
    if(busy||!panel.isConnected)return;
    busy=true;
    try{
      const s=await command<State>(kind,fields);
      if(!panel.isConnected)return;
      const active=s.pilot===tab;
      const current=active&&s.plan?.evidence;
      const source=current||(demo?await command<Evidence>('fixture',{pilot:tab}):null);
      const action=(name:string,k:string,params={})=>button(name,()=>void refresh(k,{revision:s.revision,...params}));
      status.textContent=active?[s.status,s.phase,s.error].filter(Boolean).join(' · '):'Preview · no external actions';
      contents.replaceChildren();
      if(s.stopped||(s.unsettled&&!['running','paused'].includes(s.status)))contents.append(line(s.stopped?'Workspace paused':'Unsettled receipt · inspect Reports'));
      else if(s.schedule)contents.append(line('A schedule is active. End it before starting a pilot.'));
      else if(active&&s.status==='approval'){
        contents.append(line(s.plan.goal),line('Analyst #'+s.plan.worker+' → reviewer #'+s.plan.reviewer+
          ' · '+s.plan.hours+' h · two local turns · $0'),line('Expires '+when(s.expires)),
          action('Approve local work','approve',{grant:s.grant}),action('Cancel','cancel'));
      }else if(active&&['running','queued','paused'].includes(s.status)){
        contents.append(line('Task #'+s.tasks.at(-1)),action(s.status==='paused'?'Resume':'Pause',s.status==='paused'?'resume':'pause'),action('Cancel','cancel'));
        setTimeout(()=>void refresh(),3000);
      }else if(active&&s.status==='review'){
        contents.append(line(s.reviewNote||'No review note'));
        if(s.passed)contents.append(action('Accept internal draft','accept',{hash:s.hash}));
        else contents.append(line('Revision required before acceptance'));
        contents.append(note,button('Request changes',()=>{
          if(!note.value.trim())return note.focus();
          void refresh('revise',{revision:s.revision,text:note.value.trim(),hash:s.hash});
        }),action('Cancel','cancel'));
      }else if(['idle','accepted','failed','cancelled'].includes(s.status)){
        if(active&&s.status==='accepted'&&tab!=='paper'&&source&&!!source.imported!==demo)
          contents.append(startPanel(s,command,demo));
        if(!demo)contents.append(line('Import 1–10 records as a JSON array. Omit credentials and personal information.'),
          line(tab==='store'?'Fields · sku, item, listing, stock, reserved, supplier (count or null)':'Fields · id, priority, endpoint, issue (all text)'),file,records);
        contents.append(note,button('Prepare review plan',()=>{
          let data;
          if(!demo){
            try{data=JSON.parse(records.value);if(!Array.isArray(data)||!data.length||data.length>10)throw Error();}
            catch{status.textContent='Enter a JSON array of 1–10 records.';return;}
          }
          void refresh('plan',{revision:s.revision,pilot:tab,records:data,
          text:goal+(note.value.trim()?'\n'+note.value.trim():'')});}));
      }else contents.append(line('Current work needs attention in '+(s.pilot==='paper'?'Paper':s.pilot==='store'?'Store':s.pilot==='saas'?'SaaS':'Mansion')+'.'));
      if(active&&s.artifact)contents.append(section('Internal draft · #'+s.tasks.at(-1),line(s.artifact)));
      if(source)contents.append(evidence(source));
    }catch{status.textContent='Check the record fields and workspace mode, then retry.';}
    finally{busy=false;}
  }
  panel.append(button('Refresh',()=>void refresh()));
  void refresh();
}
