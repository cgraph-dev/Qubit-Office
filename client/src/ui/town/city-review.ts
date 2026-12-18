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

// An attached timeline is untrusted text. Seek only in a video explicitly selected
// on this device. Nothing in the review can supply a URL or start playback.
export function clipViewer(review:string){
  const block=review.split('Clipy · AREC ')[1];
  if(!block)return;
  const moments=Array.from(block.matchAll(/^(\d{2,}):([0-5]\d):([0-5]\d)\.(\d{3})(?= · |$)/gm));
  if(!moments.length)return;
  const input=h('input',{attrs:{type:'file',accept:'video/mp4,video/webm','aria-label':'Local QA video'}});
  const player=h('video',{style:'width:100%',hidden:true});
  player.controls=true;player.muted=true;player.preload='metadata';
  const status=h('small',{role:'status'});
  const buttons=h('div');
  let url='';
  const clear=()=>{
    player.pause();player.removeAttribute('src');player.load();player.hidden=true;
    if(url)URL.revokeObjectURL(url);
    url='';input.value='';buttons.replaceChildren();status.textContent='';
    observer.disconnect();
  };
  const box=h('details',{},h('summary',{text:'Review local video'}),
    h('small',{text:'Choose the matching original video. Verify the source yourself. Closing this viewer releases it without uploading.'}),
    input,player,status,buttons,h('button',{type:'button',text:'Remove video',on:{click:clear}}));
  const observer=new MutationObserver(()=>{if(!box.isConnected)clear()});
  box.ontoggle=()=>{if(!box.open)clear()};
  input.onchange=()=>{
    const file=input.files?.[0];
    clear();
    if(!file||!['video/mp4','video/webm'].includes(file.type))return;
    url=URL.createObjectURL(file);
    observer.observe(document.body,{childList:true,subtree:true});
    player.onloadedmetadata=()=>{
      if(!url||player.currentSrc!==url)return;
      buttons.replaceChildren();
      for(const [label,hours,minutes,seconds,ms] of moments){
        const t=Number(hours)*3600+Number(minutes)*60+Number(seconds)+Number(ms)/1000;
        const seek=h('button',{type:'button',text:label,on:{click:()=>{
          player.pause();player.currentTime=t;status.textContent='Selected '+label;
        }}});
        seek.disabled=!Number.isFinite(t)||t>player.duration;
        buttons.append(seek);
      }
    };
    player.onerror=()=>{if(url)status.textContent='Unable to open this local video.'};
    player.hidden=false;player.src=url;
  };
  return box;
}
