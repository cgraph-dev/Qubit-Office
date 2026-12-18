// Standalone check with its own home, temporary server, and no agent connections.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { spawn } = require('node:child_process');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { once } = require('node:events');
const { createServer } = require('node:net');
const { setTimeout: pause } = require('node:timers/promises');

(async () => {
  const listener = createServer().listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const port = listener.address().port;
  listener.close();
  await once(listener, 'close');
  const base = 'http://127.0.0.1:' + port;
  const home = mkdtempSync(join(tmpdir(), 'office-company-'));
  let server, browser, p;
  const errors = [];
  let testedHost = false;
  async function start() {
    server = spawn(process.execPath, ['dist/server/index.js'], {
      env: {
        HOME: home,
        PATH: process.env.PATH,
        QUBIT_OFFICE_PORT: String(port),
        QUBIT_OFFICE_DISCOVERY: '0',
        QUBIT_OFFICE_UPDATE_CHECK: '0',
        QUBIT_OFFICE_PUSH: '0',
        QUBIT_OFFICE_TERMINAL: '0',
      },
      stdio: 'ignore',
    });
    for (let i = 0; i < 80; i++) {
      await pause(100);
      if (server.exitCode !== null) throw Error('Temporary server exited');
      if ((await fetch(base + '/health').catch(() => null))?.ok) return;
    }
    throw Error('Temporary server did not start');
  }
  async function stop() {
    if (!server || server.exitCode !== null || server.signalCode) return;
    const exit = once(server, 'exit');
    server.kill();
    await exit;
  }
  async function open(account, register = false) {
    p = await browser.newPage({
      viewport: { width: 1480, height: 910 },
      locale: 'en-US',
      serviceWorkers: 'block',
    });
    p.setDefaultTimeout(9000);
    p.on('pageerror', (err) => errors.push(err.message));
    await p.route('**/*', (r) => (new URL(r.request().url()).origin === base ? r.continue() : r.abort()));
    await p.addInitScript(() =>
      localStorage.setItem(
        'qubit-office:workrooms:v1',
        JSON.stringify([
          [
            'cinema:0',
            { place: 'cinema', title: '', notes: ['Review subtitles', '', ''], desks: ['', '', ''] },
          ],
        ]),
      ),
    );
    if (!account && !testedHost) {
      await p.route('**/api/access', r => r.fulfill({ json: {local:true, remote:false, messages:true, permissions:true, terminal:true} }));
      await p.route('**/api/agents/**', r => r.fulfill({status:404,json:{}}));
    }
    // Inject only into this page's incoming snapshot. Never register or run a worker.
    if (!account && !testedHost) await p.addInitScript(() => {
      const listen = EventSource.prototype.addEventListener;
      EventSource.prototype.addEventListener = function(type, fn, options) {
        if (type !== 'snapshot') return listen.call(this,type,fn,options);
        return listen.call(this,type,event => {
          const snap = JSON.parse(event.data);
          const now = Date.now();
          snap.meta.terminal = snap.meta.messages = true;
          snap.agents = ['Ana','Max'].map((name,i) => ({
            name, canMessage:true, id:'qubit:test:'+i, provider:'qubit', kind:'main', account:'local', status:'idle',
            role:i?'Assistant':'CEO', sessionId:'test-'+i, seed:i+1, look:'m',
            roomId:snap.rooms[0]?.id ?? 'test', recent:[], tasks:[],
            startedAt:now, lastEventAt:now, statusSince:now,
            stats:{toolCalls:0,tokensIn:0,tokensOut:0,subagents:0}
          }));
          fn(new MessageEvent(type,{data:JSON.stringify(snap)}));
        },options);
      };
    });
    await p.goto(base + '/?city=1&lang=en');
    if (!account) {
      await p.locator('button[data-place=island]').press('Enter');
      const room = p.locator('.native-view[open]');
      const ledger = room.locator('[data-island-object="ledger"]');
      await ledger.waitFor();
      assert.equal(await room.locator('.island-controls, [data-explore]:visible, [data-service]:visible, [data-roster]:visible').count(),0);
      if (!testedHost) {
        for (const [seat,id,name] of [['assistant',1,'Max'],['lead',0,'Ana']]) {
          const person = room.locator('[data-island-seat="'+seat+'"][data-agent-id="qubit:test:'+id+'"]');
          if (id) await person.click();
          else await person.press('Enter');
          await p.locator('.ui-agent-view:visible .ui-hero__name').filter({hasText:name}).waitFor();
          const panel = p.locator('.ui-agent-view:visible');
          for (const selector of ['.ui-msg__input','.ui-term-cta','.ui-char-edit'])
            await panel.locator(selector).first().waitFor();
          await panel.getByRole('button',{name:'Model & provider'}).waitFor();
          assert.ok(await room.locator('canvas.town-native').isVisible());
          assert.equal(await p.locator('dialog.company-access[open]').count(),0);
          await p.locator('.ui-drawer__bar:visible button').click();
        }
        await room.locator('[data-island-object="guide"]').click();
        const guide = room.locator('.island-guide:visible');
        assert.doesNotMatch(await guide.innerText(),/Explore/i);
        await room.locator('.town-play canvas[data-program]').waitFor();
        assert.match(await guide.innerText(),/concierge/i);
        await guide.locator('[data-roster]').click();
        await room.locator('.town-roster:visible').waitFor();
        await room.locator('[data-island-object="guide"]').click();
        await guide.locator('[data-roster]').click();
        testedHost = true;
        await ledger.press('Enter');
      } else {
        await room.locator('[data-island-object="board"]').click();
      }
      await p.locator('.city-team:visible').waitFor();
      assert.equal(await p.locator('dialog.company-access,dialog.island-hq').count(),0);
      await ledger.waitFor();
      await p.locator('[data-city-back]').click();
      await p.locator('.town.overview').waitFor();
      for (const action of [/concierge/i]) {
        await p.locator('button[data-place=island]').press('Enter');
        await room.locator('[data-island-object="guide"]').press('Enter');
        await room.locator('.island-guide').getByRole('button',{name:action}).click();
        {
          const selected = p.locator('.town-work select').first();
          await p.locator('.town-work:visible').waitFor();
          assert.equal(await selected.inputValue(),'hotel:service:island');
        }
        await p.locator('[data-city-back]').click();
        await p.locator('.town.overview').waitFor();
      }
    }
    await p.locator('button[data-place=hall]').press('Enter');
    await p.locator('[data-venue-guide]').click();
    await p.locator('[data-mission]').click();
    assert.equal(await p.locator('[data-companies]').count(),0);
    await p.keyboard.press('Escape');
    // Exercise retained records separately. The production city has no login entry.
    const {outputFiles}=await require('esbuild').build({bundle:true,write:false,outdir:'out',stdin:{
      resolveDir:process.cwd(),contents:`
        import {companyPanel} from './client/src/ui/town/companies';
        import {departments} from './client/src/ui/town/mission';
        import {restore} from './client/src/ui/town/desks';
        window.openSavedRecords=()=>companyPanel(restore(localStorage.getItem('qubit-office:workrooms:v1')),
          new Map([...document.querySelectorAll('button[data-place]')].map(b=>[b.dataset.place,b.textContent])),new Map(departments()));
      `}});
    for(const f of outputFiles)if(f.path.endsWith('.css'))await p.addStyleTag({content:f.text});else await p.addScriptTag({content:f.text});
    return enter(account, register);
  }
  async function enter(account, register) {
    await p.evaluate(()=>window.openSavedRecords());
    const area = p.locator('dialog.company-access');
    await area.waitFor();
    assert.ok(await area.evaluate((d) => d.scrollWidth <= d.clientWidth));
    if (account) {
      if (register) await area.getByText('Create local account').click();
      if (register && process.env.CITY_SHEET)
        await area.screenshot({ path: process.env.CITY_SHEET + '-account.png' });
      const password = 'Synthetic test only ' + account;
      await area.locator('[name=user]').fill(account);
      await area.locator('[name=password]').fill(password);
      if (register) await area.locator('[name=repeat]').fill(password);
      await area.locator('[type=submit]').click();
    } else await area.getByText('Open shared area').click();
    const panel = p.locator('dialog.town-companies');
    await panel.locator('fieldset:not([disabled])').waitFor();
    return panel;
  }
  try {
    await start();
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    p = await browser.newPage({viewport:{width:1480,height:910},locale:'en-US'});
    p.setDefaultTimeout(6000);
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(base + '/?mock=1&city=demo&speed=0.001&sessions=24&seed=2&hora=13&lang=en');
    const site = p.locator('button[data-place][data-visitor]').first();
    const prison=p.locator('button[data-place=prison]');
    await prison.press('Enter',{timeout:45000});
    const native=p.locator('.native-view[open] canvas.town-native');
    const special=p.locator('.native-view[open] .town-play canvas[data-program]');
    await special.waitFor();
    assert.equal(await p.locator('.native-view header button:visible:not([data-city-back]), [data-explore]').count(),0);
    const started=await special.getAttribute('data-started');
    for(const canvas of [native,special]){
      await canvas.evaluate(el=>el.addEventListener('contextmenu',e=>queueMicrotask(()=>el.dataset.blocked=String(e.defaultPrevented)),{once:true}));
      await canvas.click({button:'right',position:{x:12,y:12}});
      assert.equal(await canvas.getAttribute('data-blocked'),'true');
    }
    await p.locator('.ui-btn-town').click();
    await p.locator('.town.overview[open]').waitFor();
    await p.locator('.ui-btn-town').click();
    await p.locator('.town.overview[open]').waitFor();
    await prison.press('Enter');
    await special.waitFor();
    assert.equal(await native.getAttribute('data-resumed'),'true');
    assert.equal(await special.getAttribute('data-started'),started);
    await p.locator('[data-city-back]').click();
    await site.waitFor({state:'attached',timeout:45000});
    await site.press('Enter');
    const room = p.locator('.native-view[open]');
    const entrance=room.locator('[data-island-door]');
    await entrance.click();
    await room.locator('.island-terrace').getByText('Meeting room').waitFor();
    await room.locator('[data-city-back]').click();
    assert.ok(await room.locator('.island-terrace').isHidden());
    assert.ok(await entrance.evaluate(el=>document.activeElement===el));
    await room.locator('[data-venue-guide],[data-island-object=guide]').first().click();
    await room.locator('[data-roster]').click();
    const person = room.locator('.town-roster [data-agent-id]').first();
    const name = await person.textContent();
    await person.click();
    assert.ok(await room.locator('.town-roster').isHidden());

    await p.locator('.ui-agent-view:visible .ui-hero__name').filter({hasText:name}).waitFor();
    assert.ok(await room.locator('canvas.town-native').isVisible());
    assert.deepEqual(errors,[]);
    console.log('Room and matching agent visible',name);
    await p.close();
    let panel = await open();
    const list = () => panel.locator('.company-tools select');
    const field = (k) => panel.locator('[name="' + k + '"]');
    const press = (label) => panel.getByRole('button', { name: label, exact: true }).click();
    const submit = async () => {
      await panel.locator('[type=submit]').click();
      await panel.locator('[role=status]').filter({ hasText: 'Saved on server' }).waitFor();
      return list().inputValue();
    };
    const create = async (name) => {
      await field('name').fill(name);
      await field('owner').fill('Alex');
      await field('workspace').fill('Launch desk');
      await field('brief').fill('Prepare release material for a fictional store.');
      await field('goal').fill('Deliver the first draft by Friday.');
      await panel.locator('input[value=cinema]').check();
      await field('plan').fill(name + ' storyboard');
    };
    await create('North');
    await press('Compare note');
    assert.match(await panel.locator('.company-preview').innerText(), /North storyboard/);
    await press('Add to draft');
    const checkLabels = async () => {
      const flags = panel.locator('.company-flags input');
      assert.equal(await flags.count(), 9);
      assert.ok(
        await flags.evaluateAll((items) =>
          items.every(
            (input) =>
              input.getBoundingClientRect().width <= 20 &&
              input.parentElement.scrollWidth <= input.parentElement.clientWidth,
          ),
        ),
      );
    };
    const north = await submit();
    await checkLabels();
    assert.ok(north);
    if (process.env.CITY_SHEET) await panel.screenshot({ path: process.env.CITY_SHEET + '-desktop.png' });
    const downloaded = p.waitForEvent('download');
    await press('Export');
    const backup = join(home, 'backup.json');
    await (await downloaded).saveAs(backup);
    await list().selectOption('');
    await create('South');
    const south = await submit();
    assert.notEqual(south, north);
    const endpoint = id => base + '/api/companies/' + id;
    const recordFor = async id => (await fetch(endpoint(id))).json();
    const assigned = { assistant: JSON.stringify(['qubit','local','qubit:test:1','test-1']) };
    const northRecord = await recordFor(north);
    const saveSeats = id => fetch(endpoint(id), {
      method:'PUT', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({...northRecord,assignments:assigned}),
    });
    assert.equal((await saveSeats(south)).status,400);
    assert.ok((await saveSeats(north)).ok);
    assert.equal((await saveSeats(north)).status,409);
    await p.close();
    await stop();
    await start();
    assert.deepEqual((await recordFor(north)).assignments,assigned);
    assert.equal((await recordFor(south)).assignments,undefined);
    panel = await open();
    assert.equal(await list().locator('option').count(), 3);
    await list().selectOption(north);
    await panel.locator('fieldset:not([disabled])').waitFor();
    assert.equal(await field('plan').inputValue(), 'North storyboard\n\nReview subtitles');
    await list().selectOption(south);
    await panel.locator('fieldset:not([disabled])').waitFor();
    assert.equal(await field('plan').inputValue(), 'South storyboard');
    await panel.locator('input[type=file]').setInputFiles(backup);
    await panel.locator('[role=status]').filter({ hasText: 'new business' }).waitFor();
    const copy = await submit();
    assert.ok(copy !== north && copy !== south);
    await p.setViewportSize({ width: 390, height: 844 });
    await checkLabels();
    assert.ok(await panel.evaluate((d) => d.scrollWidth <= d.clientWidth));
    if (process.env.CITY_SHEET) await panel.screenshot({ path: process.env.CITY_SHEET + '-mobile.png' });
    // Simulate another editor saving while this tab keeps an unsaved draft.
    const url = base + '/api/companies/' + copy;
    const record = await (await fetch(url)).json();
    const res = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...record, goal: 'Changed elsewhere' }),
    });
    assert.ok(res.ok);
    await field('goal').fill('Local change');
    await panel.locator('[type=submit]').click();
    await panel.locator('[role=status]').filter({ hasText: 'Another tab' }).waitFor();
    assert.equal(await field('goal').inputValue(), 'Local change');
    assert.equal((await (await fetch(url)).json()).goal, 'Changed elsewhere');
    p.once('dialog', (d) => d.accept());
    await press('Close');
    panel = await enter('north', true);
    assert.equal(await list().locator('option').count(), 1);
    await panel.locator('input[type=file]').setInputFiles(backup);
    await panel.locator('[role=status]').filter({ hasText: 'new business' }).waitFor();
    const restored = await submit();
    assert.ok(restored && restored !== north);
    assert.ok(await panel.evaluate((d) => d.scrollWidth <= d.clientWidth));
    await press('Sign out');
    panel = await enter('south', true);
    assert.equal(await list().locator('option').count(), 1);
    assert.equal(await field('plan').inputValue(), '');
    await create('North');
    await field('plan').fill('Different team');
    await submit();
    await press('Sign out');
    await p.close();
    await stop();
    await start();
    panel = await open('north');
    assert.equal(await list().locator('option').count(), 2);
    await list().selectOption(restored);
    await panel.locator('fieldset:not([disabled])').waitFor();
    assert.equal(await field('plan').inputValue(), 'North storyboard\n\nReview subtitles');
    if (process.env.CITY_SHEET) await panel.screenshot({ path: process.env.CITY_SHEET + '-private.png' });
    await press('Sign out');
    panel = await enter();
    assert.equal(await list().locator('option').count(), 4);
    console.log('Private accounts, sign out, backup transfer and restart passed.');
    assert.deepEqual(errors, []);
    console.log(
      'Two companies, overlapping workspaces, note preview, restart, backup copy, mobile and stale save passed.',
    );
  } catch (e) {
    console.error(errors);
    if (p && !p.isClosed() && process.env.CITY_SHEET)
      await p.screenshot({ path: process.env.CITY_SHEET + '-failure.png' });
    throw e;
  } finally {
    await browser?.close();
    await stop();
    rmSync(home, { recursive: true, force: true });
  }
})();
