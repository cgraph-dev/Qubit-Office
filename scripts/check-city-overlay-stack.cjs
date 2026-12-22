const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
const out = process.env.CITY_FRAMES || '/tmp/city-overlays';
const origin = process.env.CITY_URL || 'http://127.0.0.1:17923';

(async () => {
  fs.mkdirSync(out,{recursive:true});
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(10000);
    await page.addInitScript(()=>localStorage.setItem('qubit-city-local-weather','rain'));
    await page.goto(origin+'/?mock=1&city=1&sessions=6&lang=en&seed=2&hora=23');
    await page.locator('.town-map').waitFor();
    async function pressed(button,on) {
      if(await button.getAttribute('aria-pressed')!==String(on)) await button.click();
      assert.equal(await button.getAttribute('aria-pressed'),String(on));
    }
    const feed = page.locator('.ui-feed__head [aria-expanded]');
    const tools = page.locator('.town-tools');
    const input = page.locator('.town-finder input');
    for(let i=0;i<32;i++) {
      const [labels,activity,quiet,sparse,search]=[1,2,4,8,16].map(bit=>!!(i&bit));
      await pressed(page.locator('.ui-map-labels'),labels);
      if(await feed.getAttribute('aria-expanded')!==String(activity)) await feed.click();
      await page.locator('.town-settings').click();
      await tools.waitFor();
      const motion=page.locator('.town-motion input');
      await motion.setChecked(quiet);
      assert.equal(await motion.isChecked(),quiet);
      await pressed(tools.getByRole('button',{name:'Fewer particles'}),sparse);
      const particleButton=tools.getByRole('button',{name:'Fewer particles'});
      assert(await particleButton.evaluate(b=>b.offsetWidth>=b.parentElement.clientWidth*0.4));
      if(search) {
        await input.fill('hospital');
        const result=page.locator('.town-finder [data-visit=hospital]').first();
        await result.waitFor();
        await result.click({trial:true});
        assert(await result.evaluate(el=>{
          const r=el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }));
      } else await page.keyboard.press('Escape');
      assert.equal(await tools.isVisible(),search);
      assert.equal(await feed.getAttribute('aria-expanded'),String(activity));
      await page.screenshot({path:out+'/overlay-'+i+'.jpg',quality:85});
      if(search) await page.keyboard.press('Escape');
    }
    assert.deepEqual(errors,[]);
    console.log('32 overlay states passed');
  } finally { await browser.close(); }
})();
