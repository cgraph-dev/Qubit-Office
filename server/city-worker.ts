import {execFile} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtemp,readFile,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir,homedir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
import {maskSecrets} from '../shared/activity';
import type {CityTool} from '../shared/city-team';
import {localResponses} from './city-responses';
import {loadedStrata} from './island-strata';

const exec=promisify(execFile);
const tools={
  git:['status','--short','--untracked-files=no'],
  files:['ls-files','--','server','client/src','shared'],
  changes:['diff','--stat','--no-ext-diff','HEAD']
};
export async function inspectOffice(tool:CityTool):Promise<string>{
  if(tool==='all'){
    const parts=await Promise.all((['git','files','changes'] as const).map(async key=>key+'\n'+(await inspectOffice(key)).slice(0,2000)));
    return parts.join('\n');
  }
  if(!Object.hasOwn(tools,tool))throw Error('Unknown inspection');
  const {stdout}=await exec('git',['-c','core.fsmonitor=false',...tools[tool]],{timeout:10000,maxBuffer:4194304});
  return maskSecrets(stdout.trim().slice(0,6000)||'(empty)');
}

// One disposable native worker per run. Never inherit provider credentials or the owner's profile.
export async function cityWorker(prompt:string){
  const model=await loadedStrata(AbortSignal.timeout(5000));
  const home=await mkdtemp(join(tmpdir(),'office-worker-'));
  const usage=join(home,'usage.json');
  try{
    const runtime=join(home,'.qubit');
    await mkdir(runtime,{mode:0o700});
    await writeFile(join(runtime,'config.yaml'),JSON.stringify({
      model:{provider:'custom',default:model,base_url:'http://127.0.0.1:8090/v1',api_key:'local-strata'}
    }));
    const {stdout}=await exec('qubit',['agent','--ignore-rules','--provider','custom','-m',model,
      '-t','todo','--usage-file',usage,'-z',prompt.slice(-28000)],{
      cwd:home,timeout:150000,killSignal:'SIGKILL',maxBuffer:1048576,
      env:{PATH:process.env.PATH+':'+join(homedir(),'.local','bin'),HOME:home,QUBIT_HOME:join(home,'.qubit'),LANG:'C.UTF-8',
        OPENAI_API_KEY:'local-strata',OPENAI_BASE_URL:'http://127.0.0.1:8090/v1',
        HTTP_PROXY:'http://127.0.0.1:1',HTTPS_PROXY:'http://127.0.0.1:1',NO_PROXY:'127.0.0.1,localhost'}
    });
    const report=JSON.parse(await readFile(usage,'utf8'));
    const answer=maskSecrets(stdout.trim().slice(-16000));
    if(!answer||report.provider!=='custom'||report.model!==model||!(report.api_calls>0)||report.estimated_cost_usd!==0||!report.session_id)throw Error('Invalid local receipt');
    const receipt=createHash('sha256').update(JSON.stringify([prompt,report,answer])).digest('hex');
    return {answer,model:'Qubit · '+model,receipt:'sha256:'+receipt,usage:{session:report.session_id,calls:report.api_calls,tokens:report.total_tokens,cost:report.estimated_cost_usd}};
  }finally{await rm(home,{recursive:true,force:true});}
}

// A fresh Codex thread, confined to the Strata responses endpoint. Never resume the
// user's interactive session or load its credentials, hooks, plugins or MCP servers.
export async function localCodex(prompt:string){
  const model=await loadedStrata(AbortSignal.timeout(5000));
  const home=await mkdtemp(join(tmpdir(),'office-codex-'));
  let endpoint:Awaited<ReturnType<typeof localResponses>>|undefined;
  try{
    endpoint=await localResponses(model);
    const output=join(home,'answer.txt');
    const config=[
      'model_provider="strata"',
      'model_providers.strata.name="Local Strata"',
      'model_providers.strata.base_url="'+endpoint.url+'"',
      'model_providers.strata.wire_api="responses"',
      'model_providers.strata.requires_openai_auth=false',
      'model_providers.strata.stream_max_retries=0',
      'model_providers.strata.request_max_retries=0',
      'features.shell_tool=false','features.apply_patch_freeform=false',
      'web_search="disabled"','analytics.enabled=false','check_for_update_on_startup=false',
      'developer_instructions="You are answering a city inbox request using supplied evidence only. No shell, tool calls, progress reports or claims of running commands. Return only the requested answer. Preserve requested identifiers and output format."',
      'model_reasoning_effort="none"'
    ];
    const task=exec('codex',['exec','--ephemeral','--ignore-user-config','--ignore-rules',
      '--skip-git-repo-check','--sandbox','read-only','--json','-m',model,
      ...config.flatMap(c=>['-c',c]),'-o',output,'-'],{
      cwd:home,timeout:180000,killSignal:'SIGKILL',maxBuffer:2097152,
      env:{PATH:process.env.PATH,HOME:home,CODEX_HOME:home,LANG:'C.UTF-8',
        HTTP_PROXY:'http://127.0.0.1:1',HTTPS_PROXY:'http://127.0.0.1:1',NO_PROXY:'127.0.0.1,localhost'}
    });
    task.child.stdin?.on('error',()=>{});
    task.child.stdin?.end(prompt);
    const {stdout}=await task;
    const events=stdout.trim().split('\n').map(line=>JSON.parse(line));
    const session=events.find(e=>e.type==='thread.started')?.thread_id;
    const usage=events.find(e=>e.type==='turn.completed')?.usage;
    const answer=maskSecrets((await readFile(output,'utf8')).trim().slice(0,16000));
    if(!answer||!session||!usage||events.some(e=>e.type==='turn.failed'))throw Error('Missing local Codex result');
    const receipt=createHash('sha256').update(JSON.stringify([prompt,session,usage,answer])).digest('hex');
    return {answer,model:'Codex · '+model,receipt:'sha256:'+receipt,
      usage:{session,calls:endpoint.calls,tokens:usage.input_tokens+usage.output_tokens,cost:0}};
  }finally{endpoint?.close();await rm(home,{recursive:true,force:true});}
}
