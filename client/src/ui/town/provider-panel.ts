import {h} from '../dom';
import type {CityTool} from '../../../../shared/city-team';

export function providerPanel(route:HTMLSelectElement,tool:HTMLSelectElement,guest:boolean,group=false){
  route.add(new Option('Ollama · Gemma 4 E2B','gemma'));
  const all=h('input',{attrs:{type:'checkbox'}});
  all.disabled=guest||group;
  all.onchange=()=>{tool.disabled=all.checked;};
  const description=h('small',{text:guest||group?'All tools require an owner’s private conversation.':'One send · Git status, tracked files and diff summary. No shell, writes or network.'});
  const el=h('fieldset',{class:'crew-provider'},h('legend',{text:'Model provider · local'}),route,
    h('label',{},all,' Full permissions for City inspection tools'),description,tool);
  function permissions(){
    const worker=route.value==='gemma'?'gemma' as const:route.value==='codex'?'codex' as const:route.value==='qubit';
    const result={worker,tool:(all.checked?'all':tool.value||undefined) as CityTool|undefined};
    all.checked=false;tool.disabled=false;
    return result;
  }
  return {el,permissions};
}
