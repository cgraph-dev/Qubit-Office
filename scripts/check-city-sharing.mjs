import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const url=process.env.CITY_URL||'http://127.0.0.1:4748';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const open=async()=>{
    const page=await browser.newPage({locale:'en-US',viewport:{width:1540,height:910}});
    page.setDefaultTimeout(18000);
    await page.goto(url+'/?city=1&lang=en');
    await page.locator('.city-team').getByText('Shared team',{exact:true}).click();
    return page;
  };
  const page=await open();
  const panel=page.locator('.city-team');
  await panel.getByText('Create 10-minute invite',{exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('.city-team input[placeholder="Invitation code"]')?.value);
  const code=await panel.getByPlaceholder('Invitation code').inputValue();
  const guest=await open();
  const other=guest.locator('.city-team');
  await other.getByPlaceholder('Invitation code').fill(code);
  await other.getByText('Join with code',{exact:true}).click();
  await guest.waitForFunction(()=>localStorage.getItem('office.city.workspace.joined'));
  await other.getByText('Shared team',{exact:true}).click();
  await other.getByText('Return to my team',{exact:true}).waitFor();
  await panel.getByText('People',{exact:true}).click();
  await panel.getByText('Find a specialist',{exact:true}).click();
  await panel.getByLabel('Office',{exact:true}).selectOption('studio');
  await panel.getByText('Auto hire',{exact:true}).click();
  const room=page.locator('canvas.town-native');
  await room.waitFor();
  await guest.waitForFunction(()=>document.querySelector('[data-building=studio] small')?.textContent!=='›');
  // The building card contains both the staffing count and the role summary.
  // Assert the count card without relying on strict mode choosing between both.
  assert.ok((await other.locator('[data-building=studio] small').first().innerText()).length);
  await page.waitForFunction(()=>localStorage.getItem('office.venue.2.studio'));
  const epoch=await page.evaluate(()=>localStorage.getItem('office.scene.start.studio'));
  await page.reload();
  await panel.locator('[data-building=studio]').click();
  await page.locator('canvas.town-native[data-resumed=true]').waitFor();
  assert.ok(epoch);
  assert.equal(await page.evaluate(()=>localStorage.getItem('office.scene.start.studio')),epoch);
  console.log('Two browser profiles, invitation, staffing sync, room checkpoint and scene timing passed');
}finally{await browser.close();}
