// Feed the production SSE listeners entirely in page memory. Only local static
// assets can hit the network, even if a future UI change starts a write.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { DemoSimulator } = require('tsx/cjs/api').require('../shared/demo/simulator.ts', __filename);
const origin = 'http://127.0.0.1:4747';
const base = new DemoSimulator({ sessions: 40, speed: 1, seed: 2 }).snapshot();
function roster(provider, count, rev) {
  const account = { ...base.accounts[0], provider, id: '.' + provider, name: provider, sessions: count };
  const agents = base.agents.filter(a => a.kind === 'main').slice(0, count).map((a,i) => ({
    ...a, id: provider + ':fixture:' + i, provider, account: account.id, status: 'idle',
    sessionId: 'fixture-' + i, background: false, shells: [], statusSince: Date.now() - 180000,
  }));
  assert.equal(agents.length, count);
  return { ...base, rev, agents, accounts: count ? [account] : [], rooms: count ? base.rooms : [] };
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await browser.newPage({ serviceWorkers:'block', viewport:{ width:1440, height:910 } });
    p.setDefaultTimeout(10000);
    const errors = [];
    p.on('pageerror', e => console.error(e.message) || errors.push(e.message));
    await p.routeWebSocket('**/*', ws => { errors.push('socket'); ws.close(); });
    await p.route('**/*', route => {
      const r = route.request(), url = new URL(r.url());
      if (url.origin !== origin || !['GET','HEAD'].includes(r.method()) || url.pathname.includes('/world')) {
        errors.push(r.method() + ' ' + url.pathname);
        return route.abort();
      }
      if (url.pathname.startsWith('/api/')) return route.fulfill({ json:{} });
      return route.continue();
    });
    await p.addInitScript(() => {
      window.EventSource = class extends EventTarget {
        constructor(url) {
          super();
          if (url !== '/api/stream') throw Error('Unexpected stream ' + url);
          window.stream = this;
        }
        close() { this.readyState = 2; }
      };
    });
    const connection = open => p.evaluate(open => {
      stream.readyState = Number(open);
      stream.dispatchEvent(new Event(open ? 'open' : 'error'));
    }, open);
    const send = snap => p.evaluate(s => stream.dispatchEvent(new MessageEvent('snapshot',
      { data: JSON.stringify(s) })),snap);
    const follow = p.locator('.town-follow');
    const empty = async () => {
      assert.equal(await follow.locator('option').count(),1);
      assert.equal(await follow.inputValue(),'');
      assert.deepEqual(await p.locator('[data-participants]').evaluateAll(nodes =>
        nodes.flatMap(n => JSON.parse(n.dataset.participants || '[]'))), []);
    };
    await p.addInitScript(() => localStorage.setItem("city.reduce","1"));
    await p.goto(origin+'/?city=1&lang=en');
    await p.waitForFunction(() => !!window.stream);
    await connection(true);
    let rev = 1;
    await send(roster('claude',0,rev++));
    await p.locator('.town-map').waitFor();
    await empty();
    for (const provider of process.env.CITY_PAIR_ONLY ? [] : ['qubit','codex','claude']) {
      const s = roster(provider, 24, rev++);
      await p.reload();
      await p.waitForFunction(() => !!window.stream);
      await connection(true);
      await send(s);
      await p.waitForFunction(() => document.querySelector('.town-follow').options.length > 1);
      const id = await follow.locator('option').nth(1).getAttribute('value');
      assert(s.agents.some(a => a.id === id));
      await p.evaluate(() => qubitOffice.world.setOptions({ followSelected: true }));
      await p.locator('.ui-agent[data-id="'+id+'"]:visible').first().click();
      assert.equal(await follow.inputValue(),id);
      await connection(false);
      await empty();
      await connection(true);
      await send({ ...s, rev: s.rev - 1 });
      await p.waitForTimeout(600);
      await empty();
      const next = { ...s, rev: rev++, agents:s.agents.map(a => a.id === id ? {...a,status:'working'} : a) };
      await send(next);
      await p.waitForFunction(() => document.querySelector('.town-follow').options.length > 1);
      assert.equal(await follow.locator('option[value="'+id+'"]').count(),0);
      await p.locator('button[data-place=hotel]').press('Enter');
      await p.locator('canvas.town-native').waitFor();
      await p.locator('[data-city-back]').click();
      await p.locator('.town-map').waitFor();
      const identity = agents => agents.map(a => [a.id,a.sessionId,a.status,a.stats.costUSD,a.tasks.length]);
      const current = await p.evaluate(() => qubitOffice.store.snapshot.agents);
      assert.deepEqual(identity(current),identity(next.agents));
      if (provider === 'qubit') {
        // Keep a pending approval and an independent job alive across a reload.
        const [worker,waiter] = next.agents.filter(a => a.id !== id);
        worker.status = 'working';
        waiter.status = 'waiting';
        waiter.permission = { id:'review-1', provider, tool:'Read', title:'Read(notes)',
          text:'Review notes', icon:'📖', at:Date.now() };
        next.rev = rev++;
        await send(next);
        await p.locator('.town-settings').click();
        // Pick a session which has actually cleared the HQ door.
        const walker = await p.waitForFunction(() => {
          const ids = new Set(Array.from(document.querySelector('.town-follow').options,o=>o.value));
          return qubitOffice.store.snapshot.agents.find(a=>a.status==='idle' && ids.has(a.id))?.id;
        }).then(handle=>handle.jsonValue());
        await follow.selectOption(walker,{force:true});
        await p.locator('.town-motion input').uncheck();
        await p.locator('select:has(option[value="visit/tech"])').selectOption('visit/tech',{force:true});
        await p.keyboard.press('Escape');
        const position = () => p.locator('.town-terrain').boundingBox();
        await p.waitForTimeout(1200);
        const first = await position();
        await p.waitForFunction(({x,y}) => {
          const r = document.querySelector('.town-terrain').getBoundingClientRect();
          return Math.hypot(x-r.x,y-r.y)>3;
        }, first);
        assert.equal(await follow.inputValue(),walker);
        await p.reload();
        await p.waitForFunction(() => !!window.stream);
        await connection(true);
        await send(next);
        await p.locator('.town-map').waitFor();
        assert.equal(await follow.inputValue(),'');
        const verify = async () => {
          const current = await p.evaluate(() => qubitOffice.store.snapshot.agents);
          assert.deepEqual(identity(current),identity(next.agents));
          assert.deepEqual(current.find(a => a.id === waiter.id).permission,waiter.permission);
          assert.equal(current.find(a => a.id === worker.id).stats.toolCalls,worker.stats.toolCalls);
        };
        await verify();
        await p.evaluate(history => qubitOffice.store.pushReplay(history),s);
        await empty();
        await connection(false);
        worker.stats.toolCalls++;
        next.rev = rev++;
        await connection(true);
        await send(next);
        assert.equal(await p.evaluate(() => qubitOffice.store.snapshot.rev),s.rev);
        await empty();
        await p.evaluate(() => qubitOffice.store.stopReplay());
        await verify();
        console.log('Reload mid-walk, replay, pending approval and background progress passed');
      }
      await send(roster(provider,0,rev++));
      await empty();
      console.log(provider, '24 sessions, follow, offline, stale revision, work recall, hotel and return passed');
    }
    // Interrupt a shared activity, not merely two agents travelling to it.
    await p.reload();
    await p.waitForFunction(() => !!window.stream);
    await connection(true);
    const group = roster('qubit', 24, rev++);
    await send(group);
    await p.waitForFunction(() => document.querySelector('.town-follow')?.options.length >= 13);
    await p.locator('.town-settings').click();
    await p.locator('.town-motion input').uncheck();
    await p.keyboard.press('Escape');
    await p.evaluate(() => {
      const follow = document.querySelector('.town-follow');
      const menu = document.querySelector('option[value="visit/garden"]').closest('select');
      for (const option of Array.from(follow.options).filter(o => o.value).slice(0, 12)) {
        follow.value = option.value;
        menu.value = 'visit/garden';
        menu.dispatchEvent(new Event('change'));
      }
      follow.value = '';
    });
    const paired = '[data-place=garden][data-outside][data-companion][data-participants]';
    await p.waitForSelector(paired, { state:'attached', timeout:150000 });
    const members = await p.locator(paired).evaluate(node => {
      const byId = new Map(Array.from(document.querySelector('.town-follow').options, o => [o.value,o.text]));
      const ids = JSON.parse(node.dataset.participants);
      return [node.dataset.outside,node.dataset.companion].map(name => ids.find(id => byId.get(id) === name));
    });
    const [first, second] = members;
    assert.ok(first && second && first !== second);
    await connection(false);
    await empty();
    await connection(true);
    await send({ ...group, rev:group.rev - 1 });
    await p.waitForTimeout(500);
    await empty();
    await send({ ...group, rev:rev++, agents:group.agents.map(a =>
      a.id === first ? { ...a, status:'working' } : a) });
    await p.waitForFunction(id => Array.from(document.querySelector('.town-follow').options)
      .some(o => o.value === id), second, {timeout:20000});
    const ids = await follow.locator('option').evaluateAll(nodes => nodes.map(n => n.value));
    assert.equal(ids.includes(first), false);
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(await p.locator('[data-participants]').evaluateAll((nodes,id) =>
      nodes.some(n => JSON.parse(n.dataset.participants).includes(id)), first), false);
    console.log('Garden pair disconnected, stale roster ignored, one working and one eligible on reconnect');
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})();
