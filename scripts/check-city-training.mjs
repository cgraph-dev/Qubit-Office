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
      console.log(j.state,j.outputs.length,j.goal?.error??'',j.outputs.map(o=>o.check?.passed));
      return j;
    }
    await new Promise(resolve=>setTimeout(resolve,1500));
  }while(Date.now()<until);
  throw Error('Timed out waiting for local Strata');
}
await sync();
assert.equal(team.jobs.length,0);
await sync({kind:'run',channel:'room/school',approved:true,brief:'Give one short study tip about checking a sum, in one sentence.',members:[{id:'resident/Mika',name:'Mika',role:'Study coach',skills:['star/teach-me'],office:'school'}]});
const task=await wait();
assert.equal(task.state,'ready');
await sync({kind:'review',id:task.id,accepted:false,review:'For this practice round, include the worked example 8 + 5 = 13 and check with subtraction.'});
await sync({kind:'lesson',id:task.id,approved:true});
const lesson=await wait();
assert.equal(lesson.lessonOf,task.id);
assert.equal(lesson.state,'ready');
assert.equal(new Set(lesson.outputs.map(o=>o.member)).size,2);
assert.ok(lesson.outputs.every(o=>o.check?.passed&&o.check.receipt&&o.receipt&&o.file.sha256));
assert.equal(team.jobs[1].state,'returned');
console.log('Two local specialists completed a reviewed exercise on an isolated workspace.');
