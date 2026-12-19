import {mkdir,writeFile,rename,stat,unlink} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import type {TeamJob} from '../shared/city-team';
import {maskSecrets} from '../shared/activity';
import {privateDetails} from '../shared/island-safety';

// Durable local memory for accepted City work. It is intentionally plain Markdown so
// Obsidian can open it directly and agents can cite it without a plugin or daemon.
export async function persistCityMemory(root:string,job:TeamJob){
  if(job.state!=='accepted'||job.withdrawnAt||!/^[a-z0-9-]+$/.test(job.id))return;
  const output=job.outputs.at(-1);
  const text=maskSecrets(output?.answer??'').slice(0,16000);
  if(!text||privateDetails(text))return;
  const dir=join(root,'city-memory');
  await mkdir(dir,{recursive:true,mode:0o700});
  const digest=createHash('sha256').update(text).digest('hex');
  const body=['---','city_job: '+job.id,'city_target: '+(job.target??'qubit-chat'),'sha256: '+digest,'receipt: '+(output?.receipt??''),'---','',`# ${job.brief.slice(0,180)}`,'',text,''].join('\n');
  const tmp=join(dir,'.'+job.id+'.tmp');
  await writeFile(tmp,body,{mode:0o600});
  await rename(tmp,join(dir,job.id+'.md'));
  const vault=process.env.QUBIT_OFFICE_OBSIDIAN_VAULT;
  if(vault&&vault.startsWith('/')&&vault.length<512){
    try{
      const info=await stat(vault);
      if(!info.isDirectory())return;
      const target=join(vault,'Qubit-City');
      await mkdir(target,{recursive:true,mode:0o700});
      const vaultTmp=join(target,'.'+job.id+'.tmp');
      await writeFile(vaultTmp,body,{mode:0o600});
      await rename(vaultTmp,join(target,job.id+'.md'));
    }catch{/* local memory remains authoritative when the optional vault is unavailable */}
  }
}

export async function revokeCityMemory(root:string,id:string){
  if(!/^[a-z0-9-]+$/.test(id))return;
  await unlink(join(root,'city-memory',id+'.md')).catch(()=>{});
  const vault=process.env.QUBIT_OFFICE_OBSIDIAN_VAULT;
  if(vault&&vault.startsWith('/')&&vault.length<512)await unlink(join(vault,'Qubit-City',id+'.md')).catch(()=>{});
}
