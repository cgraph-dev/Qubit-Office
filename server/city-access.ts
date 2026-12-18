import {randomUUID,createHash} from 'node:crypto';
import {mkdir,readFile,writeFile,rename,unlink} from 'node:fs/promises';
import {join} from 'node:path';
import {companyId} from '../shared/companies';
import type {Team,TeamJob} from '../shared/city-team';

export const visible=(j:TeamJob,reader:string)=>!j.channel.startsWith('dm/')||(j.reader??'owner')===reader;
export function inbox(t:Team,reader:string){
  return {...t,guest:reader!=='owner',jobs:t.jobs.filter(j=>visible(j,reader))};
}
export class CityAccess{
  constructor(private root:string){}
  async resolve(key:string){
    try{
      const owner=await readFile(join(this.root,'devices',key),'utf8');
      if(!companyId.test(owner))throw Error('Invalid city');
      return {owner,reader:createHash('sha256').update(key).digest('hex')};
    }catch(e){
      if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;
      return {owner:key,reader:'owner'};
    }
  }
  async invite(owner:string){
    const code=randomUUID();
    await mkdir(join(this.root,'invites'),{recursive:true,mode:0o700});
    await writeFile(join(this.root,'invites',code),JSON.stringify({owner,expires:Date.now()+600000}),{mode:0o600,flag:'wx'});
    return {code};
  }
  async join(code:string){
    if(typeof code!=='string'||!companyId.test(code))return;
    const token=randomUUID();
    const claimed=join(this.root,'invites',token);
    try{await rename(join(this.root,'invites',code),claimed);}
    catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return;throw e;}
    try{
      const {owner,expires}=JSON.parse(await readFile(claimed,'utf8'));
      if(Date.now()>=expires||!companyId.test(owner))return;
      await mkdir(join(this.root,'devices'),{recursive:true,mode:0o700});
      await writeFile(join(this.root,'devices',token),owner,{mode:0o600,flag:'wx'});
      return {token};
    }finally{await unlink(claimed);}
  }
}
