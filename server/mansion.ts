import {profile,release} from './city-release';
import {execFile} from 'node:child_process';
import {createHash} from 'node:crypto';
import {homedir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {lstat,mkdir,readdir,readFile,readlink,realpath,writeFile} from 'node:fs/promises';
import {companyId} from '../shared/companies';

const active=new Map<string,Promise<void>>();
const allowed=new Set(['connections','workspace','prepareAction','startAction','read','reports','fixture','chat','council','comment','plan','approve','accept','revise','pause',
  'resume','cancel','stop','reset','recover','unschedule','note','restore']);
type Payload=Record<string,unknown>;
async function prepare(root:string,id:string,proof:string){
  if(!companyId.test(id)||!companyId.test(proof))throw Error('access');
  const home=join(root,'mansion',id);
  await mkdir(root,{recursive:true,mode:0o700});
  if(await realpath(root)!==resolve(root))throw Error('root');
  for(const path of [dirname(home),home]){
    try{await mkdir(path,{mode:0o700});}catch(e){if((e as NodeJS.ErrnoException).code!=='EEXIST')throw e;}
    const info=await lstat(path);
    if(!info.isDirectory()||info.uid!==process.getuid?.()||(info.mode&0o077))throw Error('unsafe');
  }
  const auth=join(home,'owner.sha256');
  const hash=createHash('sha256').update(proof).digest('hex');
  try{await writeFile(auth,hash,{mode:0o600,flag:'wx'});}
  catch(e){if((e as NodeJS.ErrnoException).code!=='EEXIST')throw e;}
  if(!(await lstat(auth)).isFile()||await readFile(auth,'utf8')!==hash)throw Error('owner');
  return home;
}

async function invoke(home:string,body:Payload):Promise<Payload>{
  const cli=join(homedir(),'.local/bin/qubit');
  const bin=dirname(resolve(dirname(cli),await readlink(cli).catch(()=>cli)));
  return new Promise((ok,fail)=>{
    const child=execFile(join(bin,'python'),['-I','-m','voicebridge.office.city_gateway'],{
      cwd:home,env:{HOME:home,PATH:bin+':/usr/local/bin:/usr/bin:/bin',LANG:'C.UTF-8',
        QUBIT_HOME:join(home,'.qubit'),XDG_STATE_HOME:join(home,'.local/state')},
      timeout:body.kind==='drain'?1300000:15000,maxBuffer:8*1024*1024
    },(err,stdout)=>{
      if(err)return fail(Error('Qubit unavailable'));
      try{ok(JSON.parse(stdout));}catch{fail(Error('Invalid Qubit response'));}
    });
    child.stdin?.on('error',()=>{});
    child.stdin?.end(JSON.stringify(body));
  });
}

export async function mansion(root:string,id:string,proof:string,body:Payload):Promise<Payload>{
  if(!body||typeof body.kind!=='string'||!allowed.has(body.kind))throw Error('command');
  const home=await prepare(root,id,proof);
  if(['connections','workspace','startAction','prepareAction'].includes(body.kind)){
    const state=body.kind.endsWith('Action')?await invoke(home,{kind:'read'}):{};
    return release(home,body,state);
  }
  if(body.kind==='plan'&&typeof body.pilot==='string'){
    const p=await profile(home);
    if(!p.departments.includes(body.pilot==='paper'?'research':body.pilot))return {errorCode:'department_disabled'};
  }
  const data=await invoke(home,body);
  wake(home,data);
  return data;
}

function wake(home:string,data:Payload){
  // Only an already committed outbox item can be drained. The Office file
  // lock also protects against simultaneous hosts and browser reconnects.
  if(data.status==='queued'&&!data.stopped&&Number(data.retryAt??0)*1000<=Date.now()&&!active.has(home)){
    const running=invoke(home,{kind:'drain'}).then(()=>{},()=>{}).finally(()=>active.delete(home));
    active.set(home,running);
  }
}

const checking=new Set<string>();
// Reconnect only opted-in workspaces, never scan another Office queue for work.
export async function mansionClock(root:string){
  const base=join(root,'mansion');
  if(checking.has(base))return;
  checking.add(base);
  try{
    if(await realpath(base)!==resolve(base))return;
    for(const id of await readdir(base)){
      if(!companyId.test(id))continue;
      const home=join(base,id);
      try{
        const marker=await lstat(join(home,'clock.pending'));
        if(!marker.isFile()||marker.uid!==process.getuid?.())continue;
        const info=await lstat(home);
        if(!info.isDirectory()||info.uid!==process.getuid?.()||(info.mode&0o077))continue;
        if(!(await lstat(join(home,'owner.sha256'))).isFile())continue;
        wake(home,await invoke(home,{kind:'tick'}));
      }catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')console.warn('Mansion clock unavailable');}
    }
  }catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')console.warn('Mansion directory unavailable');}
  finally{checking.delete(base);}
}
