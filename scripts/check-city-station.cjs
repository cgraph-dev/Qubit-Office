// Exercise the built station in demo mode without dispatching real work.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const mobile=process.env.STATION_MOBILE_DIR;
    const live=mobile && process.env.STATION_LIVE;
    const stopsById=['tower','station','exchange','alley','cabaret','depot','suburb','cave','dungeon','airport','garden','borough','beach'];
    const failures=[];
    for (const viewport of mobile?[{width:390,height:844},{width:844,height:390}]:[{width:1440,height:910}])
    for (const reducedMotion of live?['no-preference']:mobile?['reduce']:['no-preference', 'reduce']) {
      const page = await browser.newPage({
        reducedMotion, viewport, hasTouch:!!mobile, serviceWorkers: 'block',
      });
      page.setDefaultTimeout(20000);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(process.argv[2] || 'http://127.0.0.1:4747/?mock=1&city=1&sessions=6&hora=13&seed=2&lang=en');
      const station = page.locator('[data-place=station]');
      const panel = page.locator('dialog.subway[open]');
      const stops = panel.locator('section button');
      const open = async () => {
        await station.evaluate(el => el.click());
        if(mobile && await page.locator('.crew-launch').isVisible())await page.locator('.crew-launch').click();
        await page.locator('.venue-tools summary').click();
        await page.locator('[data-platforms]').click();
        await panel.waitFor();
        assert.deepEqual(await panel.boundingBox(), { x: 0, y: 0, ...page.viewportSize() });
        assert.equal(await stops.count(), 13);
        assert.equal(new Set(await stops.allTextContents()).size, 13);
      };
      const camera = () => station.evaluate(el => el.parentElement.style.transform);
      const stacked=mobile && process.env.STATION_STACKED;
      const expand=async()=>{
        await station.waitFor();
        await page.locator('.ui-feed__title').evaluate(el=>{
          if(!el.closest('.has-feed'))el.click();
        });
        await page.locator('.has-feed .ui-feed').waitFor();
        await page.locator('.ui-toasts').evaluate(el=>{
          for(const text of ['Train arriving at platform two','New activity at the marina','Review requested at headquarters']){
            const row=document.createElement('div');
            row.className='ui-toast ui-toast--alert';
            row.dataset.fixture='station';
            const button=document.createElement('button');
            button.className='ui-toast__body';
            button.textContent=text;
            row.append(button);
            el.append(row);
          }
        });
        await page.waitForTimeout(500);
      }
      if(stacked && !live)await expand();
      await open();
      const before = await camera();
      if (reducedMotion === 'no-preference') {
        await stops.nth(7).evaluate(el => el.click());
        await page.locator('.subway[data-phase=boarding]').waitFor();
        await page.keyboard.press('Escape');
        await panel.waitFor({ state: 'hidden' });
        await open();
        await page.locator('.subway[data-phase=ready]').waitFor();
        // Stay past the cancelled departure and confirm it never moves the camera.
        await page.waitForTimeout(2600);
        if (process.env.STATION_SHOT)
          await panel.locator('canvas').screenshot({ path: process.env.STATION_SHOT });
        assert.equal(await camera(), before);
      }
      for (const index of live?[9,12]:mobile?stopsById.keys():[2, 7, 12]) {
        const previous = await camera();
        const closed = await stops.nth(index).evaluate(el => {
          el.click();
          return !el.closest('dialog').open;
        });
        assert.equal(closed, reducedMotion === 'reduce');
        if (!closed) await page.locator('.subway[data-phase=departing]').waitFor();
        await panel.waitFor({ state: 'hidden' });
        await page.waitForFunction(old => document.querySelector('[data-place=station]').parentElement.style.transform !== old, previous);
        if (mobile) {
          const close=page.locator('.city-team > .crew-title button').last();
          if(await close.isVisible()){
            if(!index){await page.screenshot({path:mobile+'/'+viewport.width+'-panel.png'});}
            await close.click();
          }
          const id=stopsById[index];
          if(live){
            await page.waitForTimeout(500);
            await page.screenshot({path:mobile+'/'+viewport.width+'-'+id+'-compact.jpg'});
            await expand();
            await page.waitForTimeout(550);
          }
          await page.waitForTimeout(350);
          const map=page.locator('.town-map');
          const rect=await map.boundingBox();
          const player=await page.locator('.town-player').boundingBox();
          // At overview zoom the pin moves in five-pixel steps to keep doors usable.
          const below=await page.locator('.town-player').evaluate(el=>el.classList.contains('below'));
          const feed=await page.locator('#ui-feed').boundingBox();
          const place=await page.locator('[data-place="'+id+'"]').first().boundingBox();
          const bottom=Math.min(rect.y+rect.height,feed?.y??Infinity);
          const alerts=stacked && await page.locator('.ui-toasts').boundingBox();
          const clear=!alerts || player.x+player.width<=alerts.x || player.x>=alerts.x+alerts.width ||
            player.y+player.height<=alerts.y || player.y>=alerts.y+alerts.height;
          const pass=clear && player && place && player.x>=rect.x && player.y>=rect.y &&
            player.x+player.width<=rect.x+rect.width && player.y+player.height<=bottom+1 &&
            Math.abs(player.x+player.width/2-place.x-place.width/2)<=21 &&
            Math.abs(player.y+player.height-(below?22:0)-place.y-place.height)<3;
          if(!pass){console.log({viewport,id,player,place,rect,feed,alerts,below});failures.push(id);}
          await (stacked?page:map).screenshot({path:mobile+'/'+viewport.width+'-'+id+'.jpg'});
          console.log(viewport.width,id,pass);
          if(live){
            // After a deliberate zoom the next panel change must not grab the camera.
            await map.evaluate(el=>el.dispatchEvent(new WheelEvent('wheel',{deltaY:-100,clientX:150,clientY:180})));
            await page.waitForTimeout(650);
            const manual=await camera();
            await page.locator('.ui-feed__title').evaluate(el=>el.click());
            await page.locator('[data-fixture=station]').evaluateAll(rows=>rows.forEach(row=>row.remove()));
            await page.waitForTimeout(750);
            assert.equal(await camera(),manual);
          }
        }
        if (index === 12 && process.env.STATION_BEACH_DIR) {
          await page.waitForTimeout(350);
          await page.locator('.town-map').screenshot({path:process.env.STATION_BEACH_DIR+'/'+reducedMotion+'-beach.png'});
        }
        if (index !== 12) await open();
      }
      assert.deepEqual(errors, []);
      if(!mobile)console.log(reducedMotion, '13 stops, finance → cave → beach');
      await page.close();
    }
    assert.deepEqual(failures,[]);
  } finally {
    await browser.close();
  }
})();
