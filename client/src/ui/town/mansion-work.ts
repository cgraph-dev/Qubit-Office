import {h} from '../dom';

type Rule={time:string;zone:string;missed:'skip'|'once';count:number};
type Plan={goal:string;worker:number;reviewer:number;checks:string[];steps:string[];cost:number;
  hours?:number;repeat?:Rule;stopOn?:string[]};
type Text={author:string;text:string;run?:string};
type Minutes={agenda:string;project:string;participants:Record<string,number>;sources:string;thread:Text[];
  decision:string;dissent:Text[];questions:Text[]};
type Card={task:number;owner:number;reviewer:number;due:number;scope:Plan;status:string;receipt:string;
  review_receipt:string;cost:number|null;review_cost:number|null;run_id:string;review_run:string;
  review_note:string;released:number;artifact:string};
export type Operations={plan:Plan;board?:Card[];minutes?:Minutes[];heartbeat?:number;retryAt?:number;
  schedule?:{rule:Rule;left:number;next:number;paused:boolean}};
const line=(text:string)=>h('div',{text});
const when=(ts:number)=>new Date(ts*1000).toLocaleString();
const field=(name:string,el:HTMLElement)=>h('label',{},h('span',{text:name}),el);
const toggle=(checked:boolean)=>{const el=h('input',{attrs:{type:'checkbox'}});el.checked=checked;return el;};
function scheduleLine(rule:Rule){
  return 'Daily at '+rule.time+' · '+rule.zone+' · '+(rule.missed==='once'?'catch up once':'skip after five minutes');
}

export function workOptions(){
  const editor=toggle(true),analyst=toggle(true);
  const sources=h('textarea',{attrs:{rows:2,maxlength:4000,placeholder:'Source titles, links or quoted evidence'}});
  const file=h('input',{attrs:{type:'file',accept:'.txt,.md'}});
  file.onchange=async()=>{
    const f=file.files?.[0];
    if(!f)return;
    const value=f.size<16000?sources.value+'\n'+f.name+'\n'+await f.text():'';
    if(!value||value.length>4000){file.value='';file.setCustomValidity('Use at most 4,000 characters');file.reportValidity();return;}
    file.setCustomValidity('');sources.value=value.trim();
  };
  const meeting=h('div',{class:'mansion-flow'},line('The supervisor chairs. Invite one or both specialists.'),
    field('Editor · writing',editor),field('Analyst · evidence',analyst),field('References · text only',sources),file);
  const hours=h('input',{attrs:{type:'number',min:1,max:720,value:24}});
  const repeat=toggle(false);
  const at=h('input',{attrs:{type:'time',value:'09:00'}});
  const zone=h('input',{attrs:{value:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'}});
  const missed=h('select');
  missed.add(new Option('Skip if over five minutes late','skip'));
  missed.add(new Option('Catch up once','once'));
  const count=h('input',{attrs:{type:'number',min:1,max:30,value:1}});
  const times=h('div',{class:'mansion-flow',hidden:true},field('Local time',at),field('Time zone',zone),
    field('If missed',missed),field('Additional runs · 1–30',count),
    line('Each repeat waits for the prior review and owner release. Revisions cancel future runs.'));
  repeat.onchange=()=>{times.hidden=!repeat.checked;};
  const policy=h('details',{},h('summary',{text:'Deadline and schedule'}),field('Hours per delivery',hours),
    field('Repeat after the first delivery',repeat),times);
  const el=h('div',{class:'mansion-flow'},meeting,policy);
  return {el,show(mode:string,plan?:Plan){
    el.hidden=mode==='chat'||!mode;meeting.hidden=mode!=='council';
    if(plan){
      hours.value=String(plan.hours??24);repeat.checked=!!plan.repeat;times.hidden=!repeat.checked;
      if(plan.repeat){
        at.value=plan.repeat.time;zone.value=plan.repeat.zone;missed.value=plan.repeat.missed;
        count.value=String(plan.repeat.count);
      }
    }
  },payload(mode:string){
    return {hours:hours.valueAsNumber,repeat:repeat.checked?{time:at.value,zone:zone.value.trim(),
      missed:missed.value,count:count.valueAsNumber}:null,
      ...(mode==='council'?{guests:[...(editor.checked?['editor']:[]),...(analyst.checked?['analyst']:[])],
        sources:sources.value.trim()}: {})};
  }};
}

export function terms(plan:Plan){
  return line('Due '+(plan.hours??24)+' h after assignment · $0 limit per delivery · '+
    (plan.repeat?scheduleLine(plan.repeat)+' · '+plan.repeat.count+' additional runs':'One delivery'));
}

export function workHistory(s:Operations){
  const board=h('details',{},h('summary',{text:'Task board · '+(s.board?.length??0)}));
  for(const c of s.board??[]){
    const receipt=(id:string,status:string,cost:number|null)=>id?
      id+' · '+(status||'unknown')+' · '+(cost==null?'cost unknown':cost+'¢'):'Awaiting run';
    board.append(h('article',{},h('strong',{text:'#'+c.task+' · '+(c.released?'Released':c.status)}),
      line(c.scope.goal),line('Owner #'+c.owner+' → reviewer #'+c.reviewer),
      line('Due '+when(c.due)+' · limit '+c.scope.cost+'¢'),line(c.scope.checks.join(' · ')),
      line('1. Write · '+receipt(c.run_id,c.receipt,c.cost)),
      line('2. Review after writing · '+receipt(c.review_run,c.review_receipt,c.review_cost)),
      line(c.review_note||'3. Release requires a passing review'),line(c.artifact||'')));
  }
  const archive=h('details',{},h('summary',{text:'Meeting minutes · '+(s.minutes?.length??0)}));
  for(const m of s.minutes??[]){
    const attributed=(items:Text[])=>items.map(t=>line(t.author+' · '+t.text+(t.run?' · '+t.run:'')));
    archive.append(h('details',{},h('summary',{text:m.agenda}),line(Object.entries(m.participants).map(([k,v])=>k+' #'+v).join(' · ')),
      line('Sources · '+(m.sources||'None attached')),line('Decision · '+m.decision),
      line('Dissent'),...(m.dissent.length?attributed(m.dissent):[line('See transcript')]),
      line('Open questions'),...(m.questions.length?attributed(m.questions):[line('See transcript')]),
      h('details',{},h('summary',{text:'Transcript'}),...attributed(m.thread))));
  }
  const info=h('div',{class:'mansion-flow'},board,archive);
  if(s.schedule)info.append(line(scheduleLine(s.schedule.rule)),line((s.schedule.paused?'Suspended':'Next · '+when(s.schedule.next))+
    ' · '+s.schedule.left+' remaining'));
  if(s.retryAt)info.append(line('Connection retry · '+when(s.retryAt)));
  if(s.heartbeat)info.append(h('small',{text:'Worker heartbeat · '+when(s.heartbeat)}));
  return info;
}
