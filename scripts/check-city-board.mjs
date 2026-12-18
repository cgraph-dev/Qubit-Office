import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:4748';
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
// Fresh synthetic workspace on the isolated preview, private loopback board only.
const board='http://127.0.0.1:3149';
async function api(path,patch){
  const res=await fetch(board+'/api/'+path,{method:patch?'PATCH':'GET',headers:{Origin:board,'Content-Type':'application/json'},redirect:'error',body:patch?JSON.stringify(patch):undefined});
  assert.ok(res.ok,String(res.status));
  return res.json();
}
const health=await api('health');
assert.equal(health.deploymentMode,'local_trusted');
assert.equal(health.deploymentExposure,'private');
const member={id:'resident/Mika',name:'Mika',role:'QA',skills:['omc/reviews'],office:'studio'};
await sync({kind:'run',approved:true,worker:true,channel:'room/studio',members:[member],brief:'Synthetic board test. In one short sentence explain review queues.'});
const job=await wait();
assert.equal(job.state,'ready');
assert.equal(job.outputs[0].usage.cost,0);
const link={kind:'sync',id:job.id};
const first=await sync(link);
assert.ok(first.board,!first.boardError?'Missing board':first.boardError);
const {issue,approval}=first.board;
const remote=await api('issues/'+issue);
const path='companies/'+remote.companyId+'/';
const second=await sync(link);
assert.deepEqual(second.board,first.board);
assert.equal(second.boardError,undefined);
const changed=remote.title+' (external revision)';
await api('issues/'+issue,{title:changed});
const conflict=await sync(link);
assert.equal(conflict.boardError,'conflict');
assert.equal((await api('issues/'+issue)).title,changed);
assert.equal(conflict.state,'ready');
assert.equal((await api('approvals/'+approval)).status,'pending');
await api('issues/'+issue,{title:remote.title});
const done=await sync({kind:'review',id:job.id,review:'Automated synthetic test only. No action requested.',accepted:false});
assert.equal(done.boardError,undefined);
assert.equal(done.board.status,'rejected');
assert.equal((await api('issues/'+issue)).status,'backlog');
assert.equal((await api(path+'issues')).filter(i=>i.title===remote.title).length,1);
assert.equal((await api(path+'approvals')).filter(a=>a.payload?.cityJob===job.id).length,1);
assert.equal((await sync(link)).outputs[0].receipt,job.outputs[0].receipt);
console.log(JSON.stringify({job:job.id,issue,approval,receipt:job.outputs[0].receipt,status:done.board.status,spent:done.board.spent,budget:done.board.budget}));
