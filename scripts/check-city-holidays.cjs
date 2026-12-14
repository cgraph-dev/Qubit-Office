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
      import { facadeHeight, groundPitch } from './projection';
      const doors = Object.fromEntries(Object.entries(lots).map(([id,d]) => [id, d.map(x => x / 2)]));
      window.checkThemes = () => {
        const c = document.createElement('canvas').getContext('2d');
        c.canvas.width = c.canvas.height = 400;
        const failures = [];
        for (const id of ['square', 'market', 'hotel', 'homes', 'cafe', 'restaurant']) {
          const [x,y,w,raw] = doors[id];
          const square = id === 'square';
          const layer = square ? plaza(c, 0, raw / 2, w, raw) : frontage(id, x, y, w, facadeHeight(id, doors));
          function paint(theme) {
            c.resetTransform();
            c.clearRect(0,0,400,400);
            c.translate(200, square ? 200 : 360);
            c.scale(1.25, 1.25 * groundPitch);
            if (!square) c.translate(-x * 2, -y * 2);
            layer.paint(c, 2, new Map(), 0, -1, undefined, 0, theme);
            return c.canvas.toDataURL();
          }
          const normal = paint('none'), winter = paint('christmas'), spooky = paint('halloween');
          if (new Set([normal,winter,spooky]).size !== 3 || normal !== paint('none')) failures.push(id);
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
    console.log('Six street layers changed for both holidays and returned to identical normal pixels.');
  } finally {
    await b.close();
  }
})();
