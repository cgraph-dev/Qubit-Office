import {setTimeout as delay} from 'node:timers/promises';
import { maskSecrets } from '../shared/activity';

// Keep local work independent of all configured cloud providers.
const base='http://127.0.0.1:8090/v1/';
export async function loadedStrata(signal:AbortSignal) {
  const models=await fetch(base+'models',{signal,redirect:'error'});
  if(!models.ok) throw Error('Strata offline');
  const model=(await models.json()).data.find((item:any)=>item.owned_by==='strata' && item.status?.value==='loaded')?.id;
  if(typeof model!=='string' || !model || model.length>200) throw Error('No local model');
  return model as string;
}
export async function strataDraft(text:string,schema?:Record<string,unknown>) {
  const signal=AbortSignal.timeout(120000);
  const model=await loadedStrata(signal);
  const send=(structured:boolean)=>fetch(base+'chat/completions',{method:'POST',signal,redirect:'error',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({model,stream:false,max_tokens:1536,
      ...(structured?{temperature:0,response_format:{type:'json_schema',json_schema:{name:'city',strict:true,schema}}}:{}),
      chat_template_kwargs:{enable_thinking:false},messages:[
        {role:'system',content:'Produce only the requested draft for human review. No tools, no external actions. Never claim to have published, sent, purchased or modified anything. Reply in the language of the request.'},
        {role:'user',content:text}
      ]})});
  let response=await send(!!schema);
  if(response.status===429||response.status>=500||schema&&[400,422].includes(response.status)){
    await response.body?.cancel();
    await delay(700,undefined,{signal});
    response=await send(!!schema&&response.status===429);
  }
  if(!response.ok)throw Error('Local inference failed');
  const data=await response.json();
  const answer=data.choices?.[0]?.message?.content;
  if(typeof data.id!=='string' || !data.id || typeof answer!=='string' || !answer.trim() ||
    data.choices[0].finish_reason==='length') throw Error('Incomplete response');
  return {model,receipt:data.id.slice(0,200),answer:maskSecrets(answer.trim().slice(0,16000))};
}
