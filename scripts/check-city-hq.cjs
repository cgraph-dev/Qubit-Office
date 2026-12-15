// Local observer only. Never launch terminals, save a model or submit a prompt.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ reducedMotion:'reduce', serviceWorkers:'block', viewport:{width:1500,height:960} });
    p.setDefaultTimeout(12000);
    const errors = [];
    p.on('pageerror', e => errors.push(e.name));
    await p.route('**/*', route => {
      const req = route.request();
      return ['HEAD','GET'].includes(req.method()) && new URL(req.url()).origin === 'http://127.0.0.1:4747'
        ? route.continue() : route.abort();
    });
    await p.goto('http://127.0.0.1:4747/?city=1&lang=en');
    await p.locator('.town-destinations').selectOption('tower');
    await p.locator('.ui-agent:visible').first().waitFor();
    const seen = new Set();
    const people = await p.evaluate(() => {
      const { store } = window.qubitOffice;
      if (store.mock || store.replaying) throw Error('Live snapshot required');
      return store.snapshot.agents.filter(a => a.kind==='main' && !a.background)
        .map(a => ({ id:a.id, name:a.name, provider:a.provider ?? 'claude', session:a.sessionId }));
    });
    for (const a of people) {
      if (seen.has(a.provider)) continue;
      const row = p.locator('.ui-agent[data-id='+JSON.stringify(a.id)+']:visible').first();
      if (!await row.count()) continue;
      await row.evaluate(el=>el.click());
      const panel = p.locator('.ui-agent-view:visible');
      await panel.waitFor();
      await panel.locator('.ui-hero__name').filter({hasText:await row.locator('.ui-agent__name').textContent()}).waitFor();
      assert.equal(await panel.locator('.ui-hero__name').textContent(),await row.locator('.ui-agent__name').textContent());
      const terminal = panel.locator('.ui-term-cta');
      await terminal.waitFor();
      assert.notEqual(await terminal.getAttribute('aria-disabled'), 'true');
      console.log(a.provider,'terminal available',await terminal.getAttribute('aria-disabled') !== 'true');
      if (a.provider === 'qubit') {
        await panel.getByRole('button',{name:'Model & provider'}).evaluate(el=>el.click());
        const select = p.locator('.ui-qubit-model [aria-label=Provider]');
        await select.waitFor();
        await select.locator('option').nth(1).waitFor({state:'attached'});
        const options = await select.locator('option').evaluateAll(nodes=>nodes.filter(n=>!n.disabled).map(n=>n.value));
        assert(options.length);
        for (const value of options) {
          await select.selectOption(value);
          assert.equal(await select.inputValue(), value);
        }
        console.log('Unsaved provider choices', options.length);
        await p.locator('.ui-qubit-model').getByRole('button',{name:'Close'}).evaluate(el=>el.click());
      }
      assert(await p.evaluate(({id,session}) => window.qubitOffice.store.snapshot.agents.some(x=>x.id===id && x.sessionId===session),a));
      seen.add(a.provider);
    }
    await p.reload();
    await p.locator('[data-projects]').evaluate(el => el.click());
    const project = p.locator('.town-district button[title]').first();
    await project.waitFor();
    const root = await project.getAttribute('title');
    assert(root);
    await project.evaluate(el => el.click());
    await p.waitForFunction(key => window.qubitOffice.world.getProject() === key,root);
    await p.locator('.town-district').waitFor({state:'hidden'});
    console.log('Selected live project in HQ');
    assert.deepEqual(errors,[]);
    console.log('Missing live coverage', ['claude','codex','qubit'].filter(id=>!seen.has(id)));
    assert(['claude','codex','qubit'].every(id=>seen.has(id)));
  } finally { await b.close(); }
})();
