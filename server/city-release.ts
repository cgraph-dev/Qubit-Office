import {createHash,randomUUID} from 'node:crypto';
import {readFile,writeFile,rename,mkdir,readdir,lstat} from 'node:fs/promises';
import {join} from 'node:path';
import {execFile} from 'node:child_process';

type Data=Record<string,unknown>;
const types={saas:['reply','deploy'],store:['publish','purchase','refund']};
const departments=['saas','store','operations','research'];
type Profile={id:string;name:string;owner:string;access:'private'|'invited';departments:string[];revision:number};
const digest=(data:unknown)=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
function value(v:unknown,max=96){
  if(typeof v!=='string'||!v.trim()||v.length>max||/[\x00-\x08\x0b-\x1f]/.test(v))throw Error('invalid_field');
  return v.trim();
}
async function atomic(path:string,data:unknown){
  const temp=path+'.'+randomUUID();
  await writeFile(temp,JSON.stringify(data),{flag:'wx',mode:0o600});
  await rename(temp,path);
}
export async function profile(home:string):Promise<Profile>{
  const path=join(home,'workspace.json');
  try{return JSON.parse(await readFile(path,'utf8'));}
  catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;}
  const initial:Profile={id:randomUUID(),name:'City workspace',owner:'Local owner',access:'invited',departments,revision:0};
  try{await writeFile(path,JSON.stringify(initial),{mode:0o600,flag:'wx'});}
  catch(e){if((e as NodeJS.ErrnoException).code!=='EEXIST')throw e;return JSON.parse(await readFile(path,'utf8'));}
  return initial;
}
export async function guestAllowed(home:string){
  try{return JSON.parse(await readFile(join(home,'workspace.json'),'utf8')).access==='invited';}
  catch(e){return (e as NodeJS.ErrnoException).code==='ENOENT';}
}
// Adapters are installed by the local operator. Neither executable nor arguments
// can be supplied by a browser, a model, or a record in the imported data.
async function adapter(home:string,kind:string){
  const config=join(home,'actions',kind+'.json');
  try{
    const dir=await lstat(join(home,'actions'));
    const info=await lstat(config);
    if(!dir.isDirectory()||dir.uid!==process.getuid?.()||dir.mode&0o022||
       !info.isFile()||info.uid!==process.getuid?.()||info.mode&0o077||info.size>8192)return;
    const raw=await readFile(config,'utf8');
    const data=JSON.parse(raw);
    const url=new URL(data.url);
    if(url.protocol!=='https:'||url.password||url.username||url.search||url.hash)return;
    return {url,bearer:value(data.bearer,4096),version:digest(raw)};
  }catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')return;}

  const file=join(home,'actions',kind);
  try{
    for(const path of [join(home,'actions'),file]){
      const info=await lstat(path);
      if(info.uid!==process.getuid?.()||info.mode&0o022||
        (path===file?(!info.isFile()||!(info.mode&0o100)):!info.isDirectory()))return;
    }
    return {file,version:createHash('sha256').update(await readFile(file)).digest('hex')};
  }catch{return;}
}
async function execute(handler:NonNullable<Awaited<ReturnType<typeof adapter>>>,packet:Data){
  if(handler.url){
    const res=await fetch(handler.url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(30000),
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+handler.bearer,'Idempotency-Key':String(packet.id)},
      body:JSON.stringify(packet)});
    if(!res.ok||!res.body)throw Error('unconfirmed');
    const reader=res.body.getReader();
    let result='';
    try{
      const decoder=new TextDecoder();
      while(true){
        const {done,value}=await reader.read();
        if(done)break;
        result+=decoder.decode(value,{stream:true});
        if(result.length>16384)throw Error('response_limit');
      }
      result+=decoder.decode();
    }finally{await reader.cancel();}
    const r=JSON.parse(result);
    if(r.id!==packet.id||r.status!=='confirmed')throw Error('unconfirmed');
    return value(r.receipt,200);
  }
  const file=handler.file;

  return new Promise<string>((ok,fail)=>{
    const job=execFile(file,[],{timeout:60000,maxBuffer:16384,cwd:join(file,'..'),env:{PATH:'/usr/local/bin:/usr/bin:/bin',LANG:'C.UTF-8'}},(err,out)=>{
      try{
        const r=JSON.parse(out);
        if(err||r.id!==packet.id||r.status!=='confirmed')throw Error();
        ok(value(r.receipt,200));
      }catch{fail(Error('unconfirmed'));}
    });
    job.stdin?.on('error',()=>{});
    job.stdin?.end(JSON.stringify(packet));
  });
}
const busy=new Set<string>();
export async function release(home:string,body:Data,state:Data){
  if(busy.has(home))return {errorCode:'action_busy'};
  busy.add(home);
  try{
    const p=await profile(home);
    const demo=body.mode==='demo';
    const dir=join(home,'releases');
    if(body.kind==='workspace'){
      const d=body.departments;
      if(p.revision!==body.profileRevision||!Array.isArray(d)||!d.length||!d.every(x=>departments.includes(x))||
         !['private','invited'].includes(String(body.access)))return {errorCode:'invalid_workspace'};
      const saved={...p,name:value(body.name),owner:value(body.owner),departments:[...new Set(d)],access:body.access,revision:p.revision+1};
      await atomic(join(home,'workspace.json'),saved);
      return saved;
    }
    await mkdir(dir,{recursive:true,mode:0o700});
    if(body.kind==='connections'){
      const actions=Object.values(types).flat();
      const available=await Promise.all(actions.map(async k=>demo||await adapter(home,k)?k:null));
      const logs=await Promise.all((await readdir(dir)).filter(n=>/^[a-f0-9]{64}\.json$/.test(n)).map(async n=>JSON.parse(await readFile(join(dir,n),'utf8'))));
      return {profile:p,directory:join(home,'actions'),available:available.filter(Boolean),logs:logs.sort((a,b)=>b.at-a.at).slice(0,100)};
    }
    const kind=value(body.operation);
    const pilot=state.pilot as keyof typeof types;
    const evidence=(state.plan as {evidence?:{imported?:boolean;rows:Data[]}})?.evidence;
    if(!types[pilot]?.includes(kind)||!p.departments.includes(pilot)||!evidence||!!evidence.imported===demo||
       state.status!=='accepted'||state.passed!==true||state.unsettled||state.stopped||
       state.hash!==body.hash||state.revision!==body.revision||!state.hash)return {errorCode:'review_required'};
    const target=value(body.target,160);
    const record=value(body.record,500);
    if(!evidence.rows.some(r=>r.sku===record||(Array.isArray(r.ids)&&r.ids.includes(record))))return {errorCode:'unknown_record'};
    const content=value(body.content,4000);
    const money=kind==='purchase'||kind==='refund';
    if(money&&(!Number.isSafeInteger(body.cents)||Number(body.cents)<1||!/^[A-Z]{3}$/.test(String(body.currency))))return {errorCode:'amount_required'};
    const handler=demo?undefined:await adapter(home,kind);
    const id=digest([p.id,state.project,kind,record]);
    const packet={id,workspace:p.id,project:state.project,artifact:state.hash,operation:kind,record,target,content,
      ...(money?{cents:body.cents,currency:body.currency}:{})};
    const token=digest([packet,p.revision,handler?.version,demo]);
    const path=join(dir,id+'.json');
    if(body.kind==='prepareAction')return {packet,token,destination:handler?.url?.host??(demo?'Demo':handler?'Local adapter':'Unconfigured'),ready:demo||!!handler&&p.revision>0};
    if(body.kind!=='startAction'||body.token!==token||(!demo&&(!handler||!p.revision)))return {errorCode:'check_connection_and_owner'};
    const log={id,at:Date.now(),record,operation:kind,project:state.project,token,status:'pending',demo};
    try{await writeFile(path,JSON.stringify(log),{flag:'wx',mode:0o600});}
    catch(e){if((e as NodeJS.ErrnoException).code==='EEXIST')return {errorCode:'already_recorded'};throw e;}
    try{
      const receipt=demo?'DEMO-'+id.slice(0,12):await execute(handler!,packet);
      const result={...log,status:demo?'simulated':'confirmed',receipt};
      await atomic(path,result);return result;
    }catch{
      await atomic(path,{...log,status:'unknown'});return {errorCode:'unknown_check_provider_before_retry'};
    }
  }finally{busy.delete(home);}
}
