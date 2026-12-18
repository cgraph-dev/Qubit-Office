// Fresh private workspace, no agent calls. Shorten only the stale-snapshot timeout.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage({viewport:{width:1540,height:910},locale:'en-US'});
  await page.addInitScript(()=>{
    const wait=window.setTimeout.bind(window);
    window.setTimeout=(fn,ms,...args)=>wait(fn,ms===300000?600:ms,...args);
  });
  const panel=page.locator('.city-team');
  const click=name=>panel.getByRole('button',{name,exact:true}).click();
  await page.goto('http://127.0.0.1:4748/?city=1&lang=en');
  await click('Reports');
  await panel.getByText('No provider receipts in this window').waitFor();
  await panel.getByText(/Stale snapshot/).waitFor();
  await page.route('**/api/city-team',route=>route.request().postDataJSON()?.command?.kind==='reports'
    ?route.abort():route.continue());
  await click('Refresh reports');
  await panel.getByText(/Report unavailable/).waitFor();
  assert.doesNotMatch(await panel.innerText(),/0 tasks opened|\$0.00/);
  console.log('Empty, stale and unavailable report states passed');
}finally{await browser.close();}
