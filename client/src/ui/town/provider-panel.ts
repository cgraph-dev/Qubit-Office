import {h} from '../dom';
import type {CityTool,WorkTarget} from '../../../../shared/city-team';

export function providerPanel(route:HTMLSelectElement,tool:HTMLSelectElement,guest:boolean,group=false){
  route.replaceChildren(new Option('Qubit · Chat (default)','qubit-chat'),new Option('Qubit CLI agent · Strata','qubit-cli'),new Option('Terminal · local handoff','terminal'),new Option('VS Code · local handoff','vscode'),new Option('OpenCode · local handoff','opencode'),new Option('Codex CLI · Strata','codex'),new Option('Claude Code · local handoff','claude-code'),new Option('Ollama · Gemma 4 E2B','gemma'));
  const all=h('input',{attrs:{type:'checkbox'}});
  all.disabled=guest||group;
  all.onchange=()=>{tool.disabled=all.checked;};
  const description=h('small',{text:guest||group?'All tools require an owner’s private conversation.':'One send · Git status, tracked files and diff summary. No shell, writes or network.'});
  const el=h('fieldset',{class:'crew-provider'},h('legend',{text:'Work target · choose where this agent works'}),route,
    h('label',{},all,' Full permissions for City inspection tools'),description,tool);
  function permissions(){
    const target=route.value as WorkTarget;
    const worker=target==='gemma'?'gemma' as const:target==='codex'?'codex' as const:target==='qubit-cli';
    const result={target,worker,tool:(all.checked?'all':tool.value||undefined) as CityTool|undefined};
    all.checked=false;tool.disabled=false;
    return result;
  }
  return {el,permissions};
}
