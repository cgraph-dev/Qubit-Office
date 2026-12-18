import {createHash,randomUUID} from 'node:crypto';
import {maskSecrets} from '../shared/activity';
import type {Team} from '../shared/city-team';
import {privateDetails} from '../shared/island-safety';

async function local(path:'chat'|'embed',body:object,signal:AbortSignal){
  const r=await fetch('http://127.0.0.1:11434/api/'+path,{method:'POST',redirect:'error',signal,
    headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,keep_alive:0})});
  if(!r.ok)throw Error('Local inference failed');
  return r.json();
}

export const independentReview=(prompt:string)=>gemmaWorker(prompt,true);
export async function gemmaWorker(prompt:string,review=false){
  const model='gemma4:e2b';
  const reply=await local('chat',{model,stream:false,think:false,options:{temperature:0,num_predict:review?384:2048,num_ctx:16384},
    messages:[{role:'system',content:review?'Review this internal plan independently. Give one concrete risk and an acceptance test in three short sentences. No tools.':'Act as the assigned City specialist. Use supplied evidence only. Return the requested result.'},
    {role:'user',content:prompt}]},AbortSignal.timeout(150000));
  const answer=typeof reply.message?.content==='string'?maskSecrets(reply.message.content.trim()):'';
  if(!answer||!reply.done||reply.done_reason!=='stop'||reply.model!==model||!Number.isInteger(reply.eval_count)||reply.eval_count<1||
    !Number.isInteger(reply.prompt_eval_count)||reply.prompt_eval_count<1)throw Error('Incomplete response');
  const usage={session:'ollama/'+randomUUID(),calls:1,tokens:reply.prompt_eval_count+reply.eval_count,cost:0};
  const receipt='sha256:'+createHash('sha256').update(JSON.stringify([model,prompt,answer,usage])).digest('hex');
  return {model:'Ollama · '+model,usage,receipt,answer};
}

// Ephemeral vectors only. The caller passes the same audience-filtered snapshot as GET.
export async function semanticSearch(team:Team,query:string,channel:string){
  const docs=team.jobs.filter(j=>j.state==='accepted'&&!j.withdrawnAt&&(!channel||channel===j.channel))
    .flatMap(j=>j.outputs.flatMap(o=>{
      const f=o.file;
      if(!f||privateDetails(f.text)||maskSecrets(f.text)!==f.text||
        createHash('sha256').update(f.text).digest('hex')!==f.sha256)return [];
      return [{id:j.id+'/'+f.sha256,text:f.text.slice(0,2000)}];
    }));
  const limited=docs.slice(0,32);
  if(!limited.length)return {hits:[],total:0};
  const model='nomic-embed-text:latest';
  const result=await local('embed',{model,input:['search_query: '+query,...limited.map(d=>'search_document: '+d.text)]},AbortSignal.timeout(60000));
  const vectors:number[][]=result.embeddings;
  if(result.model!==model||!Array.isArray(vectors)||vectors.length!==limited.length+1||
    vectors.some(v=>!Array.isArray(v)||!v.length||v.length!==vectors[0].length||!v.every(Number.isFinite)))throw Error('Invalid embeddings');
  const [q,...rest]=vectors;
  const hits=limited.map(({id},i)=>({id,score:rest[i].reduce((n,x,k)=>n+x*q[k],0)})).sort((a,b)=>b.score-a.score);
  return {hits,total:docs.length};
}
