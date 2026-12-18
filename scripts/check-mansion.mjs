// Launch only against the private development server and its dedicated Strata seats.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {randomUUID} from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
const url='http://127.0.0.1:4748';
const workspace=randomUUID(),proof=randomUUID();
async function request(command,secret=proof){
  return fetch(url+'/api/city-team',{method:'POST',headers:{Origin:url,'Content-Type':'application/json',
    'X-City-Workspace':workspace,'X-City-Proof':secret},body:JSON.stringify({action:{kind:'mansion'},command})});
}
async function read(){
  const response=await request({kind:'read'});
  assert.equal(response.status,200);
  return response.json();
}
async function awaitState(expect){
  for(let i=0;i<320;i++){
    const s=await read();
    if(s.status===expect)return s;
    if(!['running','queued'].includes(s.status))throw Error(s.status+' '+s.error);
    await wait(2500);
  }
  throw Error('worker timeout');
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const open=async()=>{
    const page=await browser.newPage({viewport:{width:1540,height:910},locale:'en-US'});
    await page.addInitScript(([workspace,proof])=>{
      localStorage.setItem('office.city.workspace',workspace);
      localStorage.setItem('office.city.proof.'+workspace,proof);
    },[workspace,proof]);
    await page.goto(url+'/?city=1&lang=en');
    await page.locator('.city-team').getByRole('button',{name:'Mansion',exact:true}).click();
    await page.locator('.mansion-flow > textarea').first().waitFor({state:'attached'});
    return page;
  };
  const page=await open();
  const panel=page.locator('.city-team');
  await panel.getByLabel('Conversation mode').selectOption('plan',{timeout:15000});
  await panel.locator('.mansion-flow > textarea').fill(
    'Write a short friendly English invitation from Nora to Alex for the Qubit City open house on Saturday at noon. Mention the library. Sign as Nora.');
  await panel.getByText('Send request',{exact:true}).click();
  await panel.getByText('Approve this plan',{exact:true}).waitFor();
  const proposal=await read();
  assert.equal(proposal.work.length,0);
  assert.equal((await request({kind:'read'},randomUUID())).status,403);
  const deny=await request({kind:'approve',revision:proposal.revision,key:randomUUID(),grant:'wrong'});
  assert.equal(deny.status,409);
  await panel.getByText('Approve this plan',{exact:true}).click();
  await panel.getByText('Cancel',{exact:true}).first().waitFor();
  while((await read()).status==='approval')await wait(250);
  await page.close();
  console.log('Closed the City page during native work');
  const first=await awaitState('review');
  assert.equal(first.work.length,1);
  console.log('Draft',first.project,first.work[0].run_id,first.passed);
  const second=await open();
  const ui=second.locator('.city-team');
  await ui.locator('.mansion-flow > textarea').fill('Change the meeting time to 2 pm, replacing noon. Include the exact words "2 pm".');
  await ui.getByText('Request revision',{exact:true}).click();
  await ui.getByText('Approve this plan',{exact:true}).click();
  while((await read()).status==='approval')await wait(250);
  const revised=await awaitState('review');
  assert.equal(revised.project,first.project);
  assert.equal(revised.work.length,2);
  assert.match(revised.artifact,/2\s*p\.?m/i);
  assert.ok(revised.passed);
  await ui.getByText('Accept letter',{exact:true}).click();
  const done=await awaitState('accepted');
  const runs=done.thread.filter(t=>t.run);
  assert.equal(new Set(runs.map(t=>t.run)).size,4);
  assert.ok(runs.every(r=>r.cost===0));
  assert.equal(done.unsettled,0);
  assert.equal(done.events.length,done.revision);
  console.log('Accepted',done.project,done.hash,done.path);
  console.log('Receipts',runs.map(t=>t.run).join(' '));
  if(process.env.MANSION_OUTPUT){
    const fs=await import('node:fs/promises');
    await fs.writeFile(process.env.MANSION_OUTPUT,done.artifact,{mode:0o600});
  }
}finally{await browser.close();}
