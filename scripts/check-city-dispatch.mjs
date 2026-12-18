import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
const origin='http://127.0.0.1:4748';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const workspace=randomUUID();
const errors=[];
try{
  const p=await browser.newPage({viewport:{width:1840,height:950},locale:'en-US'});
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(18000);
  await p.addInitScript(id=>localStorage.setItem('office.city.workspace',id),workspace);
  await p.goto(origin+'/?city=1&lang=en');
  const sheet=p.locator('.crew-sheet');
  await p.locator('.crew-ceo').click();
  if(process.env.CITY_REVIEWER==='gemma')await sheet.getByLabel(/Independent risk review/).check();
  await sheet.getByLabel('Message the CEO').fill('Create one short internal customer support checklist for delayed shipments. One step only, three bullet points. Do not contact anyone.');
  await sheet.getByText('Send to CEO and dispatch',{exact:true}).click();
  const read=async()=>await (await p.request.get(origin+'/api/city-team',{headers:{'X-City-Mode':'live','X-City-Workspace':workspace}})).json();
  console.log(workspace);
  let job,stage='';
  for(let i=0;i<320;i++){
    await p.waitForTimeout(2000);
    job=(await read()).jobs[0];
    if(!job){if(i>6)throw Error('Missing project '+errors.join(','));continue;}
    const dispatch=job.goal.dispatch;
    const current=dispatch.find(t=>!t.receipt)?.key??('execution-'+job.outputs.length);
    if(stage!==current){
      console.log(current,job.state,job.goal.error??'');
      stage=current;
    }
    if(job.state!=='working')break;
  }
  assert.ok(['ready','returned'].includes(job.state),job.goal.error??job.state);
  const speakers=job.goal.dispatch;
  assert.ok(speakers.length>=4);
  assert.deepEqual(speakers.slice(0,3).map(t=>t.key),['ceo','operations','risk']);
  if(process.env.CITY_REVIEWER==='gemma')assert.equal(speakers[2].model,'Ollama · gemma4:e2b');
  const receipts=[...speakers,...job.outputs];
  assert.ok(receipts.every(t=>t.receipt&&t.usage?.calls>0&&t.usage.cost===0));
  assert.equal(new Set(receipts.map(t=>t.usage.session)).size,receipts.length);
  const office=speakers[3].office;
  await sheet.getByRole('button',{name:'Close panel'}).click();
  await p.locator('[data-building="'+office+'"]').click();
  await p.locator('.crew-left [data-room*="/job/'+job.id+'/"]').first().waitFor();
  await p.locator('.ops-row').first().click();
  await sheet.locator('[data-job="'+job.id+'"]').waitFor();
  await p.screenshot({path:'/tmp/dispatch.png'});
  assert.deepEqual(errors,[]);
  await writeFile('/tmp/dispatch.json',JSON.stringify({workspace,id:job.id,state:job.state,turns:receipts.map(({member,model,receipt,usage})=>({member,model,receipt,usage})),office},null,2),{mode:0o600});
  console.log(job.state,receipts.length,office);
}finally{await browser.close()}
