import type {CityRuntime} from '../../../../shared/city-runtime';
import {h} from '../dom';

const line=(text:string)=>h('div',{text});
const state=(on:boolean)=>on?'on':'off';
export async function showRuntime(root:HTMLElement,workspace:string,open:(id:string,draft:string)=>void){
  const panel=h('div',{class:'crew-runtime',text:'Reading Qubit…'});
  root.append(panel);
  try{
    const response=await fetch('/api/city-team',{method:'POST',headers:{'X-City-Workspace':workspace,'Content-Type':'application/json'},
      body:JSON.stringify({action:{kind:'runtime'}})});
    if(!response.ok)throw Error();
    const r:CityRuntime=await response.json();
    if(!panel.isConnected)return;
    const servers=r.mcp.filter(s=>s.invocable&&s.enabled);
    panel.replaceChildren(h('strong',{text:'Qubit · '+r.profile}),
      line('Autowork '+state(r.autowork)+' · dispatch '+state(r.dispatch)+' · '+r.interval+'s'),
      line(r.unassigned+' unassigned tasks · '+r.unsettled+' unsettled receipts'));
    if(r.unsettled)panel.append(line('Review receipts before running work.'));
    const inventory=h('details',{},h('summary',{text:servers.length+'/'+r.mcp.length+' MCP servers invocable · '+r.plugins.length+' handlers'}),
      ...r.mcp.map(s=>line(s.name+' · '+(!s.enabled?'disabled':s.invocable?'invocable':'unavailable'))),
      line('Plugin stop '+state(r.stopped)+' · external runtime '+r.external),...r.plugins.map(line));
    const skill=h('select',{attrs:{'aria-label':'Qubit skill'}});
    skill.add(new Option('Choose a skill ('+r.skills.length+')',''));
    for(const id of r.skills)skill.add(new Option(id,id));
    const tool=h('select',{attrs:{'aria-label':'Requested capability'}});
    tool.add(new Option('No requested tool',''));
    for(const s of servers)tool.add(new Option('MCP · '+s.name,'MCP server '+s.name));
    if(!r.stopped)for(const id of r.plugins)tool.add(new Option('Plugin · '+id,'plugin '+id));
    const task=h('textarea',{attrs:{rows:3,maxlength:3000,placeholder:'Describe the task and expected result'}});
    panel.append(inventory,line('Profile inventory. Each agent still needs permission. Choose a seat to review your draft.'),skill,tool,task);
    for(const s of r.seats){
      const lead=r.seats.find(x=>x.id===s.supervisor_id);
      const button=h('button',{type:'button',text:s.slug+' · '+s.seat_type+' · '+s.open+' open'+(lead?' → '+lead.slug:'')});
      button.disabled=s.status!=='active';
      button.onclick=()=>{
        const draft=[task.value.trim(),skill.value&&'Use Qubit skill '+skill.value+' if authorized.',
          tool.value&&'Request '+tool.value+' only if permitted. Report any missing access.'].filter(Boolean).join('\n');
        open('qubit:'+r.profile+':'+s.id,draft);
      };
      const info=h('details',{},h('summary',{text:'Seat #'+s.id+' · '+(s.room||'No assigned room')}),
        line((s.provider??'Unknown provider')+' / '+(s.model??'Unknown model')),
        line('Supervisor · '+(lead?.slug??'Owner')+' · '+(s.autonomy||'Policy unknown')),
        line('Daily turns · '+(s.turnLimit==null?'No turn cap':s.turnsUsed+' / '+s.turnLimit)),
        line('Budget · '+(r.caps?Object.entries(r.caps).map(([k,v])=>k+' '+(v?v+'¢':'uncapped')).join(' · '):'Unavailable')),
        line('Capabilities · '+(s.status==='active'?'Task assignment and run requests':'Inactive')+
          (r.seats.some(x=>x.supervisor_id===s.id)?' · supervisor review':'')));
      panel.append(button,info);
    }
  }catch{panel.textContent='Qubit inventory unavailable. Check the local profile and owner connection.';}
}
