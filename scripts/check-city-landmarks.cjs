// Fixed scale observer captures for comparing adjoining courtyards without map labels.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(theme=>localStorage.setItem('qubit-office:prefs',JSON.stringify({theme,daylight:'day'})),process.env.CITY_THEME || 'none');
    await p.goto((process.env.CITY_URL || 'http://127.0.0.1:4747')+'/?mock=1&city=1&sessions=24&speed=0.001&lang=en&seed=2&hora=13');
    const map = p.locator('.town-map');
    await map.waitFor();
    await p.addStyleTag({content:'.town-map [data-place] {opacity:0!important} .ui-toast, .ui-feed{visibility:hidden!important}'});
    async function capture(id) {
      await p.waitForTimeout(360);
      await map.screenshot({path:path.join(process.env.CITY_FRAMES || '.',id+'.png')});
    }
    await capture('overview');
    await map.locator('.town-tools button').filter({hasText:/^Street level$/i}).first().evaluate(el=>el.click());
    await p.keyboard.press('Tab');
    const sites = await map.locator('[data-place]').evaluateAll(nodes=>[...new Set(nodes.map(n=>n.dataset.place))]);
    assert.equal(sites.length,49);
    for (const id of sites) {
      // Reset the zoom cap after wide destinations such as the airport.
      await map.locator('.town-tools button').filter({hasText:/^Street level$/i}).first().evaluate(el=>el.click());
      const door = map.locator('[data-place='+id+']').first();
      await door.focus();
      await p.waitForFunction(id => {
        const node = document.querySelector('[data-place="'+id+'"]');
        const door = node.getBoundingClientRect(), map = node.closest('.town-map').getBoundingClientRect();
        return door.right > map.left && door.left < map.right && door.bottom > map.top && door.top < map.bottom;
      }, id);
      await capture(id);
      const box = await door.boundingBox(), view = await map.boundingBox();
      assert(box.x+box.width>view.x && box.x<view.x+view.width && box.y+box.height>view.y && box.y<view.y+view.height,id);
      if (id === 'suburb' && !process.env.CITY_THEME) {
        const x = view.x + view.width * .42, y = view.y + view.height * .25;
        await p.mouse.move(x, y);
        await p.mouse.down();
        await p.mouse.move(x + view.width * .36, y + view.height * .58, {steps: 12});
        await p.mouse.up();
        await capture('ridge');
        // Restore keyboard focus mode after the pointer drag.
        await p.keyboard.press('Tab');
      }
    }
    assert.deepEqual(errors,[]);
  } finally { await b.close(); }
})();
