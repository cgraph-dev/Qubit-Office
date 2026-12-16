const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: process.env.CITY_REDUCE ? 'reduce' : 'no-preference' });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto('http://127.0.0.1:4747/?mock=1&city=1&speed=0.001&hora=13');
    const d = p.locator('dialog.town:not(.subway)');
    const menu = d.locator('.town-destinations');
    await menu.waitFor({ state:'attached', timeout: 20000 });
    const ids = await menu.locator('optgroup option').evaluateAll((els) => els.map((e) => e.value));
    const names = Object.fromEntries(await menu.locator('optgroup option').evaluateAll(els=>els.map(e=>[e.value,e.textContent])));
    if(process.env.CITY_INTERIORS) require('node:fs').writeFileSync(process.env.CITY_INTERIORS+'/names.json',JSON.stringify(names));
    let cues = 0, workplaces = 0;
    for (const id of ids) {
      if (id === 'tower') continue;
      await d.locator(id === 'fair' ? '[data-ride=fair][tabindex="0"]' : 'button[data-place='+id+']').press('Enter');
      if (['cabaret', 'vice', 'redstreet'].includes(id))
        await p.locator('.town-advisory[open] button').last().click();

      const roster = d.locator('[data-roster]');
      await roster.waitFor();
      const native = d.locator('canvas.town-native');
      await native.waitFor();
      assert(await native.evaluate(el => document.activeElement === el), id);
      if (id === 'hotel') {
        await roster.click();
        await d.locator('.town-roster').waitFor();
        await p.keyboard.press('Escape');
        await d.locator('.town-roster').waitFor({ state: 'hidden' });
      }
      assert(await p.locator('.ui-topbar').isVisible(), id);
      if (process.env.CITY_INTERIORS) await native.screenshot({path: process.env.CITY_INTERIORS + "/" + id + ".png"});
      if (id === 'cave' || id === 'dungeon') {
        const other = id === 'cave' ? 'dungeon' : 'cave';
        await d.locator('[data-tunnel=' + other + ']').click();
        await d.locator('[data-visiting=' + other + ']').waitFor({state:'attached'});
        await d.locator('[data-tunnel=' + id + ']').click();
        await d.locator('[data-visiting=' + id + ']').waitFor({state:'attached'});
      }
      if (id === 'fair') {
        assert.equal(await native.getAttribute('data-hosts'), '3');
        await d.locator('[data-city-back]').click();
        continue;
      }
      const explore = d.locator('[data-explore]');
      if (await explore.isVisible()) {
        const office = d.locator('canvas.town-native');
        await office.waitFor();
        assert(Number(await office.getAttribute('data-rooms')) > 0, id);
        workplaces++;
        await explore.click();
      }
      const stage = d.locator('.town-play canvas[data-activity]');
      await stage.waitFor();
      await stage.evaluate(el => Promise.all(el.getAnimations().filter(a => a.id === 'city-tunnel').map(anim => anim.finished)));
      const plan = await stage.getAttribute('data-walkway');
      if (['beach','marina'].includes(id) && process.env.CITY_REDUCE) assert.equal(plan,'pier');
      else assert([id,'locker','relay','pier'].includes(plan),id + ' ' + plan);
      const entry = Number(await stage.getAttribute('data-feet'));
      assert(entry >= 0, id);
      await stage.focus();
      for (const direction of ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown']) {
        await p.keyboard.press(direction);
        if (Number(await stage.getAttribute('data-feet')) !== entry) break;
      }
      assert.notEqual(Number(await stage.getAttribute('data-feet')), entry, id + ' keyboard');
      if (id === 'bank') {
        const before = await stage.getAttribute('data-feet');
        const rect = await stage.boundingBox();
        await stage.click({position:{x:rect.width*.36,y:rect.height*.72}});
        await stage.evaluate((el,old)=>new Promise((resolve,reject)=>{
          const until=performance.now()+2400;
          function frame(){
            if(el.dataset.feet!==old) return resolve();
            if(performance.now()>until) return reject(new Error('ground click did not move visitor'));
            requestAnimationFrame(frame);
          }
          frame();
        }),before);
      }

      const programs = Number(await stage.getAttribute('data-program'));
      assert(programs > 0, id);
      cues += programs;
      assert.equal(
        await d
          .locator('[data-cue],[data-challenge],.town-room-tools .town-actions button, .town-cues button')
          .count(),
        0,
      );
      const offices = d.locator('[data-offices]');
      if (
        ['zoo', 'forest', 'court', 'beach', 'garden', 'dungeon', 'pool', 'farm', 'park', 'marina'].includes(
          id,
        )
      ) {
        assert(await offices.isVisible(), id);
        assert(!(await d.locator('[data-desks]').isVisible()), id);
      }
      if (await d.locator('[data-service]').isVisible()) {
        const service = d.locator('[data-service="'+id+'"]');
        await service.click();
        const desk = d.locator('.town-desk-ui:visible');
        const key = await desk.locator('select').first().inputValue();
        assert(key.endsWith(':service:'+id),key);
        assert.equal(await desk.locator('.town-actions button').count(),3);
        assert(await desk.locator('select').nth(1).isEnabled());
      } else {
        await offices.click();
        await d.locator('canvas.town-native').waitFor();
        assert(Number(await d.locator('canvas.town-native').getAttribute('data-rooms')) >= 1, id);
        assert(await native.evaluate(el => document.activeElement === el), id);
      }
      await d.locator('[data-city-back]').click();
      assert.deepEqual(errors, [], id + ': ' + errors.join(', '));
    }
    assert.equal(workplaces, 48);
    console.log(workplaces, "Office worlds");
    console.log(ids.length - 1, 'venues', cues, 'registered activities, no manual scene controls');
    assert.equal(cues, 140);
    await d.locator('button[data-place=tower]').press('Enter');
    await p.locator('.ui-agent').first().click();
    const practice = p.locator('.office-practice');
    await practice.locator('summary').click();
    for (const i of [0, 0, 0, 1, 0, 1, 0]) await practice.locator('button').nth(i).click();
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
