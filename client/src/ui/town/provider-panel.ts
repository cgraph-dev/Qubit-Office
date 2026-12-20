import {h} from '../dom';
import type {CityTool,WorkTarget} from '../../../../shared/city-team';

export function providerPanel(route:HTMLSelectElement,tool:HTMLSelectElement,guest:boolean,group=false,automated=false){
  route.replaceChildren(new Option('Qubit · Chat (default)','qubit-chat'),new Option('Qubit CLI agent · Strata','qubit-cli'),new Option('Terminal · save reply in nano','terminal'),new Option('VS Code · save reply and close','vscode'),new Option('OpenCode · Strata','opencode'),new Option('Codex CLI · Strata','codex'),new Option('Claude Code · Strata','claude-code'),new Option('Ollama · Gemma 4 E2B','gemma'));
  for(const option of Array.from(route.options)){
    if((guest||automated)&&['terminal','vscode'].includes(option.value)||guest&&['opencode','claude-code'].includes(option.value))option.remove();
  }
  const all=h('input',{attrs:{type:'checkbox'}});
  all.disabled=guest||group;
  all.onchange=()=>{tool.disabled=all.checked;};
  const description=h('small',{text:guest||group?'All tools require an owner’s private conversation.':'One send · Git status, tracked files and diff summary. No shell, writes or network.'});
  const el=h('fieldset',{class:'crew-provider'},h('legend',{text:'Work target · choose where this agent works'}),route,
    h('label',{},all,' Full permissions for City inspection tools'),description,tool);
  const availability=h('small',{text:'Checking local targets…'});
  el.append(availability);
  void fetch('/api/city-targets').then(r=>r.ok?r.json():Promise.reject()).then((states:Record<string,boolean>)=>{
    for(const option of Array.from(route.options)){
      const available=states[option.value]!==false;
      option.disabled=!available;
      if(!available)option.textContent=option.textContent+' · unavailable';
    }
    if(route.selectedOptions[0]?.disabled)route.value='qubit-chat';
    availability.textContent='Unavailable targets are blocked before sending.';
  }).catch(()=>{availability.textContent='Target availability is unknown. The local fallback remains explicit in the receipt.';});
  function permissions(){
    const target=route.value as WorkTarget;
    const worker=target==='gemma'?'gemma' as const:target==='codex'?'codex' as const:target==='qubit-cli';
    const result={target,worker,tool:(all.checked?'all':tool.value||undefined) as CityTool|undefined};
    all.checked=false;tool.disabled=false;
    return result;
  }
  return {el,permissions};
}
