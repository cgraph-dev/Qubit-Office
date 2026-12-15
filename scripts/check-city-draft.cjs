const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const p=await browser.newPage({serviceWorkers:'block'});
    p.setDefaultTimeout(7500);
    // Demo IDs use wall time. Hold it fixed across reloads to model one session.
    await p.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
    const writes=[];
    await p.route('**/*',r=>{
      if (['GET','HEAD'].includes(r.request().method())) return r.continue();
      writes.push(new URL(r.request().url()).pathname);
      return r.abort();
    });
    const desk=p.locator('.town-desk-ui');
    const picker=desk.locator('select').nth(1);
    const text=desk.locator('.ui-msg__input');
    const keep=desk.locator('input[type=checkbox]');
    async function open(){
      await p.locator('.town-destinations').selectOption('hall');
      await p.locator('[data-mission]').click();
      await p.locator('.town-mission select').selectOption('cinema');
      await p.locator('.mission-filter button').last().click();
      await desk.waitFor();
    }
    await p.goto('http://127.0.0.1:4747/?mock=1&city=1&speed=0.001&sessions=24&seed=2&hora=13&lang=en');
    await open();
    const prefix='qubit-office:desk-text:demo:';
    const id=await picker.evaluate(el=>{
      const a=window.qubitOffice.store.snapshot.agents.find(a=>a.canMessage && a.kind!=='sub' &&
        Array.from(el.options).some(o=>o.value && JSON.parse(o.value)[2]===a.id));
      return Array.from(el.options).find(o=>o.value && JSON.parse(o.value)[2]===a?.id)?.value;
    });
    assert.ok(id);
    await picker.selectOption(id);
    const keys=()=>p.evaluate(prefix=>Object.keys(sessionStorage).filter(k=>k.startsWith(prefix)),prefix);
    assert.equal(await keep.isChecked(),false);
    await text.fill('Unsent review');
    assert.equal((await keys()).length,0);
    await keep.check();
    await desk.locator('button[aria-pressed]').filter({hasText:/reports/i}).click();
    assert.equal(await text.inputValue(),'Unsent review');
    await p.reload();
    await open();
    assert.equal(await picker.inputValue(),id);
    assert.equal(await text.inputValue(),'Unsent review');
    await keep.uncheck();
    assert.equal((await keys()).length,0);
    await p.reload();
    await open();
    assert.equal(await text.inputValue(),'');
    assert.deepEqual(writes,[]);
    console.log('v1 desk, report, scoped draft restore, opt-out and no HTTP writes passed');
  } finally {await browser.close();}
})();
