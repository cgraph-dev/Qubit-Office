import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const p=await browser.newPage({viewport:{width:1750,height:920},locale:'en-US'});
const errors=[];
p.setDefaultTimeout(12000);
p.on('pageerror',e=>errors.push(e.message));
let loads=0;
p.on('load',()=>loads++);
try{
  await p.goto('http://127.0.0.1:4748/?city=1&lang=en');
  const sheet=p.locator('.crew-sheet'),directory=p.locator('.crew-directory');
  await directory.locator('[data-building=prison]').click();
  await p.locator('.crew-left .crew-person').first().click();
  const profile=sheet.locator('.crew-profile');
  await profile.waitFor();
  assert.ok((await sheet.boundingBox()).x<(await directory.boundingBox()).x);
  const open=()=>profile.getByRole('button',{name:'Terminal'}).click();
  await open();
  const input=sheet.getByLabel('Terminal prompt');
  await input.fill('/skills');await input.press('Enter');
  await sheet.locator('.crew-response:not(:empty)').waitFor();
  if(process.env.CITY_STRATA_TEST==='1'){
    assert.equal(await sheet.getByLabel('Terminal worker').inputValue(),'strata');
    await input.fill('Reply with just the word READY.');await input.press('Enter');
    await sheet.locator('.crew-stream .crew-stamp').filter({hasText:/chatcmpl|strata/i}).first().waitFor({timeout:90000});
  }
  await input.fill('Draft 1');await input.press('Escape');
  await profile.waitFor();await open();
  assert.equal(await input.inputValue(),'Draft 1');
  await p.setViewportSize({width:390,height:790});
  await p.waitForTimeout(300);
  const bounds=await sheet.boundingBox();
  assert.ok(bounds.x>=0&&bounds.x+bounds.width<=390);
  await sheet.getByLabel('Close panel').click();
  await directory.waitFor();
  assert.equal(loads,1);
  assert.deepEqual(errors,[]);
  console.log('Visitor profile, console, draft, narrow view and in-place navigation passed');
}finally{await browser.close();}
