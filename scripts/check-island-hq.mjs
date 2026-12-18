// Run with CHROMIUM_PATH pointing to Chrome. No account, external requests or jobs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';

const { outputFiles } = await build({
  write: false, bundle: true, outdir: 'out',
  stdin: {
    resolveDir: process.cwd(),
    contents: `
      import { emptyWork, transition } from './shared/island-work';
      const history = new Map();
      import { blankCompany } from './shared/companies';
      import { openIsland } from './client/src/ui/town/island-hq';
      import { islandRoom } from './client/src/ui/town/island-room';
      const first = { ...blankCompany(), name: 'Pier', workspace: 'North', id: 'one', revision: 1 };
      first.departments.slice(0,2).forEach(d => d.enabled = true);
      const second = { ...blankCompany(), name: 'Dock', workspace: 'South', id: 'two', revision: 1 };
      const companies = [first, second];
      const agents = window.agents = ['Ana','Max'].map((name,i) => ({
        name, sessionId:'test-'+i, seed:i+1, look:'m', role:i?'Assistant':'CEO', id:'qubit:test:' + i, provider:'qubit', kind:'main', account:'local', status:'idle'
      }));
      window.calls = [];
      const city = window.city = document.createElement('dialog');
      city.className = 'town native-view';
      document.body.append(city);
      city.show();
      window.launch = (empty, mock, section) => openIsland({
        dismissed: new Set(), select(a) { window.selected = a.id; },
        store: { mock, connection:'open', snapshot:{ agents },
          async sendMessage(...args) {
            window.calls.push(args);
            if(window.calls.length===1) await new Promise(resolve=>window.release=resolve);
            if (window.disconnect) throw Error('Disconnected after submission');
            return window.fail ? {error:'test rejection'} : {message:{runState:'scheduled',id:'job-' + window.calls.length,task_id:window.calls.length===1?101:undefined}};
          }
        }
      }, city, {
        async request(path, init) {
          if (!path) return empty ? [] : companies;
          if (path.endsWith('/project')) return {folders:{},hits:[]};
          if (path.endsWith('/work')) {
            const company = companies.find(c => '/' + c.id + '/work' === path);
            let work = history.get(path) || emptyWork();
            if (init) {
              const { version, action } = JSON.parse(init.body);
              if (work.version !== version) throw Error('conflict');
              work = transition(company, work, action, crypto.randomUUID());
              if (!work) throw Error('invalid');
              history.set(path, work);
            }
            return work;
          }
          if (path.endsWith('/island-sources')) return {
            paperclip: {state:'ok', issues:[{identifier:'N-1', title:'North-only result', status:'open'}]},
            openviking: {state:'ok', memories:[]},
          };
          const company = companies.find(c => '/' + c.id === path);
          if (init?.method === 'PUT') {
            const next = JSON.parse(init.body);
            if (next.revision !== company.revision || window.stale) throw Error('conflict');
            company.assignments = next.assignments;
            company.supervisors = next.supervisors;
            company.revision++;
          }
          return {...company, revision: company.revision + (window.stale ? 1 : 0)};
        }, close(){ window.closedCount = (window.closedCount || 0) + 1; }
      }, new Map(first.departments.map(d => [d.place,d.place])), account => window.managed = account,
        section, (token, leads) => {
          window.assistant = token;
          room.prefer(token, leads);
        });
      const canvas = city.appendChild(document.createElement('canvas'));
      canvas.width = 360;
      canvas.height = 240;
      const room = islandRoom({
        dismissed:new Set(), store:{mock:false,connection:'open',snapshot:{agents}},
        select(a) { window.selected = a.id; }
      },canvas,{roomScreen:id=>({x:id.endsWith('wing')?180:0,y:0,w:180,h:200})});
      canvas.addEventListener('island-object', e => window.object = e.detail);
      window.refresh = room.refresh;
      window.prefer = room.prefer;

    `,
  },
});
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ locale: 'en-US', viewport: {width: 390, height: 800} });
  page.setDefaultTimeout(3000);
  const errors = [];
  page.on('pageerror', e => { errors.push(e); console.error(e); });
  await page.route('**/*', r => r.fulfill({ contentType:'text/html', body:'<!doctype html><body></body>' }));
  const taskCalls=[];
  await page.route('**/qubit-tasks',r=>{
    if(r.request().method()==='GET') return r.fulfill({json:{
      tasks:[{id:101,active:true,run_id:'r101',status:'running'},{id:102,active:true,run_id:'foreign-run'}],
      receipts:[{run_id:'r101',started_at:1,cap_cents:42},{run_id:'foreign-run',started_at:1}],
      tool_approvals:[{task_id:102,request_id:'x',description:'foreign-approval',command:'hidden'}],
    }});
    const body=r.request().postDataJSON();
    if(!body.confirmation_id) return r.fulfill({status:409,json:{confirmation_id:'confirm'}});
    taskCalls.push(body);
    return r.fulfill({json:{ok:true}});
  });
  await page.goto('http://127.0.0.1/');
  await page.evaluate(()=>{
    window.SpeechRecognition=class {
      processLocally=false;
      start(){if(this.processLocally) this.onresult({results:[[{transcript:'Private preview'}]]});}
      stop(){this.onend();}
      abort(){}
    };
    window.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
    Object.defineProperty(window,'speechSynthesis',{value:{
      getVoices:()=>[{voiceURI:'local',name:'Local',lang:'en',localService:true}],
      speak:msg=>window.spoken=msg.text,cancel:()=>window.spoken=null
    }});
  });
  for (const f of outputFiles) {
    if (f.path.endsWith('.css')) await page.addStyleTag({content:f.text});
    else await page.addScriptTag({content:f.text});
  }
  const assistant = page.locator('[data-island-seat="assistant"]');
  const lead = page.locator('[data-island-seat="lead"]');
  assert.equal(await assistant.getAttribute('data-agent-id'),'qubit:test:1');
  assert.equal(await lead.getAttribute('data-agent-id'),'qubit:test:0');
  const door=page.locator('[data-island-door]');
  const occupied=await door.evaluate(el=>getComputedStyle(el).boxShadow);
  await page.evaluate(()=>{agents[1].permission={};window.refresh();});
  assert.equal(await assistant.locator('b').innerText(),'!');
  await page.evaluate(()=>{delete agents[1].permission;window.refresh();});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>{window.originalHour=Date.prototype.getHours; Date.prototype.getHours=()=>22;});
  await door.press('Enter');
  const terrace=page.locator('.island-terrace');
  await terrace.getByText('Meeting room').waitFor();
  await terrace.getByText('Meeting room').click({trial:true});
  const sky=()=>terrace.locator('canvas').evaluate(el=>el.getContext('2d').getImageData(2,2,1,1).data[0]);
  const night=await sky();
  await page.keyboard.press('Escape');
  assert.ok(await door.evaluate(el=>el===document.activeElement));
  await page.evaluate(()=>Date.prototype.getHours=()=>12);
  await door.press('Enter');
  assert.notEqual(await sky(),night);
  await page.evaluate(()=>Date.prototype.getHours=window.originalHour);
  await page.keyboard.press('Escape');
  assert.ok(await terrace.isHidden());
  await assistant.click();
  assert.equal(await page.evaluate(() => window.selected),'qubit:test:1');
  await lead.press('Enter');
  assert.equal(await page.evaluate(() => window.selected),'qubit:test:0');
  for (const id of ['ledger','board','guide']) {
    await page.locator('[data-island-object="'+id+'"]').click();
    assert.equal(await page.evaluate(() => window.object),id);
  }
  await page.evaluate(() => { agents[1].role = ''; window.refresh(); });
  assert.equal(await assistant.getAttribute('data-agent-id'),'qubit:test:0');
  await page.evaluate(() => {
    agents.push(...[2,3].map(i => ({...agents[1], id:'qubit:test:'+i, sessionId:'test-'+i})));
    const token = i => JSON.stringify(['qubit','local','qubit:test:'+i,'test-'+i]);
    window.prefer(token(1),[token(3),token(2)]);
  });
  assert.equal(await assistant.getAttribute('data-agent-id'),'qubit:test:1');
  assert.deepEqual(await lead.evaluateAll(items => items.map(b => b.dataset.agentId)),['qubit:test:3','qubit:test:2']);
  await page.evaluate(() => {
    agents.length = 2;
    agents[0].status = 'offline';
    agents[1].id = 'demo:1';
    window.refresh();
  });
  assert.equal(await page.locator('[data-island-seat]').count(),0);
  assert.notEqual(await door.evaluate(el=>getComputedStyle(el).boxShadow),occupied);
  await page.evaluate(() => {
    agents[0].status = 'idle';
    agents[1].id = 'qubit:test:1';
    window.launch(true,false);
  });
  const dialog = page.locator('dialog.island-hq');
  const buttons = name => dialog.getByRole('button',{name});
  await dialog.locator('details[open]').waitFor();
  await dialog.locator('.island-actions button').first().click();
  await page.waitForFunction(() => !document.querySelector('.island-hq'));
  assert.equal(await page.evaluate(() => window.closedCount || 0), 0);
  await page.evaluate(() => window.managed.close());
  assert.equal(await page.evaluate(() => window.closedCount), 1);
  await dialog.waitFor({state:'detached'});
  await page.evaluate(() => window.launch(false,true));
  const seats = dialog.locator('.island-block:visible select:visible');
  await seats.first().waitFor();
  assert.equal(await seats.first().locator('option').count(),1);
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'detached'});
  await page.evaluate(() => window.launch(false,false));
  const voice=dialog.getByText('Voice and transcript',{exact:true}).first();
  await voice.click();
  const talk=dialog.getByText('Hold to talk',{exact:true}).first();
  await talk.press('Space');
  assert.equal(await dialog.locator('details[open] textarea:visible').first().inputValue(),'Private preview');
  assert.equal(await page.evaluate(()=>window.spoken),undefined);
  await dialog.getByText('Play preview',{exact:true}).first().click();
  assert.equal(await page.evaluate(()=>window.spoken),'Private preview');
  await talk.press('Space');
  assert.equal(await page.evaluate(()=>window.spoken),null);
  assert.equal(await page.evaluate(()=>window.calls.length),0);
  await voice.click();
  await dialog.getByText('Local exercises',{exact:true}).click();
  const pilot=dialog.locator('details').filter({hasText:'FAQ · 017'}).last();
  await pilot.getByText('Review FAQ',{exact:true}).click();
  assert.match(await pilot.locator('[role=status]').innerText(),/×/);
  await pilot.getByText('Prepare correction',{exact:true}).click();
  await pilot.getByText('Review FAQ',{exact:true}).click();
  assert.match(await pilot.locator('[role=status]').innerText(),/✓/);
  await pilot.getByText('Compare risk',{exact:true}).click();
  assert.match(await pilot.locator('pre').last().innerText(),/Maximum drawdown/);
  assert.match(await pilot.locator('pre').first().innerText(),/A-17, C-41/);
  const [testFile]=await Promise.all([page.waitForEvent('download'),pilot.getByText('Download test').click()]);
  const source=await readFile(await testFile.path(),'utf8');
  assert.match(execFileSync(process.execPath,['--input-type=module'],{input:source,encoding:'utf8'}),/pass 1/);
  await pilot.locator('input[type=file]').setInputFiles({name:'simulation.json',mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify({assumptions:'Same four days',feeBps:20,strategy:[100,120,90,110],baseline:[100,105,100,104]}))});
  await pilot.getByText(/Same four days/).waitFor();
  assert.match(await pilot.locator('pre').last().innerText(),/9.80%.*25.00%/);
  await dialog.getByText('Local exercises',{exact:true}).click();
  await buttons('Use example').click();
  const tabs = dialog.locator('.island-tabs button');
  const review = buttons('Review message');
  const send = buttons('Send and run');
  await seats.first().selectOption({index:1});
  await review.click();
  assert.match(await dialog.locator('pre:visible').innerText(),/Ana · local\n\nPier · North/);
  await seats.first().selectOption({index:2});
  assert.equal(await send.count(),0);
  await page.evaluate(() => window.stale = true);
  await review.click();
  await send.click();
  await dialog.getByText(/Reopen HQ/).waitFor();
  assert.equal(await page.evaluate(() => window.calls.length),0);
  await page.evaluate(() => window.stale = false);
  await review.click();
  await send.click();
  await dialog.locator('.island-transit').click();
  assert.ok(await dialog.locator('article[data-state=pending]').isVisible());
  await page.evaluate(()=>window.release());
  await dialog.locator('.island-log').getByText(/job-1/).waitFor();
  assert.equal(await dialog.locator('.island-transit').count(),0);
  await dialog.locator('.island-history > summary').click();
  assert.ok(await review.isDisabled());
  await tabs.nth(1).click();
  const brief = dialog.getByLabel('Shared instructions for departments');
  await brief.fill('Do not publish');
  await seats.first().selectOption({index:1});
  await review.first().click();
  await brief.fill('Synthetic data only');
  assert.equal(await send.count(),0);
  await seats.nth(1).selectOption({index:1});
  assert.ok(await review.nth(1).isDisabled());
  assert.ok(await review.first().isDisabled());
  const save = buttons('Save assignments');
  assert.ok(await save.isDisabled());
  await seats.nth(1).selectOption({index:2});
  await dialog.getByText('Supervisor',{exact:true}).click();
  const links = dialog.locator('details[open] select');
  await links.first().selectOption({index:1});
  await links.last().selectOption({index:1});
  assert.ok(await save.isDisabled());
  await links.last().selectOption({index:0});
  assert.ok(await save.isEnabled());
  await dialog.getByText('Supervisor',{exact:true}).click();
  await save.click();
  await dialog.getByText('Saved on server · version 2').waitFor();
  assert.equal(await page.evaluate(() => window.calls.length),1);
  for (let i=0; i<2; i++) {
    await seats.nth(i).selectOption({index:i+1});
    await page.evaluate(fail => window.fail = fail, i===1);
    await review.nth(i).click();
    await send.click();
  }
  await dialog.locator('.island-log').getByText(/test rejection/).waitFor();
  assert.ok(await review.first().isDisabled());
  await page.evaluate(() => window.fail = false);
  await review.nth(1).click();
  await send.click();
  await dialog.locator('.island-log').getByText(/job-4/).waitFor();
  const calls = await page.evaluate(() => window.calls);
  assert.deepEqual(calls.map(call => call[0]), ['qubit:test:1','qubit:test:0','qubit:test:1','qubit:test:1']);
  assert.match(calls[1][1], /Synthetic data only/);
  assert.equal(calls[2][1], calls[3][1]);
  assert.ok(await review.first().isDisabled());
  assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth));
  const history = dialog.locator('.island-history');
  await history.locator('summary').first().click();
  await history.locator('details summary').first().click();
  const controls=history.locator('.ui-qubit-tasks');
  await controls.locator('summary').click();
  await controls.getByText('Stop task').waitFor();
  assert.doesNotMatch(await controls.innerText(),/foreign/);
  assert.equal(taskCalls.length,0);
  page.once('dialog',d=>d.accept());
  await controls.getByText('Stop task').click();
  await controls.getByText('Stop requested.').waitFor();
  page.once('dialog',d=>d.accept());
  await controls.getByRole('button',{name:'Book cap for r101'}).click();
  await controls.getByText('Recorded cap booked.').waitFor();
  assert.deepEqual(taskCalls.map(t=>[t.action,t.task_id??t.run_id]),[['stop',101],['settle','r101']]);
  await controls.locator('summary').click();
  const returned = history.locator('article').filter({hasText:'job-2'});
  await history.getByLabel('Filter by department').selectOption('alley');
  assert.ok(await returned.isVisible());
  await history.getByLabel('Blocked only').check();
  assert.ok(await returned.isHidden());
  await history.getByLabel('Blocked only').uncheck();
  await history.getByLabel('Filter by department').selectOption('');
  await returned.locator('textarea').fill('Missing refund policy evidence');
  await returned.getByText('Request correction').click();
  await history.locator('details summary').first().click();
  await returned.getByText('Prepare correction').click();
  assert.match(await dialog.locator('.island-block:visible textarea').nth(1).inputValue(), /Missing refund policy/);
  await buttons('Pause dispatch').click();
  assert.ok(await review.first().isDisabled());
  await buttons('Resume dispatch').click();
  assert.ok(await review.first().isEnabled());
  await review.first().click();
  await send.click();
  await dialog.locator('.island-log').getByText(/job-5/).waitFor();
  assert.equal(await page.evaluate(() => window.calls[4][0]),'qubit:test:0');
  await history.locator('summary').first().click();
  await history.locator('details summary').first().click();
  const fixed=history.locator('article').filter({hasText:'job-5'});
  await fixed.getByLabel('Review evidence').fill('Checked the delivery policy');
  await fixed.getByText('Approve step').click();
  await history.locator('details summary').first().click();
  await fixed.locator('textarea').fill('Policy matches revised FAQ');
  await fixed.getByText('Accept result').click();
  await history.locator('details summary').first().click();
  await fixed.getByText('Bring summary to assistant').click();
  assert.match(await dialog.locator('.island-block:visible textarea:visible').last().inputValue(),/Policy matches revised FAQ/);
  await tabs.last().click();
  for(const name of ['Download Markdown','Download Canvas']){
    const [download]=await Promise.all([page.waitForEvent('download'),buttons(name).click()]);
    const data=await readFile(await download.path(),'utf8');
    if(name.endsWith('Markdown')) assert.match(data,/Policy matches revised FAQ/);
    else assert.ok(JSON.parse(data).nodes.every(n=>n.file.endsWith('.md')));
  }
  await dialog.locator('textarea:visible').first().fill('Try the pilot');
  const query = dialog.locator('input[type=search]');
  await query.fill('North');
  await query.press('Enter');
  await dialog.getByText(/North-only result/).waitFor();
  await tabs.first().click();
  await buttons(/Add decision/).click();
  await review.click();
  assert.match(await dialog.locator('pre:visible').innerText(),/Try the pilot/);
  await page.evaluate(()=>{
    window.chimes=0;
    window.AudioContext=class {
      state='running';currentTime=0;
      createOscillator(){return {frequency:{},connect(node){return node;},start(){window.chimes++;},stop(){}};}
      createGain(){return {gain:{exponentialRampToValueAtTime(){}},connect(){}};}
      resume(){} close(){}
    };
  });
  const sounds=dialog.getByLabel('Sound for new alerts');
  assert.equal(await sounds.isChecked(),false);
  await sounds.check();
  await page.evaluate(() => window.agents[1].status = 'waiting');
  const alert = dialog.locator('.island-alerts button');
  await alert.waitFor();
  assert.equal(await alert.count(), 1);
  assert.equal(await page.evaluate(()=>window.chimes),1);
  await sounds.uncheck();
  await page.evaluate(()=>window.agents[1].permission={});
  await dialog.locator('.island-alerts [data-signal=decision]').waitFor();
  assert.equal(await page.evaluate(()=>window.chimes),1);
  await page.evaluate(()=>delete window.agents[1].permission);
  await dialog.locator('select').first().selectOption('two');
  await alert.waitFor({state:'detached'});
  await dialog.getByText(/South ·/).waitFor();
  assert.equal(await page.evaluate(() => window.assistant),'');
  assert.equal(await brief.inputValue(),'');
  assert.equal(await dialog.locator('textarea').first().inputValue(),'');
  assert.equal(await dialog.locator('.island-log').innerText(),'');
  await tabs.last().click();
  assert.equal(await dialog.locator('textarea:visible').first().inputValue(),'');
  assert.equal(await query.inputValue(), '');
  assert.equal(await dialog.getByText(/North-only result/).count(), 0);
  await tabs.first().click();
  assert.equal(await seats.first().inputValue(), '');
  await seats.first().selectOption({index:2});
  await alert.click();
  assert.equal(await page.evaluate(() => window.selected), 'qubit:test:1');
  assert.ok(await page.evaluate(() => city.open));
  await dialog.waitFor({state:'detached'});
  await page.evaluate(() => window.launch(false,false,'departments'));
  await brief.waitFor();
  assert.equal(await history.locator('article').count(),5);
  assert.equal(await history.locator('[data-state=returned]').count(),1);
  assert.deepEqual(await seats.evaluateAll(items => items.map(s => JSON.parse(s.value)[2])), ['qubit:test:0','qubit:test:1']);
  assert.equal(await assistant.getAttribute('data-agent-id'),'qubit:test:1');
  await history.locator('summary').first().click();
  await history.locator('details summary').first().click();
  await history.getByText('Resume goal').click();
  assert.ok((await dialog.locator('textarea').first().inputValue()).length > 0);
  await history.locator('summary').first().click();
  await dialog.getByText('Request conditions').click();
  await dialog.getByLabel('Deadline').fill('Friday');
  await review.click();
  await dialog.getByLabel('Deadline').fill('Monday');
  assert.equal(await send.count(),0);
  await dialog.getByText('Request conditions').click();
  await review.click();
  await page.evaluate(() => window.disconnect = true);
  await send.click();
  await dialog.locator('.island-log').getByText(/queue/i).waitFor();
  assert.ok(await review.isDisabled());
  assert.equal(await history.locator('[data-state=pending]').count(),1);
  await tabs.nth(1).click();
  await page.evaluate(() => agents[1].sessionId = 'replacement');
  await dialog.locator('option:checked').filter({hasText:'Worker unavailable'}).first().waitFor({state:'attached'});
  assert.ok(await save.isDisabled());
  const openSeat = dialog.locator('.island-block:visible').getByRole('button',{name:'Open agent'});
  assert.ok(await openSeat.nth(1).isDisabled());
  await tabs.first().click();
  assert.ok(await openSeat.isDisabled());
  await seats.first().selectOption({index:1});
  await openSeat.click();
  assert.equal(await page.evaluate(() => window.selected),'qubit:test:0');
  assert.equal(await page.evaluate(() => JSON.parse(window.assistant)[2]),'qubit:test:0');
  assert.equal(await page.evaluate(() => window.calls.length),6);
  await dialog.waitFor({state:'detached'});
  await page.evaluate(()=>{agents[1].sessionId='test-1';window.launch(false,false);});
  await dialog.getByText('Morning report',{exact:true}).click();
  const report=dialog.locator('.island-tools > details[open] pre');
  assert.match(await report.innerText(),/Next decision/);
  assert.match(await report.innerText(),/job-5/);
  assert.match(await report.innerText(),/Unknown cost/);
  assert.match(await report.innerText(),/Missing refund policy evidence/);
  await dialog.getByText('Morning report',{exact:true}).click();
  await tabs.last().click();
  await dialog.getByText('Library and decisions',{exact:true}).click();
  const library=dialog.locator('.island-tools > details[open]');
  for(const entry of ['Policy January','Policy February']) {
    await dialog.locator('textarea:visible').first().fill(entry);
    await library.getByLabel('Source',{exact:true}).fill('policy.md:1');
    await library.getByText('Record decision',{exact:true}).click();
  }
  assert.match(await library.innerText(),/Check the newer version/);
  await dialog.getByText('Library and decisions',{exact:true}).click();
  await dialog.getByText('Maintenance',{exact:true}).click();
  const maintenance=dialog.locator('.island-tools > details[open]');
  await maintenance.locator('input').first().fill('Check synthetic FAQ');
  await maintenance.getByText('Enable schedule',{exact:true}).click();
  await maintenance.locator('textarea').fill('Review only synthetic records');
  page.once('dialog',d=>d.accept());
  await maintenance.getByText('Authorize next run only',{exact:true}).click();
  await maintenance.getByText('Withdraw approval',{exact:true}).click();
  assert.equal(await page.evaluate(()=>window.calls.length),6);
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'detached'});
  await page.evaluate(()=>{
    for(const i of [2,3]) agents.push({...agents[0],name:'Specialist '+i,id:'qubit:test:'+i,sessionId:'test-'+i});
    window.launch(false,false,'meeting');
  });
  const meeting=dialog.locator('[data-meeting]');
  await meeting.locator('summary').first().waitFor();
  const restoredGoal=await dialog.locator('textarea').first().inputValue();
  assert.ok(restoredGoal.length>0);
  await meeting.getByText('Create meeting').click();
  const event=meeting.locator('details');
  for(let i=0;i<4;i++){
    await event.locator('summary').click();
    assert.equal(await event.getByText('Ask lead for recommendation').count(),0);
    if(i===0) {
      page.once('dialog',d=>d.accept());
      await event.getByText('Prepare invitation').first().click();
      assert.match(await dialog.locator('.island-block:visible textarea:visible').last().inputValue(),/Meeting room/);
    }
    await event.getByLabel('Proposal',{exact:true}).first().fill('Option '+i);
    await event.getByLabel('Risk and missing evidence').first().fill('Risk '+i);
    await event.getByText('Record proposal').first().click();
  }
  await event.locator('summary').click();
  page.once('dialog',d=>d.accept());
  await event.getByText('Ask lead for recommendation').click();
  const comparison=await dialog.locator('.island-block:visible textarea:visible').last().inputValue();
  for(let i=0;i<4;i++) assert.ok(comparison.includes('Option '+i) && comparison.includes('Risk '+i));
  await event.getByLabel('Recommendation',{exact:true}).fill('Choose option 1');
  await event.getByText('Record decision').click();
  await event.locator('summary').click();
  await event.getByText('Choose option 1').waitFor();
  const plan=dialog.locator('.island-tools > details').filter({hasText:'Execution plan'}).last();
  await plan.locator('summary').click();
  for(let i=0;i<2;i++){
    const step=plan.locator('fieldset').nth(i);
    await step.locator('textarea').fill('Prepare phase '+i);
    await step.locator('input').first().fill('Check phase '+i);
    await step.locator('input').last().fill('1');
  }
  page.once('dialog',d=>d.accept());
  await plan.getByText('Approve plan').click();
  await plan.getByText('Prepare next step').waitFor();
  await plan.locator('summary').click();
  await history.locator('summary').first().click();
  await history.locator('details summary').first().click();
  const activeThread=history.locator('.island-inbox > details[open]');
  const notedGoal=await activeThread.locator('summary').first().innerText();
  assert.notEqual(notedGoal,restoredGoal);
  await activeThread.getByLabel('Goal note').fill('Thread-private marker');
  await activeThread.getByText('Save note',{exact:true}).click();
  await history.locator('details summary').first().click();
  await history.getByText('Thread-private marker',{exact:false}).first().waitFor();
  const assistantThread=history.locator('.island-inbox > details').filter({has:page.locator('article').filter({hasText:'job-1'})});
  if(!await assistantThread.evaluate(el=>el.open)) await assistantThread.locator('summary').first().click();
  await assistantThread.locator('article').filter({hasText:'job-1'}).getByRole('button',{name:'Open agent',exact:true}).click();
  await dialog.waitFor({state:'detached'});
  assert.equal(await page.evaluate(()=>window.selected),'qubit:test:1');
  assert.equal(await page.evaluate(()=>window.calls.length),6);
  await page.evaluate(()=>window.launch(false,false));
  await dialog.locator('.island-tabs').waitFor();
  assert.equal(await dialog.locator('textarea').first().inputValue(),notedGoal);
  assert.match(await history.textContent(),/Thread-private marker/);
  await dialog.locator('select').first().selectOption('two');
  await dialog.getByText(/South ·/).waitFor();
  assert.doesNotMatch(await history.textContent(),/Thread-private marker/);
  assert.deepEqual(errors,[]);
  console.log('Island HQ browser checks passed');
} finally { await browser.close(); }
