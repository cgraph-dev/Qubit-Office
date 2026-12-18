// Download only the pinned text references, never plugin code or installers.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const catalog=JSON.parse(await readFile(new URL('./city-skills.lock.json',import.meta.url),'utf8'));
const jobs=Object.entries(catalog);
const root='.city-skills';
await mkdir(root,{mode:0o700,recursive:true});
const digest=data=>createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex');
async function load(url,sha,target){
  const existing=await readFile(target).catch(()=>null);
  if(existing && digest(existing)===sha) return;
  const response=await fetch(url,{signal:AbortSignal.timeout(20000),redirect:'error'});
  if(!response.ok) throw Error(String(response.status));
  const data=Buffer.from(await response.arrayBuffer());
  if(data.length>262144 || (sha && digest(data)!==sha)) throw Error('Invalid skill');
  await writeFile(target,data);
}
async function worker(){
  while(jobs.length){
    const [key,[repo,commit,path,sha]]=jobs.shift();
    const target=join(root,key.replace('/','-')+'.md');
    for(let i=0;i<3;i++) {
      try {await load('https://raw.githubusercontent.com/'+repo+'/'+commit+'/'+path,sha,target);break;}
      catch(e){if(i===2){console.error(key,e.message);process.exitCode=1;}}
    }
  }
}
await Promise.all(Array.from({length:6},worker));
for(const [repo,commit] of [catalog['omc/hiring'],catalog['star/work-splitting']])
  await load('https://raw.githubusercontent.com/'+repo+'/'+commit+'/LICENSE',null,join(root,repo.split('/')[1]+'-LICENSE'));
