// Explicit integration check against local Strata, Qubit CLI and a private Paperclip instance.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const url=process.env.CITY_URL||'http://127.0.0.1:4748';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await browser.newPage({locale:'en-US',viewport:{width:1540,height:910}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const panel=p.locator('.city-team');
  const button=name=>panel.getByRole('button',{name,exact:true});
  p.setDefaultTimeout(18000);
  await p.goto(url+'/?city=1&lang=en');
  await button('People').click();
  await panel.getByText('Find a specialist',{exact:true}).click();
  await panel.getByLabel('Office',{exact:true}).selectOption('studio');
  await panel.getByLabel('Skills',{exact:true}).selectOption('omc/reviews');
  await button('Auto hire').click();
  await panel.getByText('Inspect repository',{exact:true}).click();
  await panel.getByLabel('Inspect repository',{exact:true}).selectOption('git');
  await panel.getByLabel('Qubit CLI · Strata').check();
  await panel.getByPlaceholder('Message',{exact:true}).fill('Start with CITY-718. In one sentence, summarize the Git status supplied.');
  await button('Send · Strata').click();
  const job=panel.locator('article').first();
  await job.getByText(/sha256:/).waitFor({timeout:170000});
  assert.match(await job.locator('p').last().innerText(),/CITY-718/);
  await button('Share task with Paperclip').click();
  await job.getByText(/pending/).waitFor();
  const read=()=>p.evaluate(async()=>await (await fetch('/api/city-team',{headers:{'X-City-Workspace':localStorage.getItem('office.city.workspace')}})).json());
  const state=await read();
  const j=state.jobs[0];
  assert.equal(j.channel,'room/studio');
  assert.equal(j.members[0].office,'studio');
  assert.equal(j.outputs[0].usage.cost,0);
  assert.ok(j.outputs[0].usage.calls>=1);
  const board='http://127.0.0.1:3149';
  const review=await fetch(board+'/api/approvals/'+j.board.approval+'/approve',{method:'POST',
    headers:{origin:board,'Content-Type':'application/json'},body:JSON.stringify({decisionNote:'CITY-718 checked'})});
  assert.equal(review.ok,true);
  await button('Sync review').click();
  await job.getByText('CITY-718 checked',{exact:true}).waitFor();
  await p.reload();
  await button('Tasks').click();
  await panel.getByText('CITY-718 checked',{exact:true}).waitFor();
  assert.equal((await read()).jobs[0].state,'accepted');
  assert.deepEqual(errors,[]);
  console.log('Auto hire, Git, Qubit CLI, Strata, Paperclip approval and reload passed',j.board.label,j.outputs[0].receipt.slice(0,20));
}finally{await browser.close();}
