import {providerPanel} from './provider-panel';
import {h} from '../dom';
import {createAvatar} from '../avatar';
import type {AgentInfo} from '../../../../shared/types';
import type {Member,Team,TeamAction,CityTool} from '../../../../shared/city-team';
import {cityBadge} from './city-badges';

const button=(text:string,click:()=>void)=>h('button',{type:'button',text,on:{click}});
const line=(text:string,cls='')=>h('div',{text,class:cls});
export function identity(m:Member,actor:AgentInfo|undefined,team:Team,where:string,live:boolean,
  title:(s:string)=>string,open:()=>void,compose:()=>void){
  const jobs=team.jobs.filter(j=>j.members.some(p=>p.id===m.id));
  const latest=jobs[0];
  const status=jobs.some(j=>j.state==='working')?'Working':live?actor?.status:'Available';
  const face=h('div',{class:'crew-face'},actor?createAvatar(actor,'lg'):cityBadge('people'));
  const info=h('div',{class:'crew-bio'},h('small',{text:live?actor?.provider??'Agent':m.office?'Hired specialist':m.id.startsWith('venue-host/')?'NPC · Venue staff':m.id.startsWith('resident/')?'Visitor · Local candidate':'Offline agent'}),
    h('strong',{text:m.name}),line(m.role),line(where,'crew-location'));
  const message=button('Message',compose),terminal=button('Terminal',open);
  terminal.prepend(cityBadge('terminal'));message.prepend(cityBadge('inbox'));
  const activity=h('details',{class:'crew-timeline'},h('summary',{text:'Activity · '+jobs.length+' assignments'}));
  const partners=new Set<string>();
  for(const job of jobs){
    for(const partner of job.members)if(partner.id!==m.id)partners.add(partner.name);
    const out=job.outputs.find(o=>o.member===m.id);
    const turn=job.goal?.dispatch?.find(t=>t.member===m.id);
    activity.append(line([new Date(job.at).toLocaleString(),job.state,out?.model??turn?.model].filter(Boolean).join(' · '),'crew-stamp'),
      line(job.brief.slice(0,240)),line((out?.answer??turn?.answer??'').slice(0,480)));
  }
  activity.append(line('Worked with · '+([...partners].join(', ')||'No shared work yet')));
  const stats=h('div',{class:'crew-stats'},line(status??'Available'),line(jobs.length+' jobs'),line(jobs.filter(j=>j.state==='ready').length+' for review'));
  return h('section',{class:'crew-profile',attrs:{'aria-label':m.name+' profile'}},
    h('div',{class:'crew-profile-head'},face,info),stats,
    h('div',{class:'crew-skills'},...m.skills.map(key=>h('span',{text:title(key)}))),
    ...(latest?[line(latest.brief.slice(0,120),'crew-last')]:[]),
    h('div',{class:'crew-actions'},message,terminal),activity);
}

export function visitorConsole(m:Member,team:()=>Team,drafts:Map<string,string>,send:(action:TeamAction)=>Promise<void>,
  skillName:(id:string)=>string){
  const channel='dm/'+m.id;
  const key='console/'+channel;
  const stream=h('div',{class:'crew-stream',attrs:{role:'log','aria-label':'Worker transcript',tabindex:0}});
  const status=h('small',{role:'status'});
  const input=h('textarea',{attrs:{rows:2,maxlength:6000,placeholder:'Message '+m.name+' or type /help','aria-label':'Terminal prompt'}});
  input.value=drafts.get(key)??'';
  input.oninput=()=>drafts.set(key,input.value);
  const route=h('select',{attrs:{'aria-label':'Terminal worker'}});
  for(const [id,name] of [['strata','Strata'],['qubit','Qubit CLI · Strata'],['codex','Codex CLI · Strata']])route.add(new Option(name,id));
  const tool=h('select',{attrs:{'aria-label':'Repository evidence'}});
  for(const [id,name] of [['','No tool'],['git','Git status'],['files','Tracked files'],['changes','Diff summary']])tool.add(new Option(name,id));
  const provider=providerPanel(route,tool,!!team().guest);
  const jobs=()=>team().jobs.filter(j=>j.members.some(v=>v.id===m.id)&&
    (j.channel===channel||j.channel.startsWith('room/')));
  let filter='All',cutoff=0,index=-1,previous='',posting=false;
  const filters=h('div',{class:'crew-filters'});
  const local=h('div',{class:'crew-response',role:'status'});
  function refresh(force=false){
    const visible=jobs();
    const snapshot=[team().version,filter,cutoff].join('/');
    if(snapshot===previous&&!force)return;
    const pin=!previous||stream.scrollHeight-stream.scrollTop-stream.clientHeight<45;
    previous=snapshot;
    const running=visible.some(j=>j.state==='working');
    status.textContent=running?'Working · waiting for output':team().jobs.some(j=>j.state==='working')?'Worker busy in another task':'Ready · Enter sends · Shift+Enter adds a line';
    const rows:HTMLElement[]=[];
    for(const job of visible.slice().reverse()){
      if(job.at<=cutoff)continue;
      const scope=job.channel===channel?'Private':'# '+job.channel.slice(5);
      const time=new Date(job.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
      rows.push(line([time,scope,job.state,'Work target · '+(job.target??'qubit-chat')].join(' · '),'crew-stamp'),line('› '+job.brief,'crew-prompt'));
      if(filter==='Prompts')continue;
      for(const out of job.outputs.filter(o=>o.member===m.id)){
        if(filter!=='Receipts'){
          if(out.evidence)rows.push(line(out.evidence,'crew-evidence'));
          rows.push(line(out.answer));
          if(out.check)rows.push(line((out.check.passed?'Passed':'Changes requested')+' · '+out.check.reason,'crew-evidence'));
        }
        rows.push(line(out.model+' · '+out.receipt+(out.usage?' · '+out.usage.tokens+' tokens':''),'crew-stamp'));
      }
      if(job.goal?.error)rows.push(line(job.goal.error,'crew-error'));
      if(job.review)rows.push(line('Review · '+job.review,'crew-evidence'));
    }
    stream.replaceChildren(...(rows.length?rows:[line('No output yet. Send a task to start a private conversation.','crew-evidence')]));
    if(pin||force)stream.scrollTop=stream.scrollHeight;
  }
  for(const name of ['All','Prompts','Receipts']){
    const b=button(name,()=>{
      filter=name;
      for(const child of filters.children)child.setAttribute('aria-pressed',String(child===b));
      refresh(true);
    });
    b.setAttribute('aria-pressed',String(name===filter));filters.append(b);
  }
  async function submit(){
    const brief=input.value.trim();
    if(posting||!brief)return;
    if(brief.startsWith('/')){
      const commands:Record<string,string>={
        '/help':'/status   /skills   /clear   /history\nUp and Down recall private prompts. Messages run through the selected worker.',
        '/status':m.name+' · '+m.role+' · '+(jobs()[0]?.state??'Idle'),
        '/skills':m.skills.map(skillName).join(' · '),'/clear':'Cleared view · /history restores it.','/history':'History restored.'
      };
      if(!Object.hasOwn(commands,brief)){local.textContent='Unknown command. Type /help.';return;}
      local.textContent=commands[brief];
      if(brief==='/clear'||brief==='/history')cutoff=brief==='/clear'?Date.now():0;
      input.value='';drafts.delete(key);refresh(true);return;
    }
    if(team().jobs.some(j=>j.state==='working')){local.textContent='Another job is running. Your prompt is saved.';return;}
    posting=true;run.disabled=true;
    const existing=new Set(jobs().map(j=>j.id));
    try{
      await send({kind:'run',members:[m],channel,brief,approved:true,
        ...provider.permissions()});
      const saved=jobs().some(j=>j.channel===channel&&!existing.has(j.id)&&j.brief===brief);
      if(saved){
        if(input.value.trim()===brief){input.value='';drafts.delete(key);}
        local.textContent='';cutoff=0;index=-1;refresh(true);
      }else local.textContent='Submission unconfirmed. Check the transcript before retrying.';
    }finally{posting=false;run.disabled=false;input.focus();}
  }
  const run=button('Send',()=>void submit());
  input.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();void submit();return;}
    if(!['ArrowUp','ArrowDown'].includes(e.key)||input.value.includes('\n'))return;
    if(index<0&&input.value)return;
    const history=jobs().filter(j=>j.channel===channel);
    if(!history.length)return;
    e.preventDefault();index=Math.min(history.length-1,Math.max(-1,index+(e.key==='ArrowUp'?1:-1)));
    input.value=history[index]?.brief??'';
  };
  const el=h('section',{class:'crew-console'},provider.el,filters,stream,local,status,
    h('div',{class:'crew-command'},input,run));
  return {el,refresh,input};
}
