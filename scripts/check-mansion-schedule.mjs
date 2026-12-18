// Disposable local owner, no production queue. One immediate and one scheduled delivery.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
const url='http://127.0.0.1:4748';
const workspace=randomUUID(),proof=randomUUID();
async function request(kind='read',revision,hash){
  const res=await fetch(url+'/api/city-team',{method:'POST',headers:{Origin:url,'Content-Type':'application/json',
    'X-City-Workspace':workspace,'X-City-Proof':proof},body:JSON.stringify({action:{kind:'mansion'},
    command:{kind,key:randomUUID(),revision,hash}})});
  const s=await res.json();
  assert.ok(res.ok,s.errorCode);
  return s;
}
async function review(n){
  for(let i=0;i<220;i++){
    const s=await request();
    if(s.status==='review'&&s.board.length===n)return s;
    if(['failed','interrupted'].includes(s.status))throw Error(s.error);
    await wait(3000);
  }
  throw Error('Timed out waiting for review');
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage({viewport:{width:1540,height:910},locale:'en-US'});
  await page.addInitScript(([workspace,proof])=>{
    localStorage.setItem('office.city.workspace',workspace);
    localStorage.setItem('office.city.proof.'+workspace,proof);
  },[workspace,proof]);
  await page.goto(url+'/?city=1&lang=en');
  const panel=page.locator('.city-team');
  const click=name=>panel.getByRole('button',{name,exact:true}).click();
  await click('Mansion');
  await panel.getByLabel('Conversation mode').selectOption('plan');
  await panel.getByText('Deadline and schedule',{exact:true}).click();
  await panel.getByLabel('Hours per delivery').fill('6');
  await panel.getByLabel('Repeat after the first delivery').check();
  await panel.getByLabel('Local time').fill(new Date(Date.now()+90000).toISOString().slice(11,16));
  await panel.getByLabel('Time zone').fill('UTC');
  await panel.getByLabel('If missed').selectOption('once');
  await panel.getByPlaceholder('Ask a question or describe a letter').fill(
    'Write a letter from Nora inviting Alex to a library event. Choose your own wording. Use the names Alex and Nora.');
  await click('Send request');
  await panel.getByText('Approve this plan',{exact:true}).waitFor();
  const proposal=await request();
  assert.equal(proposal.plan.hours,6);
  assert.equal(proposal.plan.repeat.count,1);
  const started=page.waitForResponse(r=>r.request().postDataJSON()?.command?.kind==='approve');
  await click('Approve this plan');
  assert.equal((await started).status(),200);
}finally{await browser.close();}
const first=await review(1);
assert.ok(first.passed,'First delivery requires revision');
const accepted=await request('accept',first.revision,first.hash);
const delay=accepted.schedule.next*1000-Date.now();
console.log('First release',first.board[0].task,first.board[0].run_id,first.board[0].review_run);
// No read or browser connection wakes the workspace during this window.
await wait(Math.max(0,delay)+40000);
const scheduled=await request();
assert.equal(scheduled.board.length,2);
assert.ok(scheduled.heartbeat>=accepted.schedule.next);
const second=await review(2);
assert.ok(second.passed,'Scheduled delivery requires revision');
assert.ok(!second.schedule);
assert.equal(second.unsettled,0);
assert.equal(new Set(second.board.flatMap(b=>[b.run_id,b.review_run])).size,4);
for(const b of second.board)assert.ok(b.cost===0&&b.review_cost===0&&b.status==='accepted');
await request('accept',second.revision,second.hash);
console.log('Scheduled release',second.board[0].task,second.board[0].run_id,second.board[0].review_run);
