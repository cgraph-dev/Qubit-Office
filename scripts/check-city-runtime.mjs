// Local owner smoke. No assignment, model call, credential or receipt write.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const url='http://127.0.0.1:4747';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await browser.newPage({locale:'en-US',viewport:{width:1540,height:910}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(45000);
  const panel=p.locator('.city-team');
  await p.goto(url+'/?city=1&lang=en');
  const inventory=p.waitForResponse(r=>r.url().endsWith('/api/city-team')&&r.request().postDataJSON()?.action?.kind==='runtime');
  await panel.getByRole('button',{name:'Qubit',exact:true}).click();
  const response=await inventory;
  assert.equal(response.status(),200);
  const r=await response.json();
  assert.ok(r.seats.length && r.skills.length);
  const seat=r.seats.find(s=>s.status==='active'&&s.seat_type==='worker');
  assert.ok(seat.model&&seat.provider&&r.caps);
  const scope=panel.locator('.crew-runtime details').filter({hasText:'Seat #'+seat.id+' ·'}).first();
  await scope.locator('summary').click();
  const details=await scope.innerText();
  assert.ok(details.includes(seat.model)&&details.includes(seat.provider)&&details.includes('Budget')&&details.includes('Supervisor'));
  await panel.getByLabel('Qubit skill').selectOption(r.skills[0]);
  await panel.locator('.crew-runtime textarea').fill('Review this test draft');
  await panel.locator('.crew-runtime button').filter({hasText:seat.slug+' ·'}).first().click();
  await panel.locator('.crew-native textarea').first().waitFor();
  assert.ok((await panel.locator('.crew-native textarea').first().inputValue()).includes(r.skills[0]));
  const tasks=panel.locator('.ui-qubit-tasks summary');
  const queue=p.waitForResponse(res=>res.url().endsWith(encodeURIComponent('qubit:'+r.profile+':'+seat.id)+'/qubit-tasks'));
  await tasks.click();
  assert.equal((await queue).status(),200);
  assert.deepEqual(errors,[]);
  console.log('Seat draft and native task queue OK',r.seats.length,r.skills.length);
}finally{await browser.close();}
