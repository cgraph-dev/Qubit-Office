// Local demo, independent storage per viewport. No live jobs or account mutations.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const root = process.env.CITY_FRAMES;
(async () => {
  const b = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    for (const [width,height,theme] of [[1440,900,'none'],[390,844,'none'],[844,390,'none'],[1440,900,'christmas']]) {
      const p = await b.newPage({viewport:{width,height}, serviceWorkers:'block', hasTouch:width<1000});
      p.setDefaultTimeout(7500);
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.addInitScript(theme => localStorage.setItem('qubit-office:prefs',JSON.stringify({theme,daylight:'day'})), theme);
      await p.goto('http://127.0.0.1:4747/?mock=1&city=demo&sessions=24&speed=0.001&lang=en&seed=2&hora=13');
      const map=p.locator('.town-map');
      const town=p.locator('dialog.town:not(.subway)');
      const garden=map.locator('[data-place=garden]');
      const settings=p.locator('.town-settings');
      await map.waitFor();
      await p.waitForFunction(()=>document.querySelector('.town-follow')?.options.length>2);
      const capture=async (name,el=map)=>{
        await p.waitForTimeout(300);
        const box=await el.boundingBox();
        assert(box && box.width>100 && box.height>80 && box.x>=-1 && box.y>=-1 &&
          box.x+box.width<=width+1 && box.y+box.height<=height+1, name+' '+JSON.stringify(box));
        if(root) await p.screenshot({path:root+'/'+width+'-'+theme+'-'+name+'.png'});
      };
      // Stop the automated tour before changing the camera.
      await settings.click();
      await p.keyboard.press('Escape');
      const control = label => map.locator('.town-tools button').filter({hasText:label}).first()
        .evaluate(el=>el.click());
      await control(/^Overview$/i);
      await capture('overview');
      await control(/^Street level$/i);
      await capture('street');
      await p.keyboard.press('Tab');
      await garden.focus();
      await capture('district');
      const before=await garden.boundingBox();
      await p.keyboard.press('Enter');
      const back=town.locator('[data-city-back]:visible');
      await back.waitFor();
      await capture('indoor',town);
      await town.locator('[data-explore]').click();
      const scroll=town.locator('.town-play .room-scroll:visible');
      const surface=scroll.locator('canvas');
      const room=await scroll.boundingBox();
      const bounds=await surface.boundingBox();
      assert(bounds.width<=room.width+1 && bounds.height<=room.height+1, 'room opens cropped');
      const bar=town.locator('.town-play .room-zoom:visible');
      if(width<1000) assert((await bar.boundingBox()).y>=bounds.y+bounds.height-1, 'toolbar overlap');
      await bar.getByText('+',{exact:true}).click();
      assert((await surface.boundingBox()).width>bounds.width,'zoom in');
      await bar.getByText('Overview',{exact:true}).click();
      assert(Math.abs((await surface.boundingBox()).width-bounds.width)<1,'reset failed');
      await p.keyboard.press('Escape');
      await map.waitFor();
      await p.waitForTimeout(350);
      const after=await garden.boundingBox();
      assert(await garden.evaluate(el=>document.activeElement===el),'lost focus');
      for(const key of ['x','y','width','height']) assert(Math.abs(before[key]-after[key])<2,
        key+' '+JSON.stringify({before,after}));
      await capture('return');
      await settings.click();
      await map.locator('.town-portraits button:visible').first().click();
      assert(await map.locator('.town-follow').inputValue());
      await capture('follow');
      assert.deepEqual(errors,[]);
      console.log(width,theme,'six scenes and focus return passed');
      await p.close();
    }
  } finally {await b.close();}
})();
