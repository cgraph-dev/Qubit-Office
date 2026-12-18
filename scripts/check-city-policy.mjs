import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:4747';
const headers={Origin:origin,'Content-Type':'application/json','X-City-Workspace':randomUUID(),'X-City-Mode':'live'};
let team;
async function sync(action){
  const res=await fetch(origin+'/api/city-team',{headers,method:action?'POST':'GET',body:action?JSON.stringify({version:team.version,action}):undefined});
  assert.equal(res.status,200,action?.kind);
  team=await res.json();
  return team.jobs[0];
}
async function wait(){
  const until=Date.now()+240000;
  do{
    const j=await sync();
    if(j.state!=='working'){
      return j;
    }
    await new Promise(resolve=>setTimeout(resolve,1500));
  }while(Date.now()<until);
  throw Error('Timed out waiting for local Strata');
}
await sync();
assert.equal(team.jobs.length,0);
const author={id:'resident/Mika',name:'Mika',role:'Policy editor',skills:['star/support-replies'],office:'studio'};
const reviewer={id:'resident/Theo',name:'Theo',role:'Service reviewer',skills:['omc/client_relations'],office:'studio'};
const task=(member,brief,parent)=>({kind:'run',channel:'room/studio',worker:true,approved:true,brief,parent,members:[member]});
async function conflict(action,version=team.version){
  const res=await fetch(origin+'/api/city-team',{headers,method:'POST',body:JSON.stringify({version,action})});
  assert.equal(res.status,409);
}
async function reconnect(){
  const res=await fetch(origin+'/api/city-team',{headers:{...headers,Connection:'close'}});
  assert.equal(res.status,200);
  const reopened=await res.json();
  assert.equal(reopened.version,team.version);
  assert.deepEqual(reopened.jobs,team.jobs);
}
await sync(task(author,'Synthetic policy exercise. Write one internal sentence about delayed shipments. No customer contact.'));
const draft=await wait();
assert.equal(draft.state,'ready');
await reconnect();
const version=team.version;
await sync({kind:'review',id:draft.id,accepted:false,review:'Include a concrete verification step. Do not promise any outcome.'});
await conflict({kind:'review',id:draft.id,accepted:true,review:'Stale acceptance'},version);
await reconnect();
const revision=task(author,'Return only the corrected sentence: Verify the shipment record before responding.',draft.id);
await conflict({...revision,members:[reviewer]});
await conflict({...revision,approved:false});
const before=team.version;
await sync(revision);
await conflict(revision,before);
const revised=await wait();
assert.equal(revised.state,'ready');
assert.match(revised.outputs[0].answer,/verify the shipment record before responding/i);
const accept={kind:'review',id:revised.id,accepted:true,review:'Synthetic test passed. The revision explicitly verifies shipment records.'};
await sync(accept);
await conflict(accept);
await reconnect();
const continuation=task(reviewer,'Read the approved sentence above. What record must be verified? Answer in two words.',revised.id);
const gate=team.version;
await sync(continuation);
await conflict(continuation,gate);
const final=await wait();
assert.equal(final.state,'ready');
assert.match(final.outputs[0].answer,/shipment record/i);
assert.equal(team.jobs.length,3);
const receipts=team.jobs.map(j=>j.outputs[0]);
assert.equal(new Set(receipts.map(o=>o.usage.session)).size,3);
assert.ok(receipts.every(o=>o.usage.calls>0&&o.usage.cost===0));
const other=await fetch(origin+'/api/city-team',{headers:{...headers,'X-City-Workspace':randomUUID()}});
assert.deepEqual((await other.json()).jobs,[]);
console.log(JSON.stringify({workspace:headers['X-City-Workspace'],jobs:team.jobs.map(j=>({id:j.id,parent:j.parent,state:j.state,receipt:j.outputs[0].receipt,member:j.outputs[0].member}))}));
