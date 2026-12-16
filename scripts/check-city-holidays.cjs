const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const renderer = buildSync({
  stdin: {
    resolveDir: require('node:path').resolve(__dirname, '../client/src/ui/town'),
    contents: `
      import { frontage } from './frontage';
      import { plaza } from './plaza';
      import { lots } from './harbor';
      import { facadeHeight, groundPitch } from '../../art/town/projection';
      const doors = Object.fromEntries(Object.entries(lots).map(([id,d]) => [id, d.map(x => x / 2)]));
      window.checkThemes = () => {
        const c = document.createElement('canvas').getContext('2d');
        c.canvas.width = c.canvas.height = 1000;
        const failures = [];
        for (const zoom of [.63,1.25,2]) for (const id of ['square', 'market', 'hotel', 'homes', 'cafe', 'restaurant','base','school','hall','hospital','station','theatre','police','tech','cabaret','alley','airport']) {
          const [x,y,w,raw] = doors[id];
          const square = id === 'square';
          const layer = square ? plaza(c, 0, raw / 2, w, raw) : frontage(id, x, y, w, facadeHeight(id, doors));
          function paint(theme) {
            c.resetTransform();
            c.clearRect(0,0,1000,1000);
            c.translate(500, square ? 500 : 960);
            c.scale(zoom, zoom * groundPitch);
            if (!square) c.translate(-x * 2, -y * 2);
            layer.paint(c, 2, new Map(), 0, -1, undefined, 0, theme);
            return c.canvas.toDataURL();
          }
          const normal = paint('none'), winter = paint('christmas'), spooky = paint('halloween');
          if (new Set([normal,winter,spooky]).size !== 3 || normal !== paint('none')) failures.push([id,zoom]);
        }
        return failures;
      };
    `,
  },
  write: false, bundle: true, format: 'iife',
}).outputFiles[0].text;

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage();
    await p.evaluate(renderer);
    assert.deepEqual(await p.evaluate(() => window.checkThemes()), []);
    console.log('Street layers at three scales changed for both holidays and returned to identical normal pixels.');
  } finally {
    await b.close();
  }
})();
