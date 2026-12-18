import {briefing} from '../../world/layout/briefings';
import {h} from '../dom';
import {districtView,cityBadge} from './city-badges';
import type {Member} from '../../../../shared/city-team';

export function casePanel(site:string,name:string,workspace:string,people:Member[],draft:(id:string,text:string)=>void){
  const card=h('section',{class:'crew-case'});
  const data=briefing(site);
  if(!data)return h('p',{text:'Visit a building to review its case.'});
  const key='city.case.v1.'+workspace+'.'+site;
  const {incident,clue,topic,options,safe}=data;
  const control=(text:string,go:()=>void)=>h('button',{type:'button',text,on:{click:go}});
  const heading=h('div',{class:'case-cover'},districtView(site),h('strong',{text:name}),h('small',{text:'18+  /  FICTIONAL EXERCISE'}));
  const content=h('div',{class:'case-body',attrs:{'aria-live':'polite'}});
  const note=h('small',{role:'status'});
  const topics={labor:'Coercion and exploitation',custody:'Abuse of authority',fraud:'Financial coercion',privacy:'Image abuse and privacy',violence:'Violence and intimidation'};
  card.append(heading,h('h3',{text:topics[topic]}),content,note);
  let progress='';
  try{progress=localStorage.getItem(key)??'';}catch{/* session only */}
  function save(value:string){
    progress=value;
    try{localStorage.setItem(key,value);}catch{note.textContent='Progress lasts only while this panel stays open.';}
    draw();
    content.querySelector('button')?.focus();
  }
  function draw(){
    const reveal=progress!=='start';
    const chosen=progress==='0'||progress==='1';
    const stages=h('ol',{class:'case-steps'},...['Incident','Evidence','Review'].map((text,i)=>h('li',{text,attrs:{'aria-current':(chosen?2:reveal?1:0)===i?'step':'false'}})));
    content.replaceChildren(stages,h('p',{text:incident}));
    if(!reveal){
      content.append(control('Examine witness account',()=>save('evidence')));
      return;
    }
    const witness=people.find(m=>m.id==='venue-host/'+site+'/1');
    content.append(h('blockquote',{},h('strong',{text:witness?witness.name+' · '+witness.role:'Witness account'}),h('p',{text:clue})));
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
      const reviewer=people.find(m=>m.id==='venue-host/'+site+'/2');
      if(reviewer)who.value=reviewer.id;
      const button=control('Draft private debrief',()=>draft(who.value,
        'University training exercise, fictional adults at '+name+'. '+incident+' Witness account: '+clue+' My choice: '+options[safe]+'. Evaluate the risks, missing evidence and a safer response. Do not send reports or contact anyone.'));
      button.prepend(cityBadge('inbox'));
      content.append(who,button,h('small',{text:'Review the draft before sending. No automatic dispatch.'}));
    }
    content.append(control('Start again',()=>save('start')));
  }
  content.append(h('p',{text:'For adults. Contains descriptions of abuse, sexual coercion or violence. You can close the exercise at any time.'}),
    control(progress?'Resume exercise':'Start exercise',()=>save(progress||'start')));
  return card;
}
