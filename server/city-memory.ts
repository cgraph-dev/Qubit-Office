import {mkdir,writeFile,rename,stat,lstat,unlink,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import type {TeamJob} from '../shared/city-team';
import {maskSecrets} from '../shared/activity';
import {privateDetails} from '../shared/island-safety';

async function note(path:string){
  const info=await lstat(path).catch(e=>{if(e.code!=='ENOENT')throw e;});
  if(!info)return;
  if(!info.isFile()||info.size>1024*1024)throw Error('Unsupported vault entry');
  return readFile(path,'utf8');
}

async function replace(path:string,text:string){
  const tmp=path+'.'+randomUUID()+'.tmp';
  await writeFile(tmp,text,{mode:0o600,flag:'wx'});
  try{await rename(tmp,path);}finally{await unlink(tmp).catch(()=>{});}
}

async function mirror(id:string){
  const vault=process.env.QUBIT_OFFICE_OBSIDIAN_VAULT;
  if(!vault?.startsWith('/')||vault.length>=512||!(await stat(vault)).isDirectory())return;
  const dir=join(vault,'Qubit-City');
  await mkdir(dir,{recursive:true,mode:0o700});
  if(!(await lstat(dir)).isDirectory())return;
  return join(dir,id+'.md');
}

// Durable local memory for accepted City work. It is intentionally plain Markdown so
// Obsidian can open it directly and agents can cite it without a plugin or daemon.
// Keep both versions inside the vault. The owner's file is never replaced.
export async function forkCityMemory(root:string,id:string){
  if(!/^[a-z0-9-]+$/.test(id))throw Error('Invalid id');
  const body=await note(join(root,'city-memory',id+'.md'));
  const target=await mirror(id+'-accepted');
  if(!body||!target)throw Error('Missing local revision');
  if(await note(target)!==body)await writeFile(target,body,{mode:0o600,flag:'wx'});
}

export async function persistCityMemory(root:string,job:TeamJob){
  if(job.state!=='accepted'||job.withdrawnAt||!/^[a-z0-9-]+$/.test(job.id))return;
  const output=job.outputs.at(-1);
  const text=maskSecrets(output?.answer??'').slice(0,16000);
  if(!text||privateDetails(text))return;
  const dir=join(root,'city-memory');
  await mkdir(dir,{recursive:true,mode:0o700});
  const digest=createHash('sha256').update(text).digest('hex');
  const body=['---','city_job: '+job.id,'city_target: '+(job.target??'qubit-chat'),'sha256: '+digest,'receipt: '+(output?.receipt??''),'---','',`# ${job.brief.slice(0,180)}`,'',text,''].join('\n');
  const path=join(dir,job.id+'.md');
  const previous=await note(path);
  await replace(path,body);
  try{
    const target=await mirror(job.id);
    if(!target)return 'local';
    const current=await note(target);
    if(current===undefined){
      await writeFile(target,body,{mode:0o600,flag:'wx'});
      return 'created';
    }
    // Never take ownership of an unrelated note. Merge only a verified
    // generated prefix, retaining notes appended in Obsidian verbatim.
    if(current===body||previous===body&&current.startsWith(body))return 'unchanged';
    if(previous&&current.startsWith(previous)&&await note(target)===current){
      await replace(target,body+current.slice(previous.length));
      return 'merged';
    }
    return 'conflict';
  }catch{return 'unavailable';}
}

export async function revokeCityMemory(root:string,id:string){
  if(!/^[a-z0-9-]+$/.test(id))return;
  const path=join(root,'city-memory',id+'.md');
  const previous=await note(path);
  if(!previous)return;
  await unlink(path);
  const target=await mirror(id);
  if(!target)return;
  const fork=await mirror(id+'-accepted');
  if(fork&&await note(fork)===previous)await unlink(fork);
  const current=await note(target);
  if(current===previous)await unlink(target);
  else if(current?.startsWith(previous))await replace(target,current.slice(previous.length));
  else if(current!==undefined)return 'conflict';
}
