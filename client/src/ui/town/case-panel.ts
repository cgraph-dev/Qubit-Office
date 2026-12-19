import {SAY_FONT,SAY_MAX_W} from '../../world/render/officeBubble';
import {briefing} from '../../world/layout/briefings';
import {h} from '../dom';
import {districtView,cityBadge} from './city-badges';
import type {Member} from '../../../../shared/city-team';

export function casePanel(site:string,name:string,workspace:string,people:Member[],draft:(id:string,text:string)=>void,canvas:HTMLCanvasElement){
  const card=h('section',{class:'crew-case'});
  const data=briefing(site);
  if(!data)throw Error('Missing venue briefing');
  const key='city.case.v1.'+workspace+'.'+site;
  const {incident,clue,topic,options,safe}=data;
  const control=(text:string,go:()=>void)=>h('button',{type:'button',text,on:{click:go}});
  const heading=h('div',{class:'case-cover'},districtView(site),h('strong',{text:name}),h('small',{text:'18+  /  FICTIONAL EXERCISE'}));
  const content=h('div',{class:'case-body',attrs:{'aria-live':'polite'}});
  const note=h('small',{role:'status'});
  const topics={labor:'Coercion and exploitation',custody:'Abuse of authority',fraud:'Financial coercion',privacy:'Image abuse and privacy',violence:'Violence and intimidation'};
  card.dataset.site=site;
  const fold=control('Minimize',()=>{
    const folded=card.classList.toggle('folded');
    fold.textContent=folded?'Show dialogue':'Minimize';
    fold.setAttribute('aria-expanded',String(!folded));
    if(folded)delete canvas.dataset.caseLine;
    else narrate();
  });
  fold.setAttribute('aria-expanded','true');
  heading.append(h('strong',{text:topics[topic]}),fold);
  card.append(heading,content,note);
  let progress='';
  let cycle=0;
  try{
    progress=localStorage.getItem(key)??'';
    cycle=Number(localStorage.getItem(key+'.cycle')??0)||0;
  }catch{/* session only */}
  let tick=0;
  let activityTick=0;
  let activityCursor=0;
  let voice:string[]=[];
  let cursor=0;
  const activityLine=(actor:Member, index:number)=>{
    const skill=(actor.skills[index%Math.max(1,actor.skills.length)]??'').toLowerCase();
    if(skill.includes('review')||skill.includes('quality'))return 'Reviewing the evidence queue and recording the next check.';
    if(skill.includes('client')||skill.includes('relations'))return 'Preparing a private visitor check-in and routing the follow-up.';
    if(skill.includes('operations')||skill.includes('dispatch'))return 'Checking room handoffs and assigning the next work item.';
    if(skill.includes('research')||skill.includes('analysis'))return 'Comparing the latest findings before sharing a concise brief.';
    if(skill.includes('design')||skill.includes('creative'))return 'Drafting a new proposal on the work surface.';
    if(skill.includes('code')||skill.includes('technical'))return 'Testing the current build and logging the result.';
    return `${actor.role} is preparing the next work item.`;
  };
  function roomActivity(){
    if(document.hidden||!people.length)return;
    const actor=people[(activityCursor+cycle)%people.length];
    if(!actor)return;
    canvas.dataset.caseActor=actor.id;
    canvas.dataset.caseLine=activityLine(actor,activityCursor+cycle);
    activityCursor++;
  }
  function narrate(){
    if(card.classList.contains('folded')||document.hidden||!voice.length)return;
    const speaker=progress==='start'?0:progress==='evidence'?1:2;
    const actor=people.length ? people[(speaker+cycle)%people.length] : people[0];
    if(actor)canvas.dataset.caseActor=actor.id;
    if(cursor>=voice.length){delete canvas.dataset.caseLine;return;}
    canvas.dataset.caseLine=voice[cursor++];
  }
  function save(value:string){
    progress=value;
    try{
      localStorage.setItem(key,value);
      localStorage.setItem(key+'.cycle',String(cycle));
    }catch{note.textContent='Progress lasts only while this room is open.';}
    draw();
    advance();

  }
  function draw(){
    const reveal=progress!=='start';
    const chosen=progress==='0'||progress==='1';
    delete canvas.dataset.caseLine;
    card.dataset.phase=chosen?'review':reveal?'evidence':'incident';
    const speaker=people.length ? people[cycle%people.length] : people[0];
    const label=speaker?speaker.name+' · '+speaker.role:data!.lead;
    const line=chosen?options[2]:reveal?clue:incident;
    const metrics=document.createElement('canvas').getContext('2d')!;
    metrics.font=SAY_FONT;
    voice=[];
    for(const word of line.split(/\s+/)){
      const longer=voice.at(-1)+' '+word;
      if(!voice.length||metrics.measureText(longer).width>SAY_MAX_W-19)voice.push(word);
      else voice[voice.length-1]=longer;
    }
    cursor=0;narrate();
    const statement=h('div',{class:'case-statement'},h('strong',{text:label}),h('p',{text:incident}));
    content.replaceChildren(statement);
    if(!reveal)return;
    const witness=people[1]??people[0];
    statement.append(h('blockquote',{},h('strong',{text:witness?witness.name+' · '+witness.role:'Witness account'}),h('p',{text:clue})));
    if(!chosen){
      content.append(h('strong',{text:'Which response reduces risk?'}));
      for(const i of [0,1])content.append(control(options[i],()=>save(String(i))));
      return;
    }
    const passed=Number(progress)===safe;
    content.append(h('div',{class:passed?'case-safe':'case-risk'},h('strong',{text:passed?'Lower risk':'Risk of further harm'}),h('p',{text:options[Number(progress)]}),h('p',{text:options[2]})));
    if(!passed)content.append(control('Reconsider response',()=>save('evidence')));
    else if(people.length){
      const who=h('select',{attrs:{'aria-label':'Debrief with'}});
      for(const m of people)who.add(new Option(m.name+' · '+m.role,m.id));
      const reviewer=people[2]??people[0];
      if(reviewer)who.value=reviewer.id;
      const button=control('Draft private debrief',()=>draft(who.value,
        'University training exercise, fictional adults at '+name+'. '+incident+' Witness account: '+clue+' My choice: '+options[safe]+'. Evaluate the risks, missing evidence and a safer response. Do not send reports or contact anyone.'));
      button.prepend(cityBadge('inbox'));
      content.append(who,button,h('small',{text:'Review the draft before sending. No automatic dispatch.'}));
    }
    // Scene progression is automatic. There is deliberately no replay action
    // in the room panel, so the building keeps its live activity loop.
  }
  let advanceTimer=0;
  function advance(){
    clearTimeout(advanceTimer);
    const delay = progress==='start'
      ? Math.max(5000,voice.length*2900)
      : progress==='evidence' ? 11000 : 17000;
    advanceTimer=window.setTimeout(()=>{
      if(document.hidden||card.classList.contains('folded'))return advance();
      if(progress==='start') save('evidence');
      else if(progress==='evidence') save(String(safe));
      else {
        cycle++;
        progress='start';
        try{
          localStorage.setItem(key,'start');
          localStorage.setItem(key+'.cycle',String(cycle));
        }catch{/* session only */}
        draw();
        advance();
      }
    },delay);
  }
  if(!['0','1','evidence'].includes(progress))progress='start';
  draw();advance();
  tick=window.setInterval(narrate,2900);
  roomActivity();
  activityTick=window.setInterval(roomActivity,8500);
  return {card,dispose(){
    clearInterval(tick);clearTimeout(advanceTimer);
    clearInterval(activityTick);
    delete canvas.dataset.caseLine;delete canvas.dataset.caseActor;
    card.remove();
  }};
}
