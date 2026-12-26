// Pick a real demo session in the sidebar and keep its identity across the gate.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 910 }, serviceWorkers: 'block' });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route('**/*', r => ['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.abort());
    const hour=Number(process.env.CITY_HOUR ?? 13);
    const base=process.env.CITY_URL || 'http://127.0.0.1:4747';
    await p.goto(base+'/?mock=1&city=demo&speed=0.001&sessions=24&seed=2&hora='+hour);
    const yard = p.locator('[data-place=trailers][data-outside]');
    await yard.waitFor({ state: 'attached' });
    const follow = p.locator('.town-follow');
    const id = await follow.evaluate((s, name) => [...s.options].find(o => o.text === name)?.value,
      await yard.getAttribute('data-outside'));
    assert(id);
    await p.evaluate(() => window.qubitOffice.world.setOptions({ followSelected: true }));
    const row = p.locator('.ui-agent[data-id="' + id + '"]:visible').first();
    await row.click({ timeout: 6000 });
    assert.equal(await follow.inputValue(), id);
    if(process.env.CITY_FRAMES){
      const map=p.locator('.town-map');
      for(const frame of [0,1]){
        if(frame===1){
          // A fast wheel burst should keep the selected walker and redraw
          // the district instead of stretching the overview around them.
          await map.evaluate(el=>{
            const r=el.getBoundingClientRect();
            for(let i=0;i<9;i++) el.dispatchEvent(new WheelEvent('wheel',{
              deltaY:100,clientX:r.left+r.width/2,clientY:r.top+r.height/2,
            }));
          });
        }
        await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
        if(frame===1)assert.equal(await map.evaluate(el=>el.classList.contains('camera-moving')),false);
        await map.screenshot({path:process.env.CITY_FRAMES+'/follow-'+hour+'-'+frame+'.png'});
        assert.equal(await follow.inputValue(),id);
      }
    }
    await p.waitForFunction(id => JSON.parse(document.querySelector('[data-place=trailers]').dataset.participants || '[]').includes(id), id, { timeout: 60000 });
    assert.equal(await follow.inputValue(), id);
    const box = await p.locator('.town-map').boundingBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + 95, y + 40, { steps: 6 });
    await p.mouse.up();
    assert.equal(await follow.inputValue(), '');
    await row.click();
    assert.equal(await follow.inputValue(), id);
    await p.evaluate(id => {
      const store = window.qubitOffice.store;
      if (!store.mock) throw new Error('Expected demo');
      const s = store.snapshot;
      store.applySnapshot({ ...s, rev: s.rev + 1, agents: s.agents.map(a => a.id === id ? { ...a, status: 'waiting' } : a) });
    }, id);
    await p.waitForFunction(id => ![...document.querySelector('.town-follow').options].some(o => o.value === id), id, { timeout: 4000 });
    assert.equal(await follow.inputValue(), '');
    assert.deepEqual(errors, []);
    console.log('Sidebar, yard, interior, drag, reselect and waiting recall passed.');
  } finally { await b.close(); }
})();
