// Run with CHROMIUM_PATH pointing to Chrome. No account, external requests or jobs.
import assert from 'node:assert/strict';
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
            if (window.disconnect) throw Error('Disconnected after submission');
            return window.fail ? {error:'test rejection'} : {message:{runState:'scheduled',id:'job-' + window.calls.length}};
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
  await page.goto('http://127.0.0.1/');
  for (const f of outputFiles) {
    if (f.path.endsWith('.css')) await page.addStyleTag({content:f.text});
    else await page.addScriptTag({content:f.text});
  }
  const assistant = page.locator('[data-island-seat="assistant"]');
  const lead = page.locator('[data-island-seat="lead"]');
  assert.equal(await assistant.getAttribute('data-agent-id'),'qubit:test:1');
  assert.equal(await lead.getAttribute('data-agent-id'),'qubit:test:0');
  await page.locator('[data-island-door]').press('Enter');
  const terrace=page.locator('.island-terrace');
  await terrace.getByText('Meeting room').waitFor();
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
  await dialog.getByText('Local exercises',{exact:true}).click();
  const pilot=dialog.locator('details').filter({hasText:'FAQ · 017'}).last();
  await pilot.getByText('Review FAQ',{exact:true}).click();
  assert.match(await pilot.locator('[role=status]').innerText(),/×/);
  await pilot.getByText('Prepare correction',{exact:true}).click();
  await pilot.getByText('Review FAQ',{exact:true}).click();
  assert.match(await pilot.locator('[role=status]').innerText(),/✓/);
  await pilot.getByText('Compare risk',{exact:true}).click();
  assert.match(await pilot.locator('pre').last().innerText(),/Maximum drawdown/);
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
  await dialog.locator('.island-log').getByText(/job-1/).waitFor();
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
  const returned = history.locator('article').filter({hasText:'job-2'});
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
  await tabs.last().click();
  await dialog.locator('textarea:visible').first().fill('Try the pilot');
  const query = dialog.locator('input[type=search]');
  await query.fill('North');
  await query.press('Enter');
  await dialog.getByText(/North-only result/).waitFor();
  await tabs.first().click();
  await buttons(/Add decision/).click();
  await review.click();
  assert.match(await dialog.locator('pre:visible').innerText(),/Try the pilot/);
  await page.evaluate(() => window.agents[1].status = 'waiting');
  const alert = dialog.locator('.island-alerts button');
  await alert.waitFor();
  assert.equal(await alert.count(), 1);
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
  assert.deepEqual(errors,[]);
  console.log('Island HQ browser checks passed');
} finally { await browser.close(); }
