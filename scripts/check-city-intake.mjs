// Creates a dedicated local board, a single assigned ticket and one native Strata run.
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
const key=randomUUID();
const discover=process.env.CITY_DISCOVER==='1';
const dir=join(process.env.QUBIT_OFFICE_DATA_DIR||join(homedir(),'.qubit-office'),'companies','city',key);
const name='Qubit City '+createHash('sha256').update(dir).digest('hex').slice(0,12);
const city='http://127.0.0.1:4747/api/city-team',pc='http://127.0.0.1:3149';
const headers={'Content-Type':'application/json','X-City-Workspace':key};
async function state(){return (await fetch(city,{headers})).json();}
async function change(action){
  const version=(await state()).version;
  const r=await fetch(city,{method:'POST',headers,body:JSON.stringify({version,action})});
  assert.equal(r.status,200);
}
async function board(path,body){
  const r=await fetch(pc+'/api/'+path,{method:body?'POST':'GET',headers:{origin:pc,'Content-Type':'application/json'},body:JSON.stringify(body)});
  assert.ok(r.ok,path+' '+r.status);
  return r.json();
}
await change({kind:'save',members:[{name:'Intake QA',id:'resident/Intake QA',office:'school',role:'Reviewer',skills:['omc/task_analysis']}]});
await change({kind:'mirror',enabled:true});
try{
  let company,agent;
  for(let i=0;i<20&&!agent;i++){
    await wait(1000);
    company=(await board('companies')).find(c=>c.name===name);
    if(company)agent=(await board('companies/'+company.id+'/agents'))[0];
  }
  assert.ok(agent,'Local assignee missing');
  const issue=await board('companies/'+company.id+'/issues',{title:discover?'Use one step to create a two-item checklist for opening a study room. Include the ticket CITY-947.':'Reply with the reference CITY-947 in one sentence.',status:'todo',assigneeAgentId:discover?undefined:agent.id});
  await change({kind:'intake',enabled:true});
  if(discover)await change({kind:'discovery',enabled:true});
  for(let i=0;i<125;i++){
    const t=await state();
    if(t.jobs[0]?.state==='failed')throw Error(t.jobs[0]?.goal?.error??'Failed task');
    if(t.jobs[0]?.board)break;
    await wait(2000);
  }
  const {jobs}=await state();
  assert.equal(jobs.length,1);
  assert.equal(jobs[0].source,issue.id);
  assert.equal(jobs[0].board?.issue,issue.id);
  assert.equal(jobs[0].state,'ready');
  assert.match(jobs[0].outputs[0].answer,/CITY-947/);
  const current=await board('issues/'+issue.id);
  assert.equal(current.status,'in_review');
  if(discover){
    assert.ok(current.assigneeAgentId);
    assert.ok(jobs[0].goal.steps.length);
    assert.ok(jobs[0].outputs.every(o=>o.check.passed));
  }
  console.log(discover?'Unassigned task planned, staffed and checked':'Assigned task imported once and returned for review',issue.identifier);
}finally{await change({kind:'mirror',enabled:false});}
