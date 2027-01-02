import {providerPanel} from './provider-panel';
import {councilTable} from './island-terrace';
import {activeMember,localAssignment,professions as names} from '../../../../shared/city-dispatch';
import {cityPlaceLogic} from '../../../../shared/city-world-logic';
import type {VenueAction} from '../../world/layout/venueActions';
import {routineWindow} from '../../../../shared/routine-window';
import {venueStaff} from './venue-staff';
import {clipViewer,reviewEvidence} from './city-review';
import {library} from './city-library';
import {casePanel} from './case-panel';
import {briefing} from '../../world/layout/briefings';
import {identity,visitorConsole} from './visitor-console';
import {cityBadge,districtView} from './city-badges';
import {operationsInbox} from './operations-inbox';
import {mansion} from './mansion';
import type {Rooms} from './desks';
import {showRuntime} from './runtime';
import {QubitTaskPanel} from '../qubit-tasks';
import {exhibits} from '../../world/layout/venue';
import {tr} from '../../../../shared/i18n';
import {recruits} from '../../../../shared/residents';
import type {AgentInfo} from '../../../../shared/types';
import {formats} from '../../../../shared/city-deliverables';
import {staffOffice,reviewExpired,type Team,type TeamAction,type Member,type TeamJob} from '../../../../shared/city-team';
import catalog from '../../../../scripts/city-skills.lock.json';
import {h} from '../dom';
import {crewAvatar, refreshCrewFaces} from './crewAvatar';
import type {UiContext} from '../context';
import {localProfile} from './localVisits';
import {voiceDraft} from './island-voice';
import {MessageComposer} from '../composer';
import {ICONS} from '../icons';
import './city-team.css';

const skills=Object.keys(catalog);
const title=(key:string)=>key.split('/')[1].replace(/[-_]/g,' ').replace(/^./,s=>s.toUpperCase());
const btn=(text:string,click:()=>void)=>h('button',{type:'button',text,on:{click}});
const label=(text:string)=>h('strong',{text});
const actorKey=(a:AgentInfo)=>a.id.startsWith('resident/')||a.id.startsWith('venue-host/') ? a.id :
  JSON.stringify([a.provider,a.account,a.provider==='qubit'&&!a.qubitSession?a.id:a.sessionId||a.id,a.kind==='sub'?a.id:'']);
const locals=recruits.map(([name],i)=>localProfile(name,i));
const key='office.city.workspace';
function workspace(){
  let id=localStorage.getItem(key);
  if(!id){id=crypto.randomUUID();localStorage.setItem(key,id);}
  return id;
}
export function cityTeam(ctx:UiContext,city:HTMLDialogElement,menu:HTMLSelectElement,
  visitors:()=>AgentInfo[],cast:()=>AgentInfo[],rooms:Rooms,openDesks:()=>void,navigate:(id:string)=>void,walk:(id:string,bike:boolean)=>false | "bike" | "walk") {
  const portraits=new Map(locals.map(a=>[a.id,a]));
  const destinations=Array.from(menu.options).filter(o=>o.value && !['classic','harbor','tower'].includes(o.value));
  const places=new Map(destinations.map(o=>[o.value,o.text]));
  let team:Team={jobs:[],members:[],version:0};
  let council=false;
  let threadSite='',place='',person='',tab='buildings',group=false,prior='',busy=false,loading=false;
  const assigned=new Map<string,Member>();
  const root=ctx.root;
  const aside=h('aside',{class:'ui-panel city-team',attrs:{'aria-label':tr('Caixa de entrada')}});
  // On wide screens notices share the right rail. Observe the stack
  // itself, keeping the size update local to this panel.
  const alerts=root.querySelector('.ui-toasts');
  const alertSize=new ResizeObserver(([entry])=>{
    const height=entry.borderBoxSize[0]?.blockSize ?? entry.target.getBoundingClientRect().height;
    aside.style.setProperty('--crew-alert-space',entry.target.childElementCount?Math.ceil(height)+'px':'0px');
  });
  if(alerts)alertSize.observe(alerts,{box:'border-box'});
  const directoryBody=h('div',{class:'crew-body crew-directory'});
  const body=h('div',{class:'crew-body crew-content'});
  const heading=h('div',{class:'crew-sheet-head'});
  const sheet=h('section',{class:'crew-sheet ui-panel',hidden:true,attrs:{id:'city-sheet',role:'region',tabindex:-1}},heading,body);
  const marker=h('small',{class:'crew-mode'});
  let terminal:ReturnType<typeof visitorConsole>|undefined;
  let drawerKey='',directoryKey='',filterValue='',version=0;
  let opener:HTMLElement|null=null;
  // Keep the layout state on the panel itself. A relational selector
  // with a wildcard sibling target invalidates the entire UI on unrelated
  // status updates, including while the camera is being dragged.
  function showSheet(open:boolean){
    sheet.hidden=!open;
    aside.classList.toggle('crew-sheet-open',open);
  }
  function closePanel(){
    if(tab==='terminal'){tab='inbox';render();body.querySelector<HTMLElement>('.crew-profile .crew-actions button:last-child')?.focus();return;}
    tab='buildings';showSheet(false);queue.bind(null);
    for(const child of tabs.children)child.setAttribute('aria-pressed',String(child.getAttribute('data-panel')==='buildings'));
    if(opener?.isConnected)opener.focus({preventScroll:true});
    else tabs.querySelector<HTMLElement>('[data-panel="'+(opener?.dataset.panel??'buildings')+'"]')?.focus({preventScroll:true});
  }
  function showPanel(id:string){
    if(tab===id&&!sheet.hidden&&id!=='buildings'){
      tab='buildings';closePanel();return;
    }
    if(id==='buildings'){tab=id;closePanel();return;}
    tab=id;council=false;render();
  }
  function escape(e:KeyboardEvent){
    if(aside.hidden||sheet.hidden||e.key!=='Escape'||e.defaultPrevented||document.querySelector('dialog:modal'))return;
    e.preventDefault();e.stopPropagation();closePanel();
  }
  window.addEventListener('keydown',escape,true);
  const notice=h('small',{role:'status'});
  const launch=btn(tr('Caixa de entrada'),()=>toggle(true));
  launch.className='crew-launch';
  const left=h('div',{class:'crew-left',hidden:true});
  const sidebar=root.querySelector('.ui-sidebar');
  sidebar?.append(left);
  const queue=new QubitTaskPanel();
  const composer=new MessageComposer(ctx,'town',{onRun:()=>{queue.el.open=true;}});
  const pendingDraft=new Map<string,string>();
  const native=h('div',{class:'crew-native'});
  const thread=h('div',{class:'crew-thread'});
  const tabs=h('div',{class:'crew-tabs'});
  const drafts=new Map<string,string>();
  let mode=ctx.store.snapshot?.meta.demo;
  let sharedKey=key+(mode?'.demo':'')+'.joined';
  let workspaceId=localStorage.getItem(sharedKey)??workspace();
  let retryReadAt=0;
  function changeWorkspace(){
    retryReadAt=0;
    version++;sharedKey=key+(mode?'.demo':'')+'.joined';
    workspaceId=localStorage.getItem(sharedKey)??workspace();
    team={jobs:[],members:[],version:-1,guest:!!localStorage.getItem(sharedKey)};
    tab='buildings';threadSite='';person='';prior='';filterValue=directoryKey=drawerKey='';
    group=busy=loading=false;terminal=undefined;
    thread.replaceChildren();body.replaceChildren();native.replaceChildren();queue.bind(null);
    assigned.clear();drafts.clear();pendingDraft.clear();portraits.clear();signature='';
    notice.textContent='';syncTeam();render();refreshLeft();void request();
  }
  const scene=()=>[...visitors(),...cast()].filter((a,i,all)=>all.findIndex(b=>b.id===a.id)===i);
  const current=()=>ctx.store.snapshot?.agents.filter(a=>!ctx.dismissed.has(a.id))??[];
  const member=(a:AgentInfo):Member=>{
    const id=actorKey(a);
    const saved=assigned.get(id);
    if(saved)return {...saved,name:a.name};
    const home=a.id.startsWith('venue-host/')?a.id.split('/')[1]:recruits.find(([name])=>name===a.name)?.[1]??'';
    const slot=a.id.startsWith('venue-host/')?Number(a.id.split('/')[2]):0;
    const specialty=(slot===1?'omc/client_relations':slot===2?'omc/reviews':names[home]??(a.id.startsWith('venue-host/')?'omc/operations':undefined))??skills[Math.abs(a.seed)%skills.length]??'omc/task_analysis';
    return {id,name:a.name,role:a.role||title(specialty),skills:[specialty]};
  };
  function workload(id:string){
    return team.jobs.filter(j=>j.channel.startsWith('room/')&&j.state==='working'&&
      (j.goal?.dispatch?activeMember(j)?.office===id:j.channel==='room/'+id));
  }
  function syncTeam(){
    for(const pin of city.querySelectorAll<HTMLElement>('.town-terrain button[data-place]')){
      const active=workload(pin.dataset.place!);
      if(active.length)pin.dataset.dispatch='● '+(activeMember(active[0])?.name??'Team')+' · working';
      else delete pin.dataset.dispatch;
    }
    const hires=team.members.filter(m=>m.office);
    city.dispatchEvent(new CustomEvent('team-placements',{detail:current().filter(a=>assigned.get(actorKey(a))?.office).map(a=>a.id)}));
    city.dispatchEvent(new CustomEvent('team-changed',{detail:{loaded:team.guest!==undefined,hires:hires.filter(m=>m.id.startsWith('resident/')).map(m=>({name:m.id.slice(9),office:m.office}))}}));
    city.dispatchEvent(new CustomEvent('team-hosts',{detail:{hires:hires.map(m=>m.id),jobs:team.jobs.filter(j=>!['accepted','failed'].includes(j.state)&&!team.jobs.some(child=>child.parent===j.id&&child.state!=='failed')).flatMap(j=>localAssignment(j,place)??[])}}));
  }
  function directory(){
    const rows=new Map<string,Member>();
    for(const a of [...locals,...(place?scene():[]),...current()]){portraits.set(actorKey(a),a);rows.set(actorKey(a),member(a));}
    for(const m of team.members) if(!rows.has(m.id))rows.set(m.id,m);
    const last=portraits.get(person);
    if(last&&!rows.has(person))rows.set(person,member(last));
    return rows;
  }
  const channel=()=>group?'room/'+(threadSite||place||'city'):'dm/'+person;
  function toggle(open:boolean){
    root.classList.toggle('city-team-open',open);
    aside.hidden=!open;launch.hidden=open;
    if(open) render();else {queue.bind(null);}
  }
  function select(id:string,shared=false,site='',parent=''){
    threadSite=site;
    person=id;group=shared;tab='inbox';prior=parent;
    toggle(true);
    if(ctx.isNarrow())ctx.togglePanel('sidebar',false);
  }
  function row(m:Member,click:()=>void){
    const button=btn('',click);
    button.className='crew-person';
    const a=portraits.get(m.id);
    if(a)button.append(crewAvatar(a,'sm'));
    button.append(h('span',{},label(m.name),h('small',{text:m.role})));
    const online=a && current().some(v=>actorKey(v)===m.id);
    button.append(h('small',{text:online?(a.provider??'Office'):m.office?places.get(m.office):m.id.startsWith('venue-host/')?'NPC':tr('Visitante')}));
    return button;
  }
  let signature='',query='';
  const locations=():Record<string,string>=>JSON.parse(city.querySelector<HTMLCanvasElement>('canvas.town-native')?.dataset.locations||'{}');
  const routes=()=>JSON.parse(city.querySelector<HTMLCanvasElement>('canvas.town-native')?.dataset.route||'[]') as [string,string][];
  function refreshLeft(){
    if(!place || left.hidden)return;
    const actors=scene().map(a=>ctx.agent(a.id)??a);
    const rooms=routes();
    const at=locations();
    const s=JSON.stringify([place,team.version,rooms,at,actors.map(a=>[actorKey(a),a.name,a.status,a.role])]);
    const inside=city.querySelector<HTMLCanvasElement>('canvas.town-native')?.dataset.inside;
    if(signature===s){
      for(const b of left.querySelectorAll<HTMLButtonElement>('[data-room]')){
        if((b.dataset.room===inside)!==b.hasAttribute('aria-current')){
          if(b.dataset.room===inside)b.setAttribute('aria-current','location');
          else b.removeAttribute('aria-current');
        }
      }
      return;
    }
    signature=s;
    const focused=left.querySelector('input:focus') as HTMLInputElement|null;
    const head=h('div',{class:'crew-title'},cityBadge('mansion'),label(places.get(place)??place),btn('×',()=>ctx.togglePanel('sidebar',false)));
    const find=h('input',{attrs:{type:'search',placeholder:'Search this building','aria-label':'Search this building'}});
    find.value=query;
    const list=h('div',{class:'crew-roster'});
    const route=h('div',{class:'crew-route'});
    const go=(id:string)=>{city.dispatchEvent(new CustomEvent('room-focus',{detail:id}));if(ctx.isNarrow())ctx.togglePanel('sidebar',false);};
    const overview=btn('Floor plan',()=>go(''));
    overview.prepend(cityBadge('buildings'));
    const chat=btn('Room chat',()=>select(actors.length?actorKey(actors[0]):person,true));
    chat.prepend(cityBadge('inbox'));
    const tools=h('div',{class:'crew-actions'},overview,chat);
    const filter=()=>{
      query=find.value;
      const match=(text:string)=>text.toLowerCase().includes(query.trim().toLowerCase());
      route.replaceChildren();list.replaceChildren();
      for(const a of actors){
        const m=member(a);
        const area=rooms.find(([id])=>id===at[a.id])?.[1];
        if(!match([m.name,m.role,a.status,area].join(' ')))continue;
        portraits.set(m.id,a);
        const item=row(m,()=>select(m.id));
        const working=team.jobs.some(j=>activeMember(j)?.id===m.id);
        item.dataset.state=working?'working':a.status;
        const kind=a.id.startsWith('venue-host/')?'NPC':a.id.startsWith('resident/')?'Visitor':a.status;
        item.append(h('small',{class:'crew-status',text:working?'Working':m.office?'Hired':kind}));
        if(area)item.querySelector('span:nth-child(2)')?.append(h('small',{class:'crew-at',text:area}));
        list.append(item);
      }
      if(!list.childElementCount)list.append(h('p',{text:query?'No matches':'Nobody here yet'}));
      for(const [id,title] of rooms){
        if(!match(title))continue;
        const item=btn(title,()=>go(id));
        item.dataset.room=id;
        const rename=()=>{
          const rect=item.getBoundingClientRect();
          city.dispatchEvent(new CustomEvent('rename-venue-room',{detail:{id,x:rect.left,y:rect.bottom}}));
        };
        item.oncontextmenu=e=>{e.preventDefault();rename();};
        item.onkeydown=e=>{if(e.key==='F2'){e.preventDefault();rename();}};
        if(id===inside)item.setAttribute('aria-current','location');
        item.prepend(cityBadge(id.includes('/scene/')?'sunset':'door'));
        const occupants=actors.filter(a=>at[a.id]===id);
        item.title=occupants.map(a=>a.name).join(', ')||title;
        item.append(h('small',{text:occupants.length?String(occupants.length):'›'}));
        const desk=btn('+',()=>city.dispatchEvent(new CustomEvent('room-desks',{detail:{id,title}})));
        desk.title=tr('Mesas de trabalho')+' · '+title;
        desk.setAttribute('aria-label',desk.title);
        desk.dataset.roomDesks=id;
        const row=h('div',{class:'crew-room-row'});
        row.append(item,desk);
        route.append(row);
      }
    };
    find.oninput=filter;filter();
    left.replaceChildren(head,find,tools,h('div',{class:'crew-section'},label('In this building'),label(String(actors.length))),list,
      h('div',{class:'crew-section'},label('Rooms'),label(String(rooms.length))),route);
    if(focused){find.focus({preventScroll:true});find.setSelectionRange(focused.selectionStart,focused.selectionEnd);}
  }
  async function request(action?:TeamAction){
    if(mode===undefined || busy || (!action && (loading || Date.now()<retryReadAt)))return;
    const generation=version;
    const consoleRun=tab==='terminal';
    if(action)busy=true;
    loading=true;
    try{
      const response=await fetch('/api/city-team',{method:action?'POST':'GET',headers:{
        'Content-Type':'application/json','X-City-Workspace':workspaceId,'X-City-Mode':mode?'demo':'live'},
        body:action?JSON.stringify({version:team.version,action}):undefined});
      if(generation!==version)return;
      if(response.status===409){
        // A demo client cannot read a live workspace. Only stale writes
        // benefit from fetching the latest version immediately.
        const conflict=await response.json().catch(()=>null);
        if(generation!==version)return;
        if(!action || conflict?.code==='mode_changed'){
          retryReadAt=Date.now()+30000;
          notice.textContent=tr('Indisponível agora');
          return;
        }
        const fresh=await fetch('/api/city-team',{headers:{'X-City-Workspace':workspaceId,'X-City-Mode':mode?'demo':'live'}});
        if(fresh.ok){
          const refreshed=await fresh.json();if(generation!==version)return;team=refreshed;
          assigned.clear();
          for(const m of team.members)assigned.set(m.id,m);
          syncTeam();
          render();
        }
        if(generation===version)notice.textContent=tr('Confira os campos');
        return;
      }
      if(!response.ok)throw Error();
      const next:Team=await response.json();if(generation!==version)return;
      retryReadAt=0;
      notice.textContent='';
      if(team.version>=next.version && team.guest===next.guest)return;
      if(team.version&&city.open){
        const changed=next.jobs.find(j=>j.state==='ready'&&team.jobs.some(old=>old.id===j.id&&old.state==='working'));
        if(changed)ctx.citySound?.('reward');
        else if(next.jobs.some(j=>{
          const old=team.jobs.find(o=>o.id===j.id);
          return j.state==='working'&&(!old||activeMember(j)?.id!==activeMember(old)?.id);
        }))ctx.citySound?.('switch');
      }
      team=next;
      assigned.clear();
      for(const m of team.members)assigned.set(m.id,m);
      syncTeam();
      refreshLeft();
      if(action?.kind==='goal')drafts.delete(action.executive?'executive':'goal');
      if(action?.kind==='run') {if(!consoleRun)drafts.delete(action.channel);prior='';}
      if(tab==='terminal'&&terminal){terminal.refresh();return;}
      if(action && !aside.hidden)render();
      else if(tab==='inbox' && person)showThread();
      else if(!aside.hidden&&tab!=='runtime'&&!['mansion','reports','saas','store','paper','workspace'].includes(tab))render();
    }catch{if(generation===version)notice.textContent=tr('Indisponível agora');}
    finally{if(generation===version){loading=false;busy=false;}}
  }
  function listPeople(){
    const search=h('input',{attrs:{placeholder:tr('Pesquisar pessoas e habilidades')}});
    const rows=h('div');
    const filter=()=>{
      const q=search.value.toLowerCase();
      const all=[...directory().values()].filter(m=>[m.name,m.role,...m.skills.map(title)].join(' ').toLowerCase().includes(q));
      rows.replaceChildren(...all.map(m=>row(m,()=>select(m.id))));
    };
    search.oninput=filter;filter();
    const office=h('select',{attrs:{'aria-label':tr('Escritório')}});
    for(const [id,name] of places)office.add(new Option(name,id));
    if(place && places.has(place))office.value=place;
    const skill=h('select',{attrs:{'aria-label':tr('Habilidades')}});
    for(const k of skills)skill.add(new Option(title(k)+' · '+k.split('/')[0],k));
    const suggest=()=>{skill.value=names[office.value]??skills[0];};
    office.onchange=suggest;suggest();
    const assign=btn(tr('Contratação automática'),async()=>{
      if(busy)return;
      const hire=staffOffice([...directory().values()],office.value,skill.value,title(skill.value));
      if(!hire){notice.textContent=tr('Nenhum resultado');return;}
      await request({kind:'save',members:[hire]});
      if(assigned.get(hire.id)?.office===hire.office&&assigned.get(hire.id)?.skills.includes(skill.value)){
        navigate(office.value);select(hire.id,true);
      }
    });
    body.append(h('details',{},h('summary',{text:tr('Encontrar especialista')}),office,skill,assign),search,rows);
  }
  function collaboration(){
    const area=h('details',{},h('summary',{text:tr('Equipe compartilhada')}));
    const code=h('input',{attrs:{placeholder:tr('Código de convite'),autocomplete:'off'}});
    const exchange=async(kind:'join'|'invite')=>{
      try{
        const r=await fetch('/api/city-team',{method:'POST',headers:{'X-City-Workspace':workspaceId,'X-City-Mode':mode?'demo':'live','Content-Type':'application/json'},
          body:JSON.stringify({action:{kind,code:code.value.trim()}})});
        if(!r.ok)throw Error();
        const data=await r.json();
        if(kind==='invite'){code.value=data.code;code.select();return;}
        localStorage.setItem(sharedKey,data.token);
        changeWorkspace();
      }catch{notice.textContent=tr('Confira os campos');}
    };
    if(localStorage.getItem(sharedKey)){
      area.append(btn(tr('Voltar à minha equipe'),()=>{localStorage.removeItem(sharedKey);changeWorkspace();}));
    }else{
      area.append(h('small',{text:tr('Acesso às salas e funções. Mensagens privadas ficam separadas.')}),code,
        btn(tr('Criar convite de 10 minutos'),()=>void exchange('invite')),
        btn(tr('Entrar com código'),()=>void exchange('join')));
    }
    directoryBody.append(area);
  }
  function executive(){
    const message=h('textarea',{attrs:{rows:4,maxlength:6000,placeholder:'Describe the outcome, deadline and constraints', 'aria-label':'Message the CEO'}});
    message.value=drafts.get('executive')??'';
    message.oninput=()=>drafts.set('executive',message.value);
    const independent=h('input',{attrs:{type:'checkbox'}});
    independent.disabled=!!team.guest;
    const review=h('label',{},independent,' Independent risk review · Ollama Gemma 4 (local)');
    const targetRoute=h('select',{attrs:{'aria-label':'CEO work target'}});
    const targetTool=h('select',{attrs:{'aria-label':'CEO repository tools'}});
    targetTool.add(new Option('No repository tools',''));
    const targetProvider=providerPanel(targetRoute,targetTool,!!team.guest,false,true);
    const send=btn('Send to CEO and dispatch',()=>{
      if(!message.value.trim())return message.focus();
      send.disabled=true;
      const selected=targetProvider.permissions();
      void request({kind:'goal',office:'island',brief:message.value.trim(),approved:true,executive:true,reviewer:independent.checked?'gemma':undefined,target:selected.target}).finally(()=>{send.disabled=team.jobs.some(j=>j.state==='working')});
    });
    send.disabled=team.jobs.some(j=>j.state==='working');
    const history=team.jobs.filter(j=>j.goal?.dispatch);
    const table=h('div',{class:'exec-table'},councilTable(undefined,ctx.prefs.daylight));
    const speakers=history[0]?.goal?.dispatch?.slice(0,3)??[];
    for(const [index,speaker] of speakers.entries()){
      const member=history[0].members.find(m=>m.id===speaker.member);
      const actor=portraits.get(speaker.member);
      if(!member||!actor)continue;
      const seat=btn('',()=>select(member.id));
      seat.title=member.name+' · '+speaker.role;
      seat.setAttribute('aria-label','Message '+seat.title);
      seat.dataset.seat=String(index);
      seat.dataset.active=String(activeMember(history[0])?.id===speaker.member);
      seat.append(crewAvatar(actor,'sm'));
      table.append(seat);
    }
    const identity=h('div',{class:'exec-identity'},h('strong',{text:'CEO · Billionaire Island'}),
      h('small',{text:speakers.length?speakers.map(t=>history[0].members.find(m=>m.id===t.member)?.name).join(' · '):'Operations and review council'}));
    body.append(h('section',{class:'exec-brief'},h('div',{class:'exec-header'},table,identity),message,targetProvider.el,review,send,
      h('small',{text:'Shared internal brief. The CEO consults operations and review, then routes up to four assignments to departments. Strata handles all other work. Results return here for approval.'})));
    for(const job of history)body.append(jobCard(job));
  }
  function operations(){
    const active=team.jobs.filter(j=>j.state==='working');
    const pending=team.jobs.filter(j=>j.state==='ready');
    const needs=team.jobs.filter(j=>j.state==='failed'||j.state==='returned'||j.boardError);
    const block=h('section',{class:'crew-operations'});
    if(!team.guest&&!ctx.store.mock){
      const ceo=btn('Talk to CEO',()=>{tab='executive';toggle(true);body.querySelector('textarea')?.focus()});
      ceo.prepend(cityBadge('mansion'));ceo.className='crew-ceo';block.append(ceo);
    }
    const jump=(job:TeamJob)=>{
      tab='tasks';toggle(true);
      const entry=Array.from(body.querySelectorAll<HTMLElement>('[data-job]')).find(el=>el.dataset.job===job.id);
      if(entry){entry.scrollIntoView({block:'nearest'});entry.focus({preventScroll:true});}
    };
    const stats=h('div',{class:'ops-counts'});
    for(const [name,items] of [['Running',active],['Review',pending],['Attention',needs]] as const){
      const count=btn(name,()=>jump(items[0]));count.disabled=!items.length;
      count.prepend(h('strong',{text:String(items.length)}));stats.append(count);
    }
    block.append(stats);
    for(const j of [...active,...pending,...needs].slice(0,3)){
      const turn=j.goal?.dispatch?.find(t=>!t.receipt);
      const person=activeMember(j)??j.members.at(-1);
      const status=j.boardError?'Sync '+j.boardError:j.state==='ready'?'Approval needed':j.state==='working'?turn?.role??(j.goal?.dispatch&&!activeMember(j)?'Planning':person?.role??'Running'):j.state;
      const row=btn('',()=>jump(j));row.className='ops-row';row.dataset.state=j.state;
      row.append(h('strong',{text:status+' · '+(person?.name??'Team')}),h('span',{text:j.brief.slice(0,80)}));
      block.append(row);
    }
    return block;
  }
  function objective(){
    if(team.guest)return;
    const office=h('select',{attrs:{'aria-label':tr('Escritório do objetivo')}});
    for(const [id,name] of places)office.add(new Option(name,id));
    office.value=place&&places.has(place)?place:'hall';
    const brief=h('textarea',{attrs:{rows:4,maxlength:6000,placeholder:tr('Descreva o resultado esperado')}});
    brief.value=drafts.get('goal')??'';
    brief.oninput=()=>{drafts.set('goal',brief.value);};
    const start=btn(tr('Executar objetivo'),()=>{
      if(!brief.value.trim())return brief.focus();
      void request({kind:'goal',office:office.value,brief:brief.value.trim(),approved:true});
    });
    start.disabled=team.jobs.some(j=>j.state==='working');
    body.append(h('details',{class:'crew-goal'},h('summary',{text:tr('Novo objetivo')}),
      h('small',{text:tr('O Strata divide o trabalho, contrata especialistas e revisa até quatro etapas. Nenhum envio externo.')}),office,brief,start));
  }
  function routines(){
    if(team.guest)return;
    const rules=team.routines??[];
    const r=rules.find(item=>item.office===place)??rules[0];
    const area=h('details',{},h('summary',{text:tr('Trabalho automático')+(r?.enabled?' · '+r.minutes+' min':'')}));
    const office=h('select',{attrs:{'aria-label':tr('Escritório')}});
    for(const [id,name] of places)office.add(new Option(name,id));
    office.value=r?.office||place||office.options[0]?.value;
    const skill=h('select',{attrs:{'aria-label':tr('Habilidades')}});
    for(const k of skills)skill.add(new Option(title(k)+' · '+k.split('/')[0],k));
    skill.value=r?.skill||names[office.value]||skills[0];
    const brief=h('textarea',{attrs:{placeholder:tr('Mensagem'),maxlength:4000,rows:3}});
    brief.value=r?.brief??'';
    const minutes=h('input',{attrs:{type:'number',min:5,max:10080,'aria-label':tr('Intervalo em minutos')}});
    minutes.value=String(r?.minutes??60);
    const daily=h('input',{attrs:{type:'number',min:1,max:24,'aria-label':'Daily run limit'}});
    const zone=h('input',{attrs:{'aria-label':'Time zone',maxlength:80}});
    const start=h('input',{attrs:{type:'time','aria-label':'Quiet from'}});
    const end=h('input',{attrs:{type:'time','aria-label':'Quiet until'}});
    const hours=(rule?:typeof r)=>{
      daily.value=String(rule?.daily??4);
      zone.value=rule?.zone??(rule?'UTC':Intl.DateTimeFormat().resolvedOptions().timeZone);
      start.value=rule?.quietStart??'';
      end.value=rule?.quietEnd??'';
    };
    hours(r);
    area.append(h('small',{text:tr('Contrata e executa com Strata. Aguarda revisão antes de repetir.')}),office,skill,brief,
      label(tr('Intervalo em minutos')),minutes,label('Daily run limit'),daily,label('Time zone'),zone,
      label('Quiet hours · optional'),start,end,btn(tr('Iniciar rotina'),()=>{
        if(!brief.value.trim())return brief.focus();
        void request({kind:'routine',office:office.value,skill:skill.value,brief:brief.value.trim(),minutes:minutes.valueAsNumber,daily:daily.valueAsNumber,zone:zone.value.trim(),quietStart:start.value||undefined,quietEnd:end.value||undefined});
      }));
    office.onchange=()=>{
      const saved=rules.find(item=>item.office===office.value);
      brief.value=saved?.brief??'';
      skill.value=saved?.skill||names[office.value]||skills[0];
      minutes.value=String(saved?.minutes??60);hours(saved);
    };
    for(const item of rules)area.append(h('small',{text:routineWindow(item,team.jobs,Date.now())+' · '+(item.zone??'UTC')}),btn((places.get(item.office)??item.office)+' · '+(item.enabled?tr('Pausar rotina'):tr('Retomar rotina')),
      ()=>void request({kind:'pause',office:item.office,paused:item.enabled})));
    if(!mode)area.append(btn(team.syncRooms?tr('Parar sincronização'):tr('Sincronizar todas as tarefas das salas com Paperclip'),
      ()=>void request({kind:'mirror',enabled:!team.syncRooms})));
    if(team.syncRooms)area.append(btn(team.intake?tr('Parar entrada de tarefas'):tr('Executar tarefas atribuídas no Paperclip com Strata'),
      ()=>void request({kind:'intake',enabled:!team.intake})));
    if(team.intake)area.append(btn(team.discovery?tr('Parar descoberta'):tr('Planejar e executar tarefas sem responsável do Paperclip'),
      ()=>void request({kind:'discovery',enabled:!team.discovery})));
    body.append(area);
  }
  let byBike=false;
  function buildings(){
    const find=h('input',{attrs:{placeholder:tr('Destinos')}});
    find.value=filterValue;
    const mode=h('select',{attrs:{'aria-label':tr('Modo de viagem')}});
    mode.add(new Option(tr('A pé'),'walk'));
    mode.add(new Option(tr('Bicicleta + caminhada'),'bike'));
    mode.value=byBike?'bike':'walk';
    const list=h('div',{class:'crew-buildings'});
    const rows: {row:HTMLElement; name:string; heading?:HTMLElement; route:HTMLButtonElement; title:string}[]=[];
    const headings=new Set<HTMLElement>();
    let previous='',heading:HTMLElement|undefined;
    for(const [id,name] of places){
      const district=(destinations.find(d=>d.value===id)?.parentElement as HTMLOptGroupElement)?.label;
      if(district!==previous){
        previous=district??'';
        heading=district?h('div',{class:'crew-district',text:district}):undefined;
        if(heading){headings.add(heading);list.append(heading);}
      }
      const office=team.members.filter(m=>m.office===id);
      const b=btn('',()=>{if(ctx.isNarrow())toggle(false);navigate(id);});
      b.dataset.building=id;
      const symbol=({island:'sunset',market:'store',bank:'reports',stock:'paper',exchange:'paper',hall:'mansion',cafe:'store',lab:'runtime',hotel:'mansion',hospital:'saas',school:'tasks'} as Record<string,string>)[id]??'buildings';
      b.append(cityBadge(symbol),h('span',{class:'crew-place-name',text:name}),districtView(id,ctx.prefs));
      b.setAttribute('aria-current',String(place===id));
      const running=workload(id);
      if(running.length)b.dataset.active='true';
      const logic=cityPlaceLogic(id);
      b.title=logic.purpose+' · '+logic.interactions.join(', ');
      b.append(h('small',{text:running.length?'● Live':office.length?office.length+' staff':'›'}),h('small',{text:logic.department+' · '+logic.purpose}));
      const route=btn('',()=>{
        const found=walk(id,byBike);
        notice.textContent=!found ? tr('Sem rota para {0}',[name]) :
          found==='bike' ? tr('Pedalando e caminhando até {0}',[name]) :
          byBike ? tr('Sem ciclovia nesta rota. Caminhando até {0}',[name]) : tr('Caminhando até {0}',[name]);
        if(found&&ctx.isNarrow())toggle(false);
      });
      route.className='crew-walk';
      route.append(cityBadge('route'));
      const row=h('div',{class:'crew-destination'},b,route);
      list.append(row);
      rows.push({row,name:name.toLowerCase(),heading,route,title:name});
    }
    function updateMode(){
      byBike=mode.value==='bike';
      for(const {route,title} of rows){
        route.title=byBike?tr('Ir de bicicleta até {0}',[title]):tr('Caminhar até {0}',[title]);
        route.setAttribute('aria-label',route.title);
      }
    }
    function filter(){
      filterValue=find.value;
      const query=filterValue.toLowerCase();
      const shown=new Set<HTMLElement>();
      for(const {row,name,heading} of rows){
        const match=name.includes(query);
        if(row.hidden===match)row.hidden=!match;
        if(match&&heading)shown.add(heading);
      }
      for(const label of headings)label.hidden=!shown.has(label);
    }
    mode.onchange=updateMode;
    find.oninput=filter;
    updateMode();
    filter();
    directoryBody.append(h('div',{class:'crew-route-search'},find,mode),list);
  }
  function settings(m:Member){
    const role=h('input',{attrs:{maxlength:240,'aria-label':tr('Função')}});role.value=m.role;
    const office=h('select',{attrs:{'aria-label':tr('Escritório')}});
    office.add(new Option(tr('Visitante'),''));
    for(const [id,name] of places)office.add(new Option(name,id));
    office.value=m.office??'';
    const choices=h('select',{attrs:{multiple:true,size:7,'aria-label':tr('Habilidades')}});
    for(const k of skills)choices.add(new Option(title(k)+' · '+formats.get(k)+' · '+(k.startsWith('omc/')?'OneManCompany':'StarNet'),k,false,m.skills.includes(k)));
    const save=btn(tr('Salvar'),()=>{
      const chosen=Array.from(choices.selectedOptions,o=>o.value);
      if(!role.value.trim()||!chosen.length||chosen.length>4){notice.textContent=tr('Escolha de 1 a 4 habilidades.');return;}
      void request({kind:'save',members:[{...m,role:role.value.trim(),skills:chosen,office:office.value||undefined}]});
    });
    office.onchange=()=>{save.textContent=office.value?tr('Contratar e alocar'):tr('Salvar');};
    const details=h('details',{},h('summary',{text:tr('Função e contratação')}),label(tr('Função')),role,
      label(tr('Escritório')),office,label(tr('Habilidades')+' · '+skills.length),choices,save);
    return details;
  }
  function jobCard(job:TeamJob){
    const states={working:job.goal?.dispatch?'In progress':tr('Na fila'),failed:tr('Falha'),ready:tr('Registrar decisão'),accepted:tr('Aceito pelo responsável'),returned:tr('Correção solicitada')};
    const el=h('article',{},h('small',{text:new Date(job.at).toLocaleString()+' · '+states[job.state]+' · '+(job.target??'Local')}),h('p',{text:job.brief}));
    el.dataset.job=job.id;el.tabIndex=-1;
    for(const [room,name] of routes().filter(([id])=>id.startsWith('venue/'+place+'/job/'+job.id+'/'))){
      el.append(btn('Locate · '+name,()=>city.dispatchEvent(new CustomEvent('room-focus',{detail:room}))));
    }
    if(job.lessonOf)el.prepend(label('Training · '+job.lessonOf.slice(0,8)));
    const lesson=team.jobs.find(j=>j.lessonOf===job.id);
    if(lesson)el.append(btn('Training · '+lesson.state,()=>select(lesson.members[0].id,true,lesson.channel.slice(5))));
    if(!lesson&&!job.lessonOf&&!team.guest&&job.state==='returned'&&job.channel.startsWith('room/')){
      const start=btn('Start reviewed exercise',()=>void request({kind:'lesson',id:job.id,approved:true}));
      start.disabled=team.jobs.some(j=>j.state==='working');
      el.append(h('details',{},h('summary',{text:'Learn from this review'}),
        h('p',{text:'Two local specialists use the assignment, feedback and an excerpt of the result. Strata checks each step in a separate call. The original task stays open.'}),start));
    }
    if(job.goal){
      if(job.goal.dispatch){
        const log=h('div',{class:'exec-log'});
        for(const turn of job.goal.dispatch){
          const speaker=job.members.find(m=>m.id===turn.member);
          const visit=btn('Visit '+(places.get(turn.office)??turn.office),()=>{tab='buildings';closePanel();navigate(turn.office);});
          log.append(h('details',{attrs:{open:!turn.receipt}},h('summary',{text:(turn.receipt?'✓ ':'● ')+turn.role+' · '+speaker?.name}),
            h('p',{text:turn.answer??(job.state==='working'?'Working…':'Interrupted')}),h('small',{text:[turn.model,turn.receipt].filter(Boolean).join(' · ')}),visit,
            btn('Message '+speaker?.name,()=>select(turn.member))));
        }
        el.append(log);
        for(const m of job.members.filter(m=>m.office&&job.goal?.steps.some(step=>step.member===m.id))){
          const office=m.office!;
          el.append(btn('Visit '+m.name+' · '+(places.get(office)??office),()=>{tab='buildings';closePanel();navigate(office);}));
        }
      }
      const plan=h('ol',{class:'crew-plan'});
      for(const [i,step] of job.goal.steps.entries()){
        const person=job.members.find(m=>m.id===step.member);
        const result=job.outputs[i];
        const marker=result?.check?.passed?'✓ ':result?'! ':person?'▶ ':'';
        plan.append(h('li',{},label(marker+title(step.skill)+(person?' · '+person.name:'')),h('div',{text:step.task})));
      }
      el.append(label(tr('Plano de trabalho')),plan);
      if(job.state==='working'&&!team.guest)el.append(btn(tr('Interromper objetivo'),()=>void request({kind:'stop',id:job.id})));
      if(job.goal.error)el.append(h('small',{text:job.goal.error}));
      if(job.state==='failed'&& !team.guest)el.append(btn(tr('Tentar novamente'),()=>{
        void request({kind:'resume',id:job.id});
      }));
    }
    for(const output of job.outputs){
      el.append(label(job.members.find(m=>m.id===output.member)?.name??''),h('p',{text:output.answer}),
        h('small',{text:output.model+' · '+output.receipt}));
      if(output.check)el.append(h('details',{},h('summary',{text:tr('Revisão local')+' · '+(output.check.passed?'✓':'!')}),
        h('div',{text:output.check.reason}),h('small',{text:output.check.receipt})));
      if(output.evidence)el.append(h('details',{},h('summary',{text:tr('Dados calculados')}),h('div',{text:output.evidence})));
      const file=output.file;
      if(file)el.append(btn('↓ '+file.name,()=>{
        const link=document.createElement('a');
        link.href=URL.createObjectURL(new Blob([file.text],{type:'application/octet-stream'}));
        link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
      }));
      if(output.usage)el.append(h('small',{text:output.usage.session+' · '+output.usage.tokens+' tokens · $'+output.usage.cost}));
    }
    if(job.outputs.length)el.append(btn(tr('Baixar resultado'),()=>{
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([job.outputs.map(o=>o.answer+'\n\n'+o.receipt).join('\n\n')],{type:'text/plain'}));
      link.download='office-'+job.id+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    }));
    if(job.tool)el.append(h('small',{text:'Git · '+job.tool}));
    if(job.board){
      const b=job.board;
      el.append(h('a',{text:b.label+' · '+b.status,attrs:{href:'http://127.0.0.1:3149/issues/'+encodeURIComponent(b.issue),target:'_blank',rel:'noreferrer'}}),
        h('small',{text:'Paperclip · $'+(b.spent/100).toFixed(2)+(b.budget?' / $'+(b.budget/100).toFixed(2):'')}));
    }
    if(job.boardError)el.append(h('small',{text:job.boardError==='conflict'?'Board differs from this decision. Check both records before retrying.':'Board unavailable. Local work saved. Retry sync when connected.'}));
    if(!team.guest&&job.vault){
      const messages={conflict:'Vault note changed. Your edits were kept.',unavailable:'Vault sync failed. Check the vault folder.',separate:'Accepted version saved as '+job.id+'-accepted.md',preserved:'The edited vault note was kept.'};
      el.append(h('small',{text:messages[job.vault]}));
      if(job.vault==='conflict'&&!job.withdrawnAt)for(const copy of [false,true]){
        el.append(btn(copy?'Save accepted copy alongside':'Keep vault version',()=>void request({kind:'resolve-vault',id:job.id,copy})));
      }
    }
    if(job.withdrawnAt)el.append(h('small',{text:'Withdrawn from Library and future worker context. Prior copies remain.'}));
    if(!team.guest&&!job.withdrawnAt&&!reviewExpired(job)&&['ready','accepted','returned'].includes(job.state))el.append(btn(job.board?tr('Sincronizar revisão'):tr('Compartilhar tarefa com Paperclip'),()=>void request({kind:'sync',id:job.id})));
    if(job.review){
      el.append(h('p',{text:job.review}));
      const viewer=clipViewer(job.review);
      if(viewer)el.append(viewer);
    }
    if(reviewExpired(job)){
      el.append(h('small',{text:'Review expired. The owner can reopen it for 24 hours.'}));
      if(!team.guest)el.append(btn('Reopen review',()=>void request({kind:'renew-review',id:job.id})));
    }else if(job.state==='ready'&&(!team.guest||job.channel.startsWith('dm/'))){
      if(job.reviewUntil)el.append(h('small',{text:'Review by '+new Date(job.reviewUntil).toLocaleString()}));
      const review=h('textarea',{attrs:{placeholder:tr('Evidência da revisão'),rows:3,maxlength:2000}});
      const decide=(accepted:boolean)=>{
        if(!review.value.trim())return review.focus();
        void request({kind:'review',id:job.id,review:review.value,accepted});
      };
      el.append(review,reviewEvidence(review),btn(tr('Aprovar etapa'),()=>decide(true)),btn(tr('Pedir nova tentativa'),()=>decide(false)));
    }
    if(!team.guest&&job.state==='accepted'&&!job.withdrawnAt)el.append(btn('Withdraw from Library',()=>{
      if(confirm('Remove this source from Library and future worker context? Existing copies and task history remain.'))void request({kind:'withdraw',id:job.id});
    }));
    if(!job.withdrawnAt&&(job.state==='returned'||job.state==='accepted'))el.append(btn(tr('Preparar próxima etapa'),()=>{
      const feedback=job.review??job.outputs.find(o=>o.check&&!o.check.passed)?.check?.reason??'';
      if(!drafts.get(job.channel))drafts.set(job.channel,feedback);
      const shared=job.channel.startsWith('room/');
      select(job.members[0].id,shared,shared?job.channel.slice(5):'',job.id);
      const editor=body.querySelector<HTMLTextAreaElement>('[data-city-draft]');
      const detail=editor?.closest('details');
      if(detail)detail.open=true;
      editor?.focus();
    }));
    return el;
  }
  function showThread(){
    thread.replaceChildren(...team.jobs.filter(j=>j.channel===channel()).map(jobCard));
  }
  function inbox(){
    const people=directory();
    if(!people.has(person))person=people.keys().next().value??'';
    const m=people.get(person);
    if(!m)return;
    const choose=h('select',{attrs:{'aria-label':tr('Agente')}});
    for(const item of people.values())choose.add(new Option(item.name+' · '+item.role,item.id));
    choose.value=person;choose.onchange=()=>select(choose.value,group,threadSite);
    const room=places.get(threadSite||place)??tr('Cidade Qubit');
    const controls=h('div',{class:'crew-tabs'},btn(tr('Conversa privada'),()=>select(person)),btn('# '+room,()=>select(person,true,threadSite)));
    controls.children[group?1:0].setAttribute('aria-pressed','true');
    if(!group){
      const worker=current().find(a=>actorKey(a)===person);
      const here=scene().some(a=>actorKey(a)===person);
      const actor=portraits.get(m.id);
      const area=actor&&routes().find(([id])=>id===locations()[actor.id]);
      const where=[places.get(m.office??(here?place:''))??(worker?'Office':'City'),area?.[1]].filter(Boolean).join(' · ');
      const profile=identity(m,portraits.get(m.id),team,where,!!worker,title,()=>{
        if(worker&&ctx.terminals?.available)ctx.terminals.open(worker.id);
        else showPanel('terminal');
      },()=>{
        const editor=body.querySelector<HTMLTextAreaElement>('[data-city-draft]');
        const detail=editor?.closest('details');
        if(detail)detail.open=true;
        editor?.focus();
      });
      if(here&&actor){
        const follow=btn('Follow',()=>{
          city.dispatchEvent(new CustomEvent('venue-track',{detail:actor.id}));
          if(ctx.isNarrow())toggle(false);
        });
        follow.prepend(cityBadge('route'));
        const center=btn('Center',()=>city.dispatchEvent(new CustomEvent('venue-center',{detail:actor.id})));
        profile.querySelector('.crew-actions')?.prepend(follow,center);
        profile.classList.add('can-follow');
      }
      body.append(profile);
    }
    body.append(controls,choose,settings(m));
    if(!group){
      const worker=current().find(a=>actorKey(a)===person);
      if(worker){
        const actions=h('div',{class:'crew-tabs'},btn(tr('Abrir agente'),()=>ctx.select({type:'agent',id:worker.id},{focus:true})));

        body.append(actions);
        const box=h('details',{},h('summary',{text:tr('Enviar à sessão')+' · '+worker.account}),composer.el);
        box.open=true;
        const prepare=btn(tr('Preparar mensagem'),async()=>{
          try{
            const r=await fetch('/api/city-team',{method:'POST',headers:{'X-City-Workspace':workspaceId,'X-City-Mode':mode?'demo':'live','Content-Type':'application/json'},
              body:JSON.stringify({action:{kind:'preview',profile:m}})});
            if(!r.ok||!box.isConnected||actorKey(worker)!==person)return;
            const source=await r.json();
            const prompt=message.value.trim()+'\n\n'+source.text;
            if(!composer.prepareDraft(worker.id,prompt))
              notice.textContent=tr('Verifique o rascunho existente ou reduza o texto.');
          }catch{notice.textContent=tr('Indisponível agora');}
        });
        box.append(prepare);
        native.replaceChildren(box);
        composer.render(worker);
        body.append(native);
        if(worker.provider==='qubit'&&!worker.qubitSession){
          queue.bind(worker.id);
          body.append(queue.el);
          const draft=pendingDraft.get(worker.id);
          if(draft){
            if(composer.prepareDraft(worker.id,draft))pendingDraft.delete(worker.id);
            else {
              const copy=h('textarea',{attrs:{readonly:true,rows:4}});
              copy.value=draft;
              body.append(label(tr('Verifique o rascunho existente ou reduza o texto.')),copy,
                btn(tr('Preparar mensagem'),()=>render()));
            }
          }
        }
      }
    }
    const add=h('select',{attrs:{multiple:true,size:4,'aria-label':tr('Participantes')}});
    if(group) {
      for(const p of people.values())if(p.id!==person)add.add(new Option(p.name+' · '+p.role,p.id));
      body.append(h('details',{},h('summary',{text:tr('Convidar até 3 pessoas')}),add));
    }
    const target=channel();
    if(prior){
      const source=team.jobs.find(j=>j.id===prior&&j.channel===target);
      if(source)body.append(h('small',{text:'Follow-up · '+source.brief.slice(0,100)}));
      else prior='';
    }
    const message=h('textarea',{attrs:{rows:3,maxlength:6000,placeholder:tr('Mensagem')}});
    message.dataset.cityDraft=group?'# '+room:m.name+' · '+m.role;
    message.value=drafts.get(target)??'';
    message.oninput=()=>{drafts.set(target,message.value);};
    const tool=h('select',{attrs:{'aria-label':tr('Inspecionar repositório')}});
    tool.add(new Option(tr('Sem ferramentas'),''));
    tool.add(new Option('Git · status','git'));
    tool.add(new Option('Git · ls-files','files'));
    tool.add(new Option('Git · diff --stat','changes'));
    const route=h('select',{attrs:{'aria-label':tr('Trabalhador local')}});
    route.add(new Option('Strata','direct'));
    route.add(new Option('Qubit CLI · Strata','qubit'));
    route.add(new Option('Codex CLI · Strata','codex'));
    const provider=providerPanel(route,tool,!!team.guest,group);
    const handoff=h('details',{},h('summary',{text:tr('Ferramentas locais')}));
    const desktop=async(target:'terminal'|'vscode'|'browser'|'qubit-cli'|'codex'|'opencode'|'claude-code')=>{
      if(target==='vscode'&&!message.value.trim())return message.focus();
      try{
        const r=await fetch('/api/city-team',{method:'POST',headers:{'X-City-Workspace':workspaceId,'X-City-Mode':mode?'demo':'live','Content-Type':'application/json'},
          body:JSON.stringify({action:{kind:'desktop',target,draft:target==='vscode'?message.value:undefined}})});
        if(!r.ok)throw Error();
      }catch{notice.textContent=tr('Indisponível agora');}
    };
    const drag=h('button',{type:'button',text:tr('Arraste a mensagem para outro aplicativo'),attrs:{draggable:'true'}});
    drag.ondragstart=e=>{
      if(!message.value.trim()||!e.dataTransfer){e.preventDefault();return;}
      e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData('text/plain',message.value);
    };
    handoff.append(drag);
    if(!team.guest&&!mode)handoff.append(btn(tr('Abrir navegador conectado'),()=>void desktop('browser')),btn(tr('Abrir terminal do sistema'),()=>void desktop('terminal')),
      btn(tr('Abrir Qubit CLI'),()=>void desktop('qubit-cli')),btn(tr('Abrir Codex'),()=>void desktop('codex')),
      btn(tr('Abrir OpenCode'),()=>void desktop('opencode')),btn(tr('Abrir Claude Code'),()=>void desktop('claude-code')),
      btn(tr('Abrir rascunho no VS Code'),()=>void desktop('vscode')));
    const file=h('input',{attrs:{type:'file',accept:'.txt,.md,.csv,.json,.ts,.js,.py,.log','aria-label':tr('Anexar texto')}});
    file.onchange=async()=>{
      const f=file.files?.[0];
      if(!f)return;
      if(f.size>24000){notice.textContent=tr('Confira os campos');return;}
      const text=message.value+'\n'+f.name+'\n'+await f.text();
      if(text.length>6000||text.includes('\0')){notice.textContent=tr('Confira os campos');return;}
      message.value=text;drafts.set(target,text);
    };
    handoff.append(file,btn(tr('Copiar mensagem'),async()=>{
      try{await navigator.clipboard.writeText(message.value);}catch{message.select();}
    }));
    if(typeof navigator.share==='function')handoff.append(btn(tr('Compartilhar'),()=>{void navigator.share({text:message.value}).catch(()=>{});}));
    const send=()=>{
      if(!message.value.trim()||busy)return;
      const members=[m,...Array.from(add.selectedOptions,o=>people.get(o.value)!)];
      if(members.length>4){notice.textContent=tr('Convidar até 3 pessoas');return;}
      void request({kind:'run',members,...provider.permissions(),brief:message.value.trim(),channel:target,parent:prior||undefined,approved:true});
    };
    message.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();send();}};
    const submit=btn(tr('Enviar')+' · Strata',send);
    route.onchange=()=>{submit.textContent=tr('Enviar')+' · '+route.selectedOptions[0].text;};
    const local=h('details',{},h('summary',{text:tr('Trabalhador local')+' · $0'}));
    local.open=true;
    body.append(local);
    local.append(provider.el,message,handoff,
      voiceDraft(city,()=>workspaceId+target,h('textarea',{attrs:{rows:2}}),v=>{
        message.value+=(message.value?' ':'')+v;drafts.set(target,message.value);message.focus();
      }),submit,thread);
    if(!group&&!team.guest&&m.role==='CEO'&&m.office==='island'){
      const discuss=btn('Prepare a shared council brief',()=>{
        drafts.set('executive',message.value);
        tab='executive';toggle(true);
        body.querySelector('textarea')?.focus();
      });
      local.insertBefore(discuss,thread);
    }
    showThread();
  }
  const prepare=(id:string,text:string)=>{
        const key='dm/'+id;
        const prior=drafts.get(key);
        const combined=prior?prior+'\n\n'+text:text;
        if(combined.length>6000){notice.textContent='Shorten your existing draft before adding this source.';return;}
        drafts.set(key,combined);
        select(id);
        const editor=body.querySelector<HTMLTextAreaElement>('[data-city-draft]');
        const detail=editor?.closest('details');
        if(detail)detail.open=true;
        editor?.focus();
    };

  let storyKey='',story:ReturnType<typeof casePanel>|undefined;
  function roomStory(){
    const world=city.querySelector<HTMLElement>('.venue-world');
    const canvas=world?.querySelector<HTMLCanvasElement>('canvas.town-native');
    const scope=(ctx.store.snapshot?.meta.demo?'demo':'live')+workspaceId;
    const members=scene().map(member);
    const rosterKey=members.map(m=>m.id).sort().join(',');
    const key=briefing(place)&&canvas?scope+'/'+place+'/'+rosterKey:'';
    if(key===storyKey)return;
    story?.dispose();story=undefined;storyKey=key;
    if(!key||!world||!canvas)return;
    story=casePanel(place,places.get(place)??place,scope,members,prepare,canvas);
    // Awareness cases live in the room's real speech bubbles. The old bottom
    // card exposed manual scene controls and made every building look like a
    // separate page. Keep the engine mounted headlessly so it can continue to
    // drive real occupants without rendering that panel.
    story.card.hidden=true;
    story.card.setAttribute('aria-hidden','true');
  }
  function render(){
    roomStory();
    const demo=!!ctx.store.snapshot?.meta.demo;
    if(!demo&&tab==='paper')tab='reports';
    marker.textContent=demo?'Demo':'Workspace';
    const dirKey=JSON.stringify([place,team.version,team.guest,workspaceId]);
    if(directoryKey!==dirKey){
      directoryKey=dirKey;
      const scroll=directoryBody.scrollTop;
      directoryBody.replaceChildren(operations());
      if(place)directoryBody.append(btn(tr('Mesas de trabalho'),openDesks));
      collaboration();buildings();
      directoryBody.scrollTop=scroll;
    }
    const panels=[['buildings',tr('Edifícios')],['people',tr('Pessoas')],['inbox',tr('Caixa de entrada')],['tasks',tr('Tarefas')],['library','Library'],...(!team.guest&&!ctx.store.mock?[['runtime','Qubit'],['mansion','Mansion'],['reports','Reports'],['saas','SaaS'],['store','Store'],['workspace','Settings'],...(demo?[['paper','Paper']]:[])]:[])];
    tabs.replaceChildren();
    for(const [id,name] of panels){
      const b=btn(name,()=>{opener=b;showPanel(id);});
      b.dataset.panel=id;
      if(id!=='buildings')b.setAttribute('aria-controls','city-sheet');
      b.title=name;
      b.prepend(cityBadge(id));b.setAttribute('aria-pressed',String(tab===id));tabs.append(b);
    }
    if(tab==='buildings'){showSheet(false);return;}
    if(tab==='inbox'&&!directory().has(person))person=directory().keys().next().value??'';
    const who=tab==='terminal'||tab==='inbox'?directory().get(person):undefined;
    const name=tab==='executive'?'CEO · Council & dispatch':tab==='terminal'?'Terminal · '+(who?.name??'Visitor'):tab==='inbox'&&!group&&who?'Agent · '+who.name:panels.find(x=>x[0]===tab)?.[1]??tab;
    const nextKey=[tab,who?.id,group,council,workspaceId,tab==='library'?team.version:''].join('/');
    const switched=drawerKey!==nextKey||sheet.hidden;
    const retain=drawerKey===nextKey&&['reports','saas','store','workspace','paper','terminal','library'].includes(tab)&&body.childElementCount>0;
    drawerKey=nextKey;
    showSheet(true);sheet.dataset.panel=tab;sheet.setAttribute('aria-label',name);
    const close=btn('×',()=>{tab='buildings';closePanel();});
    close.setAttribute('aria-label','Close panel');
    const expand=btn('⛶',()=>{sheet.classList.toggle('is-wide');expand.setAttribute('aria-pressed',String(sheet.classList.contains('is-wide')));});
    expand.setAttribute('aria-label','Expand panel');expand.setAttribute('aria-pressed',String(sheet.classList.contains('is-wide')));
    const back=btn('‹',closePanel);back.setAttribute('aria-label','Back to agent');
    heading.replaceChildren(...(tab==='terminal'?[back]:[]),cityBadge(tab),label(name),expand,close);
    if(switched){
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
        sheet.animate([{opacity:.25,transform:'translateX(12px)'},{opacity:1,transform:'translateX(0)'}],{duration:160,easing:'cubic-bezier(.2,.8,.2,1)'});
      sheet.focus({preventScroll:true});
    }
    if(retain){if(tab==='terminal')terminal?.refresh();return;}
    terminal=undefined;queue.bind(null);body.replaceChildren();
    if(switched)body.scrollTop=0;
    if(tab==='executive'){executive();return;}
    if(tab==='library'){
      body.append(library(team,[...directory().values()],prepare,async(query,channel)=>{
        const r=await fetch('/api/city-team',{method:'POST',headers:{'X-City-Workspace':workspaceId,'X-City-Mode':mode?'demo':'live','Content-Type':'application/json'},
          body:JSON.stringify({version:team.version,action:{kind:'semantic',query,channel}})});
        if(!r.ok)throw Error();
        return r.json();
      }));return;
    }
    if(tab==='terminal'&&who){
      terminal=visitorConsole(who,()=>team,drafts,request,title);
      body.append(terminal.el);terminal.refresh(true);terminal.input.focus({preventScroll:true});return;
    }
    if(['reports','saas','store','paper','workspace'].includes(tab)&&!team.guest&&!ctx.store.mock)operationsInbox(body,workspaceId,tab,demo);
    if(tab==='mansion'&&!team.guest&&!ctx.store.mock)mansion(body,workspaceId,rooms,place,council,demo);
    if(tab==='runtime')void showRuntime(body,workspaceId,(id,draft)=>{
      const worker=current().find(a=>a.id===id&&a.provider==='qubit'&&!a.qubitSession);
      if(!worker){notice.textContent=tr('Indisponível agora');return;}
      if(draft)pendingDraft.set(id,draft);
      select(actorKey(worker));
    });

    if(tab==='tasks'){objective();routines();}
    if(tab==='people')listPeople();
    if(tab==='inbox')inbox();
    if(tab==='tasks' && !team.jobs.length)body.append(label(tr('Nenhum resultado')));
    if(tab==='tasks')for(const job of team.jobs){
      const id=job.channel.slice(5);
      body.append(btn((job.channel.startsWith('dm/')?'':('# '+(places.get(id)??tr('Cidade Qubit'))+' · '))+job.members.map(m=>m.name).join(', '),()=>{
        const shared=job.channel.startsWith('room/');
        select(job.members[0].id,shared,shared?id:'');
      }),jobCard(job));
    }
  }
  const badge=h('span');badge.innerHTML=ICONS.city;
  aside.append(h('div',{class:'crew-title'},badge,label(tr('Cidade Qubit')),marker,btn('×',()=>toggle(false))),tabs,notice,directoryBody,sheet);
  root.append(aside,launch);
  function useObject(e:Event){
    const {action,room}=(e as CustomEvent<{action:VenueAction;room:string}>).detail;
    if(!place||!routes().some(([id])=>id===room))return;
    if(action==='inbox'){
      const at=locations();
      const host=scene().find(a=>at[a.id]===room)??scene()[0];
      select(host?actorKey(host):person,true);
      return;
    }
    if(action==='meeting'||action==='reports'){
      if(team.guest||ctx.store.mock){notice.textContent=tr('Indisponível agora');toggle(true);return;}
    }
    council=action==='meeting';
    tab=council?'executive':action;
    toggle(true);
    const id=room.split('/job/')[1]?.split('/')[0];
    const record=id&&Array.from(body.querySelectorAll<HTMLElement>('[data-job]')).find(el=>el.dataset.job===id);
    if(record){record.scrollIntoView({block:'nearest'});record.focus({preventScroll:true});}
  }
  city.addEventListener('venue-object',useObject);
  function openMember(e:Event){select((e as CustomEvent<string>).detail);}
  city.addEventListener('team-member',openMember);
  function openInbox(){threadSite='';prior='';group=true;tab='inbox';toggle(true);}
  city.addEventListener('team-inbox',openInbox);
  // The scene can still hold a pre-edit guest until its next movement tick.
  // Refresh only mounted faces, preserving draft text, focus and scroll.
  const offFaces=ctx.store.on('snapshot',()=>{
    if(!city.open)return;
    for(const panel of [left,aside]){
      if(!panel.hidden)refreshCrewFaces(panel,id=>ctx.agent(id));
    }
  });
  let poll=0;
  const timer=setInterval(()=>{
    if(!city.open || document.hidden)return;
    refreshLeft();
    if(team.jobs.some(j=>j.state==='working')||(++poll%3===0&&!body.querySelector('input:focus,textarea:focus,select:focus'))) void request();
    if(ctx.store.snapshot){
      if(mode!==ctx.store.snapshot.meta.demo){mode=ctx.store.snapshot.meta.demo;changeWorkspace();}
    }
    if(composer.el.isConnected)composer.render(current().find(a=>actorKey(a)===person));
  },1300);
  const focus=()=>{
    if(!city.open)return;
    const pending=team.jobs.find(j=>j.board?.status==='pending'&&j.state==='ready'&&
      (tab==='tasks'||tab==='inbox'&&j.channel===channel()));
    void request(pending&&!team.guest&&!reviewExpired(pending)?{kind:'sync',id:pending.id}:undefined);
  };
  window.addEventListener('focus',focus);
  void request();
  toggle(!ctx.isNarrow() && window.innerWidth>=1160);
  return {
    select, assigned,
    placement(a:AgentInfo){return assigned.get(actorKey(a))?.office;},
    agents(id:string){return current().filter(a=>assigned.get(actorKey(a))?.office===id);},
    floorTools(el:HTMLElement){aside.insertBefore(el,directoryBody);},
    assistant(meeting=false){council=meeting;tab=team.guest||ctx.store.mock?'people':meeting?'executive':'inbox';toggle(true);},
    people(){tab='people';toggle(true);},
    profile(m:Member){
      const actor=portraits.get(m.id);
      if(actor)return actor;
      const [,id,index]=m.id.split('/');
      if(m.id.startsWith('venue-host/')&&Object.hasOwn(exhibits,id)&&/^[012]$/.test(index))return venueStaff(id,Number(index),m.name);
      return locals.find(a=>a.id===m.id)??{...localProfile(m.name,0),id:m.id};
    },
    shared(){select(scene().map(a=>actorKey(a))[0]??person,true);},
    room(id:string,visible:boolean){
      if(id!==place){threadSite='';prior='';query='';}
      place=id;syncTeam();roomStory();
      left.hidden=!id||!visible;
      sidebar?.classList.toggle('crew-room-open',!left.hidden);
      signature='';
      if(visible)refreshLeft();
      aside.hidden=!visible||!root.classList.contains('city-team-open');
      if(aside.hidden)queue.bind(null);
      launch.hidden=!visible||!aside.hidden;
      if(!aside.hidden)render();
    },
    destroy(){
      offFaces();
      story?.dispose();
      city.removeEventListener('venue-object',useObject);
      city.removeEventListener('team-member',openMember);
      city.removeEventListener('team-inbox',openInbox);
      window.removeEventListener('keydown',escape,true);window.removeEventListener('focus',focus);clearInterval(timer);queue.bind(null);composer.render(undefined);aside.remove();launch.remove();left.remove();
      alertSize.disconnect();
      sidebar?.classList.remove('crew-room-open');
      root.classList.remove('city-team-open');
    }
  };
}
