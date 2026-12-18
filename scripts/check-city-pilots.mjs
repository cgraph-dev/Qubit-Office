// Fresh development owners. Local drafts only, no sending or publication.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const url='http://127.0.0.1:4748';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
async function pilot(name){
  const page=await browser.newPage({viewport:{width:1540,height:910},locale:'en-US'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const panel=page.locator('.city-team');
  const click=text=>panel.getByRole('button',{name:text,exact:true}).click();
  await page.goto(url+'/?city=1&lang=en');
  await click(name);
  await panel.getByText('Local checks',{exact:true}).waitFor();
  const fixture=await panel.innerText();
  assert.match(fixture,name==='Paper'?/Sell · prior stop filled/:name==='SaaS'?/404 → 200/:/Supplier · Unavailable/);
  await click('Prepare review plan');
  await click('Approve local work');
  await panel.getByText('Task #1',{exact:true}).waitFor();
  console.log(name,'running');
  await panel.getByRole('button',{name:'Request changes'}).waitFor({timeout:620000});
  const accepted=await panel.getByRole('button',{name:'Accept internal draft'}).count();
  if(accepted){
    await click('Accept internal draft');
    await panel.getByText('Prepare review plan',{exact:true}).waitFor();
  }
  await page.reload();
  console.log(name,'reviewed');await click('Reports');
  await panel.getByText('Pending decisions · now',{exact:true}).waitFor();
  await panel.getByLabel('Reporting window').selectOption('1');
  await panel.getByText('Provider receipts',{exact:true}).click();
  await panel.locator('summary').filter({hasText:'#1 ·'}).first().click();
  const text=await panel.innerText();
  assert.match(text,/1 tasks opened/);
  assert.match(text,/\$0.00 settled · 0 charges unknown/);
  assert.match(text,name==='Paper'?/stop latched/:name==='SaaS'?/D-12/:/LP-40/);
  assert.equal(new Set(text.match(/run_[a-f0-9]+/g)).size,2);
  assert.deepEqual(errors,[]);
  console.log(name,accepted?'accepted internally':'held for correction',...new Set(text.match(/run_[a-f0-9]+/g)));
  await page.close();
}
const api=await browser.newContext();
const setDemo=async enabled=>assert.ok((await api.request.post(url+'/api/demo',{data:{enabled},headers:{Origin:url}})).ok());
const before=(await (await api.request.get(url+'/api/health')).json()).demo;
try{
  await setDemo(true);
  const results=await Promise.allSettled((process.argv.includes('--paper')?['Paper']:['SaaS','Store','Paper']).map(pilot));
  for(const r of results)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1;}
}finally{await setDemo(before);await browser.close();}
