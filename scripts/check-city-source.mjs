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
const person={id:'resident/Mika',name:'Mika',role:'QA',skills:['omc/reviews'],office:'studio'};
const action={kind:'run',members:[person],channel:'room/studio',brief:'Write the reference amber-lake-42 exactly. One line only.',approved:true,worker:true};
await sync(action);
const source=await wait();
assert.equal(source.state,'ready');
const {file,receipt}=source.outputs[0];
assert.ok(file.text.includes('amber-lake-42'));
await sync({kind:'review',id:source.id,accepted:true,review:'Automated source test. Exact reference present.'});
const brief=['Return just the reference code from the verified source.','Source: city://job/'+source.id+'/'+file.name,'SHA-256: '+file.sha256,'Receipt: '+receipt].join('\n');
const reuse={...action,channel:'dm/'+person.id,brief};
const refused=async(h,version)=>{
  const response=await fetch(origin+'/api/city-team',{headers:h,method:'POST',body:JSON.stringify({version,action:reuse})});
  assert.equal(response.status,409);
};
await refused({...headers,'X-City-Workspace':randomUUID()},0);
await sync(reuse);
const retrieved=await wait();
assert.equal(retrieved.state,'ready');
assert.ok(retrieved.outputs[0].answer.includes('amber-lake-42'));
assert.ok(!retrieved.brief.includes('amber-lake-42'));
await sync({kind:'withdraw',id:source.id});
await refused(headers,team.version);
console.log(JSON.stringify({source:source.id,receipt,retrieved:retrieved.outputs[0].receipt,withdrawal:'denied',otherWorkspace:'denied'}));
