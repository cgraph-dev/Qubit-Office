// Disposable browser storage only. No server writes or terminal launches.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const p = await b.newPage({serviceWorkers:'block',reducedMotion:'reduce',viewport:{width:1480,height:910}});
    p.setDefaultTimeout(15000);
    const errors = [], writes = [];
    p.on('pageerror', e => errors.push(e.name));
    await p.route('**/*', r => {
      if (['GET','HEAD'].includes(r.request().method())) return r.continue();
      writes.push(r.request().method());
      return r.abort();
    });
    await p.goto('http://127.0.0.1:4747/?city=1&lang=en');
    const desk=p.locator('.town-desk-ui:visible');
    const [floor,pick]=[0,1].map(i=>desk.locator('select').nth(i));
    const text=desk.locator('.ui-msg__input');
    const note=desk.locator('textarea[rows="3"]').last();
    const names = new Map();
    const menu=p.locator('.town-destinations');
    const route=['hotel','station','court','hall','port'];
    let token;
    for(const pass of [0,1]){
      for(const site of route){
        await menu.selectOption(site);
        await p.locator('[data-venue-guide], [data-island-object=guide]').first().click();
        await p.locator(site==='court'?'[data-service=court]':'[data-desks]').click();
        await desk.waitFor();
        if(site==='hall') await floor.selectOption('hall:3');
        const key=await floor.inputValue();
        if(pass) assert.equal(names.get(site),key);
        else names.set(site,key);
        if(!token) token=await pick.evaluate(el=>{
          const agent=window.qubitOffice.store.snapshot.agents.find(a=>a.canMessage && a.kind==='main' &&
            Array.from(el.options).some(o=>o.value && JSON.parse(o.value)[2]===a.id));
          return Array.from(el.options).find(o=>o.value && JSON.parse(o.value)[2]===agent?.id)?.value;
        });
        assert(token);
        await pick.selectOption(token);
        await desk.getByRole('button',{name:/open terminal|open the terminal/i}).waitFor();
        if(!pass && site==='hotel') await text.fill('Unsent local note');
        assert.equal(await text.inputValue(),'Unsent local note');
        for(const [index,tab] of (await desk.locator('.town-actions button').all()).entries()){
          await tab.click();
          if(!pass) await note.fill(site+'-'+index);
          assert.equal(await note.inputValue(),site+'-'+index);
        }
        const keys=await p.evaluate(token=>JSON.parse(localStorage.getItem('qubit-office:workrooms:v1')).filter(([,r])=>r.desks.includes(token)).map(([k])=>k),token);
        assert.deepEqual(keys,[key]);
        await p.locator('[data-city-back]').click();
        console.log('Desk round trip',pass,site);
      }
      await menu.selectOption('tower');
      await p.locator('.town-map').waitFor({state:'hidden'});
      if (!pass) {
        await p.locator('.ui-agent:visible').first().waitFor();
        await p.getByRole('button',{name:/^Map$/i}).first().evaluate(el=>el.click());
      }
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(writes,[]);
  } finally { await b.close(); }
})();
