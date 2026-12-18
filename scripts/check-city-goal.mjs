// Runs a real local plan in a fresh browser workspace. No remote publication.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const url=process.env.CITY_URL||'http://127.0.0.1:4748';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await browser.newPage({locale:'en-US',viewport:{width:1540,height:910}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(20000);
  const panel=p.locator('.city-team');
  const tab=async name=>panel.getByRole('button',{name,exact:true}).click();
  await p.goto(url+'/?city=1&lang=en');
  await tab('Tasks');
  await panel.getByText('New goal',{exact:true}).click();
  await panel.getByLabel('Goal office').selectOption('school');
  await panel.getByPlaceholder('Describe the result you want').fill('Use two steps. First create a short lesson about Paris and Rome. Then make two flashcards with those capital cities and their countries, one question and answer per line.');
  await tab('Run goal');
  const state=()=>p.evaluate(async()=>await(await fetch('/api/city-team',{headers:{'X-City-Workspace':localStorage.getItem('office.city.workspace')}})).json());
  await panel.locator('article').first().waitFor();
  await p.reload();
  await tab('Tasks');
  let job,last='';
  for(let i=0;i<240;i++){
    job=(await state()).jobs[0];
    const key=[job.state,job.goal.steps.length,job.outputs.length].join('/');
    if(key!==last)console.log(key);
    last=key;
    if(job.state!=='working')break;
    await p.waitForTimeout(1000);
  }
  assert.equal(job.state,'ready');
  assert.ok(job.goal.steps.length>=2);
  assert.equal(job.goal.steps.length,job.outputs.length);
  assert.ok(job.outputs.every(o=>o.check.passed&&o.check.receipt&&o.file.sha256.length===64));
  const result=job.outputs.at(-1);
  assert.match(result.answer,/Paris/i);
  assert.match(result.answer,/Rome/i);
  const download=p.waitForEvent('download');
  await panel.getByText('↓ '+result.file.name,{exact:true}).click();
  assert.equal((await download).suggestedFilename(),result.file.name);
  assert.deepEqual(errors,[]);
  console.log('Staffing, review, handoff and download passed',result.file.name);
}finally{await browser.close();}
