// Runs one approved local routine in a fresh workspace, then disables recurrence.
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
const url=(process.env.CITY_URL||'http://127.0.0.1:4748')+'/api/city-team';
const headers={'Content-Type':'application/json','X-City-Workspace':randomUUID()};
async function request(action){
  const read=await fetch(url,{headers});
  const state=await read.json();
  if(!action)return state;
  const r=await fetch(url,{method:'POST',headers,body:JSON.stringify({version:state.version,action})});
  assert.equal(r.status,200);
  return r.json();
}
await request({kind:'routine',office:'school',minutes:10080,skill:'star/flashcards',brief:'Give one flashcard teaching a visitor how to read a street sign. Maximum 20 words.'});
try{
  for(let i=0;i<260;i++){
    const t=await request();
    if(t.jobs[0]?.state==='working'||!t.jobs.length){await wait(2000);continue;}
    const j=t.jobs[0];
    assert.equal(j.state,'ready');
    assert.equal(j.outputs.length,3);
    assert.equal(new Set(j.members.map(m=>m.id)).size,2);
    assert.ok(j.members.every(m=>m.office==='school'));
    assert.equal(j.outputs.every(o=>o.usage.cost===0),true);
    console.log('Staffed, executed and awaiting review',j.outputs.length);
    break;
  }
  assert.equal((await request()).jobs[0]?.state,'ready');
}finally{
  await request({kind:'pause',paused:true});
}
await request({kind:'mirror',enabled:true});
try{
  for(let i=0;i<28;i++){
    if((await request()).jobs[0].board)break;
    await wait(2000);
  }
  const j=(await request()).jobs[0];
  assert.ok(j.board?.issue);
  console.log('Paperclip auto sync',j.board.label);
}finally{
  await request({kind:'mirror',enabled:false});
}
