// Isolated development workspace. Stop at the plan. No production dispatch.
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
const url='http://127.0.0.1:4748';
const headers={Origin:url,'Content-Type':'application/json','X-City-Workspace':randomUUID(),'X-City-Proof':randomUUID()};
async function request(kind,revision,text){
  const r=await fetch(url+'/api/city-team',{method:'POST',headers,
    body:JSON.stringify({action:{kind:'mansion'},command:{kind,revision,text,key:randomUUID(),...(kind==="council"?{sources:"Library notice, 18 December",guests:["editor","analyst"]}:{})}})});
  const s=await r.json();
  assert.ok(r.ok,s.errorCode);
  return s;
}
async function until(expected){
  for(let i=0;i<500;i++){
    const s=await request('read');
    if(s.status===expected)return s;
    assert.ok(['running','queued'].includes(s.status),s.error||s.status);
    await wait(3000);
  }
  throw Error('Council timeout');
}
const start=await request('read');
await request('chat',start.revision,'Hello Nora. Please reply in one sentence.');
const chat=await until('idle');
assert.equal(chat.work.length,0);
assert.ok(chat.thread.at(-1).run);
console.log('Greeting',chat.thread.at(-1).run);
await request('council',chat.revision,'Propose a short letter inviting Alex to a library reading. Keep each contribution under 35 words.');
const result=await until('approval');
assert.equal(result.work.length,0);
assert.deepEqual(result.meeting.map(m=>m.author),['editor','analyst','editor','nora']);
assert.equal(new Set(result.meeting.map(m=>m.session)).size,4);
assert.ok(result.meeting.every(m=>m.run&&m.cost===0));
console.log('Council',result.project,result.meeting.map(m=>m.run).join(' '));
assert.equal(result.minutes[0].sources,'Library notice, 18 December');
assert.equal(result.minutes[0].thread.length,4);
assert.ok(result.minutes[0].decision);
console.log('Archived minutes',result.minutes[0].dissent.length,result.minutes[0].questions.length);
