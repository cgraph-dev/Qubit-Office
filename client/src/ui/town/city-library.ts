import {vaultFiles,previewNote} from '../../../../shared/city-vault';
import {compatibility} from './city-review';
import {h} from '../dom';
import {readEvidence} from '../../../../shared/island-evidence';
import {readTeamSnapshot} from '../../../../shared/island-import';
import {readUsage} from '../../../../shared/island-usage';
import type {Team,Member} from '../../../../shared/city-team';

const button=(text:string,go:()=>void)=>h('button',{text,type:'button',on:{click:go}});
const line=(text:string)=>h('small',{text});

export function library(team:Team,people:Member[],draft:(id:string,text:string)=>void,semantic:(query:string,channel:string)=>Promise<{hits:{id:string;score:number}[];total:number}>){
  const search=h('input',{attrs:{type:'search',placeholder:'Search accepted work, people and receipts','aria-label':'Search library'}});
  const filter=h('select',{attrs:{'aria-label':'Channel'}});
  filter.add(new Option('All visible conversations',''));
  const list=h('div',{class:'library-results'});
  const data=team.jobs.filter(j=>j.state==='accepted'&&!j.withdrawnAt).flatMap(job=>job.outputs.flatMap(out=>out.file?[{job,out,file:out.file}]:[]));
  const channels=new Map(data.map(({job})=>[job.channel,job.channel.startsWith('dm/')?'Private · '+job.members[0]?.name:'# '+job.channel.slice(5)]));
  for(const [id,title] of channels)filter.add(new Option(title,id));
  const metrics=team.jobs.flatMap(j=>j.outputs.flatMap(o=>o.usage?[o.usage]:[]));
  const totals=h('div',{class:'crew-stats'},line(data.length+' files'),line(channels.size+' channels'),line(metrics.length?metrics.reduce((n,u)=>n+u.tokens,0).toLocaleString()+' reported tokens':'Usage unavailable'));
  let generation=0;
  const notice=line('');
  const rank=button('Search by meaning · local',async()=>{
    if(!search.value.trim())return search.focus();
    const id=++generation;
    notice.textContent='Comparing accepted files…';
    rank.disabled=true;
    try{
      const {hits,total}=await semantic(search.value.trim(),filter.value);
      if(id!==generation)return;
      notice.textContent='Ranked '+hits.length+' of '+total+' eligible files by similarity · Nomic';
      draw(new Map(hits.map((hit,i)=>[hit.id,i])));
    }catch{if(id===generation)notice.textContent='Refresh the Library or check local Ollama and nomic-embed-text.';}
    finally{rank.disabled=false;}
  });
  function draw(order?:Map<string,number>){
    const terms=search.value.toLowerCase().split(/\s+/).filter(Boolean);
    list.replaceChildren();
    const key=(d:typeof data[number])=>d.job.id+'/'+d.file.sha256;
    const rows=order?data.filter(d=>order.has(key(d))).sort((a,b)=>order.get(key(a))!-order.get(key(b))!):data;
    for(const {job,out,file} of rows){
      if(filter.value&&filter.value!==job.channel)continue;
      const author=job.members.find(m=>m.id===out.member);
      const text=[author?.name,job.brief,job.review,file.text,file.name,out.receipt,file.sha256].join(' ').toLowerCase();
      if(!order&&!terms.every(q=>text.includes(q)))continue;
      const details=h('details',{},h('summary',{text:file.name}),line((author?.name??'Team')+' · '+channels.get(job.channel)),h('p',{text:job.brief}),
        line('Source · City job '+job.id+' · '+(job.target??'qubit-chat')),line('Audience · '+(job.channel.startsWith('dm/')?'Private conversation':'Shared room')),
        line('Revision · '+file.sha256.slice(0,12)+' · supersedes '+(job.parent??'none')),h('pre',{text:file.text}),line('SHA-256 · '+file.sha256),line('Receipt · '+out.receipt),h('p',{text:job.review??''}));
      const status=line('Checking source…');
      details.append(status);
      details.ontoggle=async()=>{
        if(!details.open||details.dataset.done)return;
        details.dataset.done='1';
        try{
          const files=await vaultFiles(job,job.outputs.indexOf(out));
          status.textContent='File matches recorded hash';
          const group=h('details',{},h('summary',{text:'Linked vault files'}),line('Save all four files together at the vault root. Anyone with access to that folder can read them.'));
          const labels=['Save Markdown note','Save decision','Save Canvas','Save Bases table'];
          let i=0;
          for(const [name,body] of files){
            const save=button(labels[i++],()=>{
              const a=document.createElement('a');
              a.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));
              a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
            });
            group.append(save);
          }
          const picker=h('input',{attrs:{type:'file',accept:'.md','aria-label':'Compare exported note'}});
          const result=h('p',{role:'status'});
          picker.onchange=async()=>{
            const f=picker.files?.[0];
            result.replaceChildren();
            if(!f)return;
            try{
              if(f.size>262144)throw Error();
              const incoming=await f.text();
              if(f!==picker.files?.[0])return;
              result.textContent=previewNote(files,f.name,incoming);
              const accepted=files.get(f.name);
              if(!accepted||!f.name.endsWith('.md')||accepted===incoming)return;
              const editor=h('textarea',{attrs:{rows:'10','aria-label':'Resolved Markdown'}});
              editor.value=incoming;
              result.append(button('Use vault revision',()=>{editor.value=incoming;}),
                button('Use accepted revision',()=>{editor.value=accepted;}),editor,
                button('Save resolved copy',()=>{
                  const link=document.createElement('a');
                  link.href=URL.createObjectURL(new Blob([editor.value],{type:'text/markdown'}));
                  link.download=f.name.replace(/\.md$/,'.resolved.md');
                  link.click();
                  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
                }),line('Local copy only. Editing a copy does not change accepted evidence.'));
            }catch{result.textContent='Cannot read note or larger than 256 KiB.';}
          };
          group.append(line('Compare an exported note locally'),picker,result);
          details.append(group);
        }catch{status.textContent='Unverified or sensitive content. Reuse unavailable.';return;}
        const reference=['Source: city://job/'+job.id+'/'+file.name,'SHA-256: '+file.sha256,'Receipt: '+out.receipt].join('\n');
        const who=h('select',{attrs:{'aria-label':'Draft for'}});
        for(const m of people)if(!job.channel.startsWith('dm/')||job.channel==='dm/'+m.id)who.add(new Option(m.name+' · '+m.role,m.id));
        if(!who.length)return;
        const quote=reference;
        details.append(who,button('Draft follow-up',()=>draft(who.value,'Review the accepted work and identify the next action with evidence.\n'+quote)),
          button('Draft training exercise',()=>draft(who.value,'Teach one skill using this source. Give one scenario, ask a question and wait for my answer before evaluating it.\n'+quote)));
      };
      list.append(details);
    }
    if(!list.childElementCount)list.append(h('p',{text:data.length?'No files match this search.':'Approve a worker deliverable in Tasks to add it here.'}));
  }
  search.oninput=filter.onchange=()=>{generation++;notice.textContent='';draw();};draw();
  const file=h('input',{attrs:{type:'file',accept:'.arec,.md,.json,.yaml,.yml','aria-label':'Preview evidence'}});
  const result=h('pre',{role:'status'});
  file.onchange=async()=>{
    const f=file.files?.[0];result.replaceChildren();
    if(!f)return;
    try{
      if(f.size>262144)throw Error();
      const raw=await f.text();
      const readers=[readEvidence,readTeamSnapshot,readUsage];
      for(const parse of readers){
        try{
          const item=parse(f.name,raw);
          if(file.files?.[0]===f)result.textContent=item.source+'\n'+item.summary;
          return;
        }catch{/* Next supported schema. */}
      }
      throw Error();
    }catch{result.textContent='Unsupported evidence or file exceeds 256 KiB.';}
  };
  return h('section',{class:'crew-library'},totals,search,filter,rank,notice,
    h('details',{},h('summary',{text:'Preview local evidence'}),line('Clipy .arec, AGENTS.md, team snapshots or usage reports. Stays in this panel.'),file,result),compatibility(),list);
}
