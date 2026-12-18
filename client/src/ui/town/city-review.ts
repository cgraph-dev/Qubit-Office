import {h} from '../dom';
import {readEvidence} from '../../../../shared/island-evidence';

export function reviewEvidence(editor:HTMLTextAreaElement){
  const input=h('input',{attrs:{type:'file',accept:'.arec,.md','aria-label':'Choose review evidence'}});
  const preview=h('pre',{role:'status'});
  const append=h('button',{type:'button',text:'Add summary to review'});
  append.disabled=true;
  let summary='';
  input.onchange=async()=>{
    append.disabled=true;summary='';preview.textContent='';
    const f=input.files?.[0];
    if(!f)return;
    try{
      if(f.size>262144)throw Error();
      const entry=readEvidence(f.name,await f.text());
      if(input.files?.[0]!==f)return;
      summary=entry.source+' · '+entry.summary;
      preview.textContent=summary;append.disabled=false;
    }catch{preview.textContent='Choose a valid .arec or AGENTS.md up to 256 KiB.';}
  };
  append.onclick=()=>{
    const combined=[editor.value,summary].filter(Boolean).join('\n');
    if(combined.length>editor.maxLength){preview.textContent='Summary would exceed the review limit.';return;}
    editor.value=combined;append.disabled=true;editor.focus();
  };
  return h('details',{class:'crew-library'},h('summary',{text:'Attach QA evidence'}),h('small',{text:'Preview only. Adding the summary includes it in your review when submitted. No raw files or video are sent.'}),input,preview,append);
}

export function compatibility(){
  const target=h('input',{attrs:{placeholder:'App version, e.g. 1.8.0','aria-label':'Obsidian app version'}});
  const files=h('input',{attrs:{type:'file',multiple:true,accept:'.json','aria-label':'Registry files'}});
  const output=h('small',{role:'status'});
  const version=(v:unknown)=>{
    if(typeof v!=='string'||!/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(v))throw Error();
    return v.split('.').reduce((n,x)=>n*100000+Number(x),0);
  };
  const button=h('button',{type:'button',text:'Check local metadata'});
  button.onclick=async()=>{
    output.textContent='';
    try{
      const current=version(target.value.trim());
      const list=Array.from(files.files??[]);
      const load=async(name:string)=>{
        const matches=list.filter(f=>f.name===name);
        if(matches.length!==1||matches[0].size>8000000)throw Error();
        return JSON.parse(await matches[0].text());
      };
      const manifest=await load('manifest.json');
      const plugins=await load('community-plugins.json');
      const removed=await load('community-plugins-removed.json');
      const id=manifest.id;
      if(typeof id!=='string'||!/^[-a-z0-9_]{1,128}$/i.test(id)||!Array.isArray(plugins)||!Array.isArray(removed))throw Error();
      if(removed.some(r=>r===id||r?.id===id))output.textContent='Removed from the supplied registry. Do not install.';
      else if(!plugins.some(r=>r?.id===id))output.textContent='Unknown plugin in this registry.';
      else if(current<version(manifest.minAppVersion))output.textContent='Incompatible. Requires '+manifest.minAppVersion+' or later.';
      else output.textContent=id+' meets the declared minimum. License and security review still required.';
    }catch{output.textContent='Cannot verify. Provide a three-part app version, a manifest and both registry lists as JSON arrays.';}
  };
  return h('details',{},h('summary',{text:'Obsidian compatibility'}),h('small',{text:'Optional. Select manifest.json, community-plugins.json and community-plugins-removed.json together. Checks local copies only. Nothing is installed.'}),target,files,button,output);
}
