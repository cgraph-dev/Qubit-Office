import { randomUUID } from 'node:crypto';
import type { Company } from '../../shared/companies';
import { due, quietNow, totals } from '../../shared/island-operations';
import { transition, type Work } from '../../shared/island-work';
import { projectFolders } from '../island-project';

export type MaintenanceBridge = {
  connected: (token:string)=>boolean;
  send: (id:string, payload:{text:string;run:true;confirmation_id?:string})=>Promise<{status:number;data:unknown}>;
};
type Edit = (company:Company,w:Work)=>Promise<Work|undefined> | Work | undefined;
type Mutate = (edit:Edit)=>Promise<Work|undefined>;
const maxAttempts=3;
const leaseMs=30000;

function stop(w:Work,at:number,reason:'uncertain'|'retry'|'stale'):Work {
  const task=w.dispatch!.task;
  return {...w,paused:true,version:w.version+1,dispatch:undefined,incident:{at,task,reason},
    tasks:w.tasks.map(t=>t.id===task && reason!=='uncertain'?{...t,state:'failed'}:t)};
}

async function current(company:Company,w:Work) {
  const job=w.dispatch!;
  const task=w.tasks.find(t=>t.id===job.task);
  if (!task || !task.scheduled || task.state!=='pending' || !w.schedule ||
      company.revision!==job.revision || company.assignments?.[task.seat]!==task.token ||
      company.assignments?.[w.schedule.reviewer]!==w.schedule.token) return false;
  const {spent,reserved,unknown}=totals(w.tasks);
  if(w.budget!==undefined && (unknown || spent+reserved>w.budget)) return false;
  const policy=w.policies?.[task.seat];
  if(policy && policy.cents<(task.cap??0)) return false;
  const mapping=await projectFolders(company).catch(()=>null);
  return !!mapping && (mapping[task.seat]??'')===task.scope;
}

// Only the first, non-executing bridge call can be retried. A crash after
// journaling confirmation requires the owner to reconcile the worker queue.
export async function maintainCompany(mutate:Mutate,now:number,bridge?:MaintenanceBridge) {
  const attempt=randomUUID();
  const claimed=await mutate(async(company,w)=>{
    if(!w.schedule) return;
    const job=w.dispatch;
    if(job?.phase==='confirming') return job.lease<=now ? stop(w,now,'uncertain') : undefined;
    if(w.paused) return;
    if(job && job.revision!==company.revision) return stop(w,now,'stale');
    const tick=due(company,w,now);
    const next=tick??w;
    const d=next.dispatch;
    if(!d || d.phase==='approved' || d.lease>now || quietNow(w.schedule,now)) return tick;
    if(d.attempts>=maxAttempts) return stop(next,now,'retry');
    if(!await current(company,next)) return stop(next,now,'stale');
    return {...next,version:w.version+1,dispatch:{...d,attempt,phase:'staging',lease:now+leaseMs,attempts:d.attempts+1}};
  });
  const job=claimed?.dispatch;
  if(!claimed || !job || job.attempt!==attempt) return;
  const task=claimed.tasks.find(t=>t.id===job.task)!;
  const agentId=JSON.parse(task.token)[2];
  const payload={text:task.message,run:true as const};
  const started=Date.now();
  const clock=()=>now+Date.now()-started;
  const retry=()=>mutate((_company,w)=>{
    const d=w.dispatch;
    if(d?.attempt!==attempt || d.phase!=='staging') return;
    if(d.attempts>=maxAttempts) return stop(w,clock(),'retry');
    return {...w,version:w.version+1,dispatch:{...d,phase:'ready',lease:clock()+leaseMs}};
  });
  if(!bridge?.connected(task.token)) { await retry();return; }
  let confirmation:string;
  try {
    const staged=await bridge.send(agentId,payload);
    const token=(staged.data as {confirmation_id?:unknown})?.confirmation_id;
    if(staged.status!==409 || typeof token!=='string' || !token) throw Error();
    confirmation=token;
  } catch {await retry();return;}
  const confirming=await mutate(async(company,w)=>{
    const d=w.dispatch;
    if(d?.attempt!==attempt || d.phase!=='staging' || d.lease<=clock() || w.paused ||
        !w.schedule || quietNow(w.schedule,clock())) return;
    if(!await current(company,w) || !bridge.connected(task.token)) return stop(w,clock(),'stale');
    return {...w,version:w.version+1,dispatch:{...d,phase:'confirming',lease:clock()+leaseMs}};
  });
  if(confirming?.dispatch?.phase!=='confirming') return;
  let receipt:string|undefined,taskId:number|undefined;
  try {
    const response=await bridge.send(agentId,{...payload,confirmation_id:confirmation});
    const result=response.data as {ok?:boolean;status?:string;id?:string;task_id?:number};
    if(response.status===201 && result?.ok===true && result.status==='delivered' && typeof result.id==='string') {
      receipt=result.id;taskId=result.task_id;
    }
  } catch { /* delivery may already have occurred */ }
  await mutate((company,w)=>{
    if(w.dispatch?.attempt!==attempt) return;
    if(receipt) {
      const queued=transition(company,{...w,dispatch:undefined},{kind:'queued',id:job.task,note:receipt,taskId},job.task);
      if(queued) return queued;
    }
    return stop(w,clock(),'uncertain');
  });
}
