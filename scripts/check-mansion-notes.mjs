// Fresh local profile only. No provider calls or changes to existing notebooks.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const url='http://127.0.0.1:4748';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage({locale:'en-US',viewport:{width:1540,height:910}});
  await page.addInitScript(()=>localStorage.setItem('qubit-office:workrooms:v1',JSON.stringify([
    ['hotel:0',{title:'Front desk',place:'hotel',notes:['Idea A','Plan B','Report C'],desks:['','','']}]])));
  await page.goto(url+'/?city=1&lang=en');
  const panel=page.locator('.city-team');
  const click=name=>panel.getByRole('button',{name,exact:true}).click();
  const notebooks=()=>panel.locator('summary').filter({hasText:'Room notebooks'}).click();
  await click('Mansion');
  await notebooks();
  await panel.getByLabel('Source room').selectOption('hotel:0');
  await click('Preview changes');
  assert.match(await panel.innerText(),/Plan B/);
  await click('Save copy');
  await panel.getByText('Work and receipts · revision 1').waitFor();
  await notebooks();
  await panel.getByLabel('Restore room notes').setInputFiles({name:'notes.json',mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify({notes:{'hotel:0':['Idea A','Plan D','Report C']}}))});
  await panel.getByText('Plan B → Plan D').waitFor();
  await click('Restore this notebook');
  await panel.getByText('Work and receipts · revision 2').waitFor();
  await page.reload();
  await click('Mansion');
  await notebooks();
  await panel.locator('summary').filter({hasText:'hotel:0'}).click();
  assert.match(await panel.innerText(),/Plan D/);
  assert.match(await page.evaluate(()=>localStorage.getItem('qubit-office:workrooms:v1')),/Plan B/);
  console.log('Room preview, conflict, restore, reload and original preservation passed');
}finally{await browser.close();}
