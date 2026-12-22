const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const renderer = buildSync({
  stdin: {
    resolveDir: require('node:path').resolve(__dirname, '../client/src/ui/town'),
    contents: `
      import { groundTiles } from './groundTiles';
      import { setback } from '../../art/town/forecourt';
      import { groundPitch } from "../../art/town/projection";
      import { harbor, lots } from './harbor';
      // Sample actual ground without cars, daylight filters or labels. Compare
      // median RGB off the lane stripes so individual aggregate flecks are safe.
      window.checkAsphalt = () => {
        const {ground,disposeForest} = harbor();
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=120;
        const c=canvas.getContext('2d',{willReadFrequently:true});
        const samples=[[770,315],[805,343],[805,391],[885,315],[969,350],
          [969,375],[843,372],[1615,480],[1815,480],[2007,480],[2155,480],[2155,466],[2155,494]];
        try {
          return samples.map(([x,y])=>{
            c.setTransform(1.5,0,0,1.5,60-x*3,60-y*3);
            ground(c,0);
            const pixels=c.getImageData(54,54,12,12).data;
            if(pixels.some((v,i)=>i%4===3 && v!==255))throw Error('Missing ground at '+x+','+y);
            const rgb=[0,1,2].map(channel=>pixels.filter((_,i)=>i%4===channel).sort()[72]);
            return {x,y,rgb};
          });
        } finally { disposeForest?.(); }
      };
      // Sample five harbor units above the threshold, inside the door.
      window.doorOffset = id => (setback(id) + 5) * 2 / lots[id][3];
      window.checkSeams = () => {
        const source = document.createElement('canvas');
        source.width = source.height = 2400;
        source.getContext('2d').fillRect(0, 0, 2400, 2400);
        const tiles = groundTiles(source);
        let result = tiles.next();
        while (!result.done) result = tiles.next();
        const draw = result.value;
        const screen = document.createElement('canvas');
        screen.width = screen.height = 96;
        const c = screen.getContext('2d', { willReadFrequently: true });
        let frames = 0;
        for (const scale of [0.25, 0.375, 0.63, 1, 1.37, 2, 3]) {
          const pitch = scale * groundPitch;
          for (let i = 0; i < 32; i++) {
            c.resetTransform();
            c.clearRect(0, 0, 96, 96);
            c.setTransform(scale, 0, 0, pitch, 8 + 2.5 * i - 1024 * scale, 87 - 2.45 * i - 1024 * pitch);
            draw(c);
            const pixels = new Uint32Array(c.getImageData(0, 0, 96, 96).data.buffer);
            if (pixels.some(p => p !== 0xff000000)) throw Error('Seam at ' + scale + ' frame ' + i);
            frames++;
          }
        }
        return frames;
      }
    `,
  },
  write: false,
  bundle: true,
  format: 'iife',
}).outputFiles[0].text;

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 910 }, serviceWorkers: 'block' });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.evaluate(renderer);
    console.log('Opaque tile boundaries across', await p.evaluate(() => window.checkSeams()), 'pan frames');
    const asphalt=await p.evaluate(()=>window.checkAsphalt());
    for(const {x,y,rgb} of asphalt){
      // The northbound arrow occupies the original sample. Check its
      // enamel and the bare asphalt on both sides of the arrow separately.
      if(x===2155 && y===480){
        assert.deepEqual(rgb,[255,239,208]);
        continue;
      }
      assert.ok(rgb.every((value,i)=>Math.abs(value-asphalt[0].rgb[i])<=3),
        'Asphalt changed at '+x+','+y+' '+JSON.stringify(asphalt));
    }
    console.log('Matching asphalt across',asphalt.length-1,'road samples and one painted arrow');
    const hour = process.env.CITY_NIGHT === '1' ? 23 : 13;
    await p.goto(`${process.env.CITY_URL || 'http://127.0.0.1:4747'}/?mock=1&city=1&lang=en&hora=${hour}&speed=0.001`);
    const town = p.locator('dialog.town:not(.subway)');
    await town.waitFor();
    await p.evaluate(renderer);
    const prefix = process.env.CITY_SHEET;
    const map = town.locator('.town-map');
    const feed = p.locator('.ui-feed [aria-expanded]').first();
    if (await feed.getAttribute('aria-expanded') === 'true') await p.locator('.ui-feed__title').click();
    const sites = ['hotel', 'theatre', 'castle', 'hall', 'hospital', 'police', 'cafe', 'market', 'homes'];
    for (const id of sites) {
      await p.keyboard.press('Tab');
      // Jump before the queued wheel frame can crop the new district.
      await map.evaluate((el, target) => {
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        const { x, y, width, height } = el.getBoundingClientRect();
        for (let i = 0; i < 16; i++)
          el.dispatchEvent(
            new WheelEvent('wheel', { clientX: x + width / 2, clientY: y + height / 2, deltaY: -10 }),
          );
        el.querySelector('[data-place=' + target + ']').focus({ preventScroll: true });
      }, id);
      await p.waitForTimeout(270);
      for (let frame = 0; frame < (id === 'market' ? 12 : 1); frame++) {
        await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())));
        const target = await map.locator('[data-place=' + id + ']').evaluate(b => {
          const { x, y, width, height } = b.getBoundingClientRect();
          const top = document.elementFromPoint(x + width / 2, y + height * (1 - window.doorOffset(b.dataset.place)));
          return top?.closest('[data-place]')?.dataset.place;
        });
        assert.equal(target, id, 'Door hit test for ' + id + ' frame ' + frame);
      }
      if (prefix) await map.screenshot({ path: prefix + '-' + id + '.png' });
    }
    assert.deepEqual(errors, []);
    console.log('All nine landmark doors hit their own destination at street scale');
  } finally {
    await b.close();
  }
})();
