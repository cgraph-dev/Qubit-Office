import {chromium} from 'playwright-core';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const p=await browser.newPage({viewport:{width:1700,height:910},locale:'en-US'});
const errors=[];
p.setDefaultTimeout(18000);
p.on('pageerror',e=>errors.push(e.message));
let posts=0;
try{
  const text='Agreed protocol for training.';
  const id='venue-host/prison/2';
  await p.route('**/api/city-team',async route=>{
    if(route.request().method()!=='GET')posts++;
    await route.fulfill({json:{version:10,members:[],jobs:[{
      state:'accepted',channel:'dm/'+id,at:1,id:'lesson',members:[{id,name:'Reviewer',role:'Reviewer',skills:['omc/reviews']}],
      brief:'Training',outputs:[{member:id,answer:text,model:'fixture',receipt:'receipt-42',file:{text,name:'lesson.md',sha256:createHash('sha256').update(text).digest('hex')}}]
    }]}});
  });
  await p.goto('http://127.0.0.1:4748/?city=1&lang=en');
  const panel=p.locator('.crew-sheet');
  const click=name=>panel.getByRole('button',{name,exact:true}).click();
  await p.locator('[data-building=prison]').click();
  await p.locator('.crew-left .crew-at').first().waitFor();
  await p.locator('.case-launch').click();
  await click('Start exercise');await click('Examine witness account');
  await click('Give the accused sole control of the complaint');
  await panel.locator('.case-risk').waitFor();
  await click('Reconsider response');await click('Use an independent reporting channel');
  await panel.locator('.case-safe').waitFor();
  await click('Close panel');
  await p.locator('.case-launch').click();await click('Resume exercise');
  await click('Draft private debrief');
  const draft=panel.locator('[data-city-draft]');
  assert.match(await draft.inputValue(),/University training/);
  await click('Follow');
  await p.locator('[data-panel=library]').first().click();
  await panel.getByLabel('Search library').fill('receipt-42');
  await panel.getByText('lesson.md',{exact:true}).click();
  await panel.getByText('File matches recorded hash').waitFor();
  assert.equal(await panel.getByLabel('Draft for').locator('option').count(),1);
  await click('Draft training exercise');
  assert.match(await draft.inputValue(),/University training[\s\S]*city:\/\/job\/lesson/);
  assert.equal(posts,0);
  assert.deepEqual(errors,[]);
  console.log('Room presence, exercise branches, resume, follow and verified private source reuse passed.');
}finally{await browser.close();}
