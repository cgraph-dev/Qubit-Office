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
      brief:'Training',review:'Clipy · AREC 1.4 · Complete · 00:00:02.000\nKey moments · 1\n00:00:01.250 · click',outputs:[{member:id,answer:text,model:'fixture',receipt:'receipt-42',file:{text,name:'lesson.md',sha256:createHash('sha256').update(text).digest('hex')}}]
    },{state:'ready',id:'review',at:Date.now(),channel:'room/prison',brief:'Bank memo',outputs:[],members:[{id,name:'Reviewer',role:'Reviewer',skills:['omc/reviews']}]},
    {state:'returned',id:'revise',at:3,channel:'room/bank',brief:'Training memo',review:'Add citations',outputs:[],members:[{id,name:'Reviewer',role:'Reviewer',skills:['omc/reviews']}]}]}});
  });
  await p.goto('http://127.0.0.1:4748/?city=1&lang=en');
  const panel=p.locator('.crew-sheet');
  const click=name=>panel.getByRole('button',{name,exact:true}).click();
  await p.getByRole('button',{name:'Library',exact:true}).click();
  await panel.getByText('lesson.md',{exact:true}).click();
  await panel.getByText('Linked vault files',{exact:true}).click();
  const names=[];
  for(const label of ['Save Markdown note','Save decision','Save Canvas','Save Bases table']){
    const download=p.waitForEvent('download');
    await click(label);
    const file=await download;
    assert.equal(await file.failure(),null);
    names.push(file.suggestedFilename());
  }
  assert.equal(new Set(names).size,4);
  await panel.getByLabel('Compare exported note').setInputFiles({name:names[0],mimeType:'text/markdown',buffer:Buffer.from('Edited')});
  await panel.getByText(/Conflict on line 1/).waitFor();
  await click('Close panel');
  await p.locator('[data-building=prison]').click();
  await p.locator('.crew-left .crew-at').first().waitFor();
  const workroom='venue/prison/job/review/0';
  await p.locator('.crew-left [data-room="'+workroom+'"]').waitFor();
  await p.locator('canvas.town-native').evaluate((canvas,room)=>canvas.dispatchEvent(new CustomEvent('venue-object',{bubbles:true,detail:{room,action:'tasks'}})),workroom);
  await panel.locator('[data-job="review"]').waitFor();
  assert.ok(await panel.locator('[data-job="review"]').evaluate(el=>el===document.activeElement));
  await click('Close panel');
  const story=p.locator('.venue-world .crew-case[data-site=prison]');
  const respond=name=>story.getByRole('button',{name,exact:true}).click();
  await respond('Give the accused sole control of the complaint');
  await story.locator('.case-risk').waitFor();
  await respond('Reconsider response');await respond('Use an independent reporting channel');
  await story.locator('.case-safe').waitFor();
  await p.locator('[data-building=cafe]').click();
  await p.locator('.venue-world .crew-case[data-site=cafe]').waitFor();
  await p.locator('[data-building=prison]').click();
  await story.locator('.case-safe').waitFor();
  await respond('Draft private debrief');
  const draft=panel.locator('[data-city-draft]');
  assert.match(await draft.inputValue(),/University training/);
  await click('Follow');
  await p.locator('[data-panel=library]').first().click();
  await panel.getByText('Obsidian compatibility').click();
  await panel.getByLabel('Obsidian app version').fill('1.8.1');
  const json=(name,data)=>({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  const manifest=json('manifest.json',{id:'demo',minAppVersion:'1.9.0'});
  const registry=json('community-plugins.json',[{id:'demo'}]);
  for(const removed of [[],['demo']]){
    await panel.getByLabel('Registry files').setInputFiles([manifest,registry,json('community-plugins-removed.json',removed)]);
    await click('Check local metadata');
    await panel.getByText(removed.length?/Removed from the supplied/:/Incompatible/).waitFor();
  }
  await panel.getByLabel('Search library').fill('receipt-42');
  await panel.getByText('lesson.md',{exact:true}).click();
  await panel.getByText('File matches recorded hash').waitFor();
  assert.equal(await panel.getByLabel('Draft for').locator('option').count(),1);
  await click('Draft training exercise');
  assert.match(await draft.inputValue(),/University training[\s\S]*city:\/\/job\/lesson/);
  await p.locator('.crew-tabs [data-panel=tasks]').first().click();
  if(process.env.CITY_VIDEO_FIXTURE){
    await panel.getByText('Review local video').click();
    await panel.getByLabel('Local QA video').setInputFiles(process.env.CITY_VIDEO_FIXTURE);
    await click('00:00:01.250');
    const video=panel.locator('video');
    assert.equal(await video.evaluate(v=>v.currentTime),1.25);
    await click('Remove video');
    assert.equal(await video.getAttribute('src'),null);
  }
  await panel.getByText('Attach QA evidence').click();
  const raw=['<!-- arec','spec_version: 1.4','profile: recording','-->','','# Confidential','## Metadata','- Status: Partial','- Duration: 90000 ms','- Video: file:///private/video.mp4','## Key moments','','```json','[{"t_ms":2000,"source":"click"}]','```','## Interactions','private'].join('\n');
  await panel.getByLabel('Choose review evidence').setInputFiles({name:'test.arec',mimeType:'text/plain',buffer:Buffer.from(raw)});
  await click('Add summary to review');
  const evidence=await panel.getByPlaceholder('Review evidence').inputValue();
  assert.match(evidence,/Clipy/);assert.doesNotMatch(evidence,/private/);
  await panel.getByRole('article').filter({hasText:'Training memo'}).getByText('Prepare next step').click();
  await panel.getByText('Follow-up · Training memo').waitFor();
  assert.equal(await draft.inputValue(),'Add citations');
  assert.equal(await p.locator('canvas.town-native').getAttribute('data-venue'),'prison');
  assert.equal(posts,0);
  assert.deepEqual(errors,[]);
  console.log('Room presence, exercise branches, resume, follow and verified private source reuse passed.');
}finally{await browser.close();}
