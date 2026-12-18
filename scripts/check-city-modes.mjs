// Only the isolated preview. No approval or external action.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const url='http://127.0.0.1:4748';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const page=await browser.newPage({viewport:{width:1540,height:910},locale:'en-US'});
const api=page.request;
const panel=page.locator('.city-team');
const click=name=>panel.getByRole('button',{name,exact:true}).click();
const initial=(await (await api.get(url+'/api/health')).json()).demo;
async function mode(enabled){
  await page.goto('about:blank');
  assert.ok((await api.post(url+'/api/demo',{data:{enabled},headers:{Origin:url}})).ok());
  await page.goto(url+'/?city=1&lang=en');
  await panel.getByRole('button',{name:'Store',exact:true}).waitFor();
}
try{
  await mode(false);
  assert.equal(await panel.getByRole('button',{name:'Paper',exact:true}).count(),0);
  await click('Store');
  await panel.getByLabel('Workspace records').fill(JSON.stringify([{sku:'CHECK-12',item:'Local notebook',listing:'Local',stock:10,reserved:4,supplier:0}]));
  await click('Prepare review plan');
  await panel.getByText('Approve local work',{exact:true}).waitFor();
  assert.match(await panel.innerText(),/available 6/);
  await mode(true);
  await click('Paper');
  await panel.getByText('Compare simulated exits',{exact:true}).click();
  assert.match(await panel.innerText(),/Stop minus hold · -10¢/);
  await click('Store');
  await panel.getByText('Local checks',{exact:true}).waitFor();
  assert.match(await panel.innerText(),/LP-40/);
  assert.doesNotMatch(await panel.innerText(),/CHECK-12/);
  await mode(false);
  await click('Store');
  await panel.getByText('Approve local work',{exact:true}).waitFor();
  assert.match(await panel.innerText(),/CHECK-12/);
  assert.doesNotMatch(await panel.innerText(),/LP-40/);
  await click('Cancel');
  await panel.getByLabel('Workspace records').waitFor();
  console.log('Isolated import, demo fixture and return to owner plan passed');
}finally{
  await api.post(url+'/api/demo',{data:{enabled:initial},headers:{Origin:url}});
  await browser.close();
}
