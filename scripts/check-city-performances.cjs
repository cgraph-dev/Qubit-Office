// Sweep the full eight-second cue, without touching saved sessions or providers.
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const assert = require('node:assert/strict');
const path = require('node:path');
const bundle = buildSync({
  stdin: {
    contents: 'export * from "./performances";export * from "./repertoire";export * from "./handoff";',
    resolveDir: path.resolve(__dirname, '../client/src/ui/town'),
  },
  write: false,
  bundle: true,
  globalName: 'city',
  format: 'iife',
  define: { 'import.meta.env.DEV': 'false' },
}).outputFiles[0].text;
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: bundle });
    const result = await page.evaluate(() => {
      const tile = document.createElement('canvas');
      tile.width = 384;
      tile.height = 224;
      const c = tile.getContext('2d', { willReadFrequently: true });
      const sheet = document.createElement('canvas');
      sheet.width = 6 * 162;
      sheet.height = 5 * 104;
      const out = sheet.getContext('2d');
      const cast = [
        { id: 'one', seed: 12 },
        { id: 'two', seed: 51 },
      ];
      let frames = 0,
        items = 0;
      const cues = city.repertoire();
      for (const cue of cues) {
        const handoff = city.transferFor(cue);
        const key = cue[0] + '/' + cue[4];
        for (const count of [0, 1]) for (const seconds of [0, 4, 7]) {
          const seen = new Set();
          city.perform(c, cue, seconds, seconds, cast.slice(0, count), 13, false, n => seen.add(n));
          if ([...seen].some(n => n >= count)) throw Error(key + ' invented a visitor');
          if (count && seconds === 4 && !seen.has(0)) throw Error(key + ' missing solo visitor');
        }
        if (cue[0] === 'cinema') {
          const guests = Array.from({ length: 10 }, (_, i) => ({ id: String(i), seed: i + 1 }));
          const seen = new Set();
          city.perform(c, cue, 4, 4, guests, 13, false, n => {
            if (seen.has(n)) throw Error(key + ' duplicated a visitor across seating banks');
            seen.add(n);
          });
          if (seen.size < 3) throw Error(key + ' missing audience');
        }
        const addedScene = cues.indexOf(cue) >= 91;
        for (let i = 0; i <= 96; i++) {
          const heads = [];
          c.clearRect(0, 0, 384, 224);
          city.perform(c, cue, i / 12, i / 12, cast, 13, false, (n, x, y) => {
            heads[n] = { x, y };
          });
          frames++;
          if (addedScene && (heads.length !== 2 || Math.hypot(heads[0].x - heads[1].x, heads[0].y - heads[1].y) < 16))
            throw Error(key + ' actors missing or colliding at ' + i);
          if (heads.some((a) => !(a.x >= 0 && a.x <= 384 && a.y >= 0 && a.y < 224)))
            throw Error(key + ' out of bounds ' + i);
          if (handoff) {
            if (heads.length !== 2 || heads[1].x - heads[0].x < 23) throw Error(key + ' spacing ' + i);
            if (i === 47) {
              const x = (items % 6) * 162,
                y = Math.floor(items / 6) * 104;
              out.drawImage(tile, 112, 84, 160, 84, x, y, 160, 84);
              out.fillStyle = 'white';
              out.font = '12px monospace';
              out.fillText(key, x + 1, y + 98);
              items++;
            }
          }
        }
      }
      return { items, frames, sheet: sheet.toDataURL() };
    });
    require('node:fs').writeFileSync(
      process.env.CITY_SHEET || '/tmp/city-exchanges.png',
      Buffer.from(result.sheet.split(',')[1], 'base64'),
    );
    console.log(result.frames, 'frames,', result.items, 'two-person exchanges');
    assert.equal(result.items, 26);
    assert.equal(result.frames, 140 * 97);
  } finally {
    await browser.close();
  }
})();
