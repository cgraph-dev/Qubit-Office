// Explicit, local-only check of the native agent path. No default profile, paid API or external destination.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
const url='http://127.0.0.1:4747';
const workspace=randomUUID();
const headers={'Content-Type':'application/json','X-City-Workspace':workspace};
const channel='room/studio';
const members=[
  {id:'resident/Studio QA',name:'Studio QA',role:'Product reviewer',skills:['omc/reviews'],office:'studio'},
  {id:'resident/School QA',name:'School QA',role:'Training lead',skills:['star/flashcards'],office:'school'}
];
const action={kind:'run',worker:true,approved:true,channel,members,
  brief:'Give one concrete way to teach a new visitor to review a support ticket. Use your job specialty. Maximum 35 words. No tools.'};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await browser.newPage();
  await p.goto(url+'/?city=1&lang=en');
  const status=await p.evaluate(async ({headers,action})=>{
    const res=await fetch('/api/city-team',{method:'POST',headers,body:JSON.stringify({version:0,action})});
    return (await res.json()).jobs[0].state;
  },{headers,action});
  assert.equal(status,'working');
}finally{await browser.close();}
console.log('Browser closed during approved job');
async function state(){
  const response=await fetch(url+'/api/city-team',{headers});
  assert.ok(response.ok);
  return response.json();
}
async function result(){
  for(let i=0;i<260;i++){
    const s=await state();
    const j=s.jobs[0];
    if(j.state==='working'){await wait(2000);continue;}
    assert.equal(j.state,'ready');
    for(const o of j.outputs){
      assert.ok(o.answer.trim());
      assert.equal(o.usage.cost,0);
      assert.ok(o.usage.calls>0);
      console.log(o.member,o.receipt.slice(0,20),o.usage.calls);
    }
    assert.equal(new Set(j.outputs.map(o=>o.usage.session)).size,j.outputs.length);
    return s;
  }
  throw Error('Timed out waiting for local workers');
}
const s=await result();
const job=s.jobs[0];
assert.deepEqual(job.outputs.map(o=>o.member),[members[0].id,members[1].id,members[0].id]);
assert.notEqual(job.outputs[0].answer,job.outputs[1].answer);
const reviewer={id:'resident/Review QA',name:'Review QA',role:'Independent reviewer',skills:['omc/task_analysis'],office:'hall'};
const review=await fetch(url+'/api/city-team',{method:'POST',headers,body:JSON.stringify({version:s.version,
  action:{...action,members:[reviewer],brief:'Review the previous recommendation for practicality. Give one acceptance criterion and one risk. Maximum 35 words.'}})});
assert.ok(review.ok);
const checked=await result();
assert.equal(checked.jobs[0].outputs[0].member,reviewer.id);
assert.equal(checked.jobs[1].id,job.id);
console.log('Independent proposals, synthesis and reviewer receipt persisted');
