import {execFile} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {existsSync} from 'node:fs';
import {lstat,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {maskSecrets} from '../shared/activity';
import {loadedStrata} from './island-strata';

export const applications=['terminal','vscode','opencode','claude-code'] as const;
type Application=typeof applications[number];
export function isApplication(value:unknown):value is Application{
  return applications.some(name=>name===value);
}

function execute(command:string,args:string[],cwd:string,env:NodeJS.ProcessEnv,input=''){
  return new Promise<string>((resolve,reject)=>{
    const child=execFile(command,args,{cwd,env,timeout:300000,killSignal:'SIGKILL',maxBuffer:2097152},
      (error,stdout)=>error?reject(Error('Application failed')):resolve(stdout));
    child.stdin?.on('error',()=>{}).end(input);
  });
}

// Editor handoffs always require a deliberate save. The temporary file is data,
// never a script or text injected into a running terminal.
async function editorReply(target:'terminal'|'vscode',prompt:string,dir:string){
  const file=join(dir,'Qubit-City.txt');
  const marker='--- Write your reply below this line, save and close ---';
  const original=prompt+'\n\n'+marker+'\n';
  await writeFile(file,original,{flag:'wx',mode:0o600});
  if(target==='vscode')await execute('code',['--reuse-window','--wait',file],dir,process.env);
  else await execute('/usr/bin/x-terminal-emulator',['-e','/usr/bin/nano','-I',file],dir,process.env);
  const info=await lstat(file);
  if(!info.isFile()||info.size>262144)throw Error('Invalid editor reply');
  const text=await readFile(file,'utf8');
  if(!text.startsWith(original))throw Error('Prompt changed');
  return {answer:text.slice(original.length),session:randomUUID(),model:target+' · manual reply'};
}

async function localReply(target:'opencode'|'claude-code',prompt:string,dir:string){
  const model=await loadedStrata(AbortSignal.timeout(5000));
  const env:NodeJS.ProcessEnv={HOME:dir,PATH:process.env.PATH,LANG:'C.UTF-8',NO_PROXY:'127.0.0.1,localhost',
    HTTP_PROXY:'http://127.0.0.1:1',HTTPS_PROXY:'http://127.0.0.1:1'};
  if(target==='claude-code'){
    const session=randomUUID();
    const out=await execute('claude',['--bare','-p','--model',model,'--output-format','json','--strict-mcp-config',
      '--tools','','--disable-slash-commands','--no-session-persistence','--session-id',session],dir,
      {...env,ANTHROPIC_BASE_URL:'http://127.0.0.1:8090',ANTHROPIC_API_KEY:'local-strata',CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC:'1'},prompt);
    const event=JSON.parse(out);
    if(event.is_error||event.session_id!==session)throw Error('No Claude Code receipt');
    return {answer:event.result,session,model:'Claude Code · '+model};
  }
  const config={enabled_providers:['strata'],permission:'deny',autoupdate:false,share:'disabled',
    provider:{strata:{npm:'@ai-sdk/openai-compatible',name:'Strata',options:{baseURL:'http://127.0.0.1:8090/v1',apiKey:'local-strata'},models:{[model]:{name:model}}}}};
  const binary='/snap/opencode/current/bin/opencode';
  const out=await execute(existsSync(binary)?binary:'opencode',['run','--pure','--format','json','--model','strata/'+model],dir,
    {...env,OPENCODE_CONFIG_CONTENT:JSON.stringify(config),OPENCODE_DISABLE_MODELS_FETCH:'true',OPENCODE_DISABLE_AUTOUPDATE:'true'},prompt);
  const events=out.trim().split('\n').map(line=>JSON.parse(line));
  const session=events[0]?.sessionID;
  if(!session||events.some(e=>e.type==='error'||e.sessionID!==session)||!events.some(e=>e.type==='step_finish'))throw Error('No OpenCode receipt');
  return {answer:events.filter(e=>e.type==='text').map(e=>e.part.text).join('\n'),session,model:'OpenCode · '+model};
}

export async function applicationReply(target:Application,prompt:string){
  const dir=await mkdtemp(join(tmpdir(),'office-reply-'));
  try{
    const reply=await (target==='vscode'||target==='terminal'?editorReply(target,prompt,dir):localReply(target,prompt,dir));
    if(typeof reply.answer!=='string'||!reply.answer.trim())throw Error('No reply');
    const answer=maskSecrets(reply.answer.trim().slice(0,16000));
    const hash=createHash('sha256').update(JSON.stringify([target,reply.session,prompt,answer])).digest('hex');
    return {model:reply.model,answer,receipt:reply.session+' · sha256:'+hash};
  }finally{await rm(dir,{recursive:true,force:true});}
}

export function validTarget(value:unknown){
  return value===undefined||isApplication(value)||['qubit-chat','qubit-cli','codex','gemma'].some(t=>t===value);
}
