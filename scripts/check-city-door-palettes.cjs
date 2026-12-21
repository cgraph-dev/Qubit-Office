// Sweep the shipped departments and district defaults in both elevations.
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');

async function run() {
  const bundle = buildSync({
    stdin: {
      resolveDir: process.cwd() + '/client/src',
      contents: `
        export { paintDoor, doorStyle } from './world/render/threshold';
        export { roomStyle, finishes } from './world/layout/roomStyle';
        export { plans } from './world/layout/departments';
        export { TILE } from './world/constants';`,
    },
    bundle: true, write: false, globalName: 'art',
  });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const result = await page.evaluate(() => {
      const cases = new Map(), palettes = new Set(), mechanisms = new Set();
      for (const [place, departments] of Object.entries(art.plans)) {
        for (const department of [undefined, ...departments]) for (const y of [0, 3]) {
          const room = { id: place, department, rect: { y: 0 }, door: { x: 0, y, w: 2, h: 1 } };
          const style = art.roomStyle(room, place);
          const kind = art.doorStyle(room, place);
          palettes.add(style);
          mechanisms.add(kind);
          cases.set([style, kind, y].join('/'), { room, place, style });
        }
      }
      const sheet = document.createElement('canvas');
      sheet.width = 700;
      sheet.height = cases.size * 84;
      const g = sheet.getContext('2d');
      g.fillStyle = '#30364b';
      g.fillRect(0, 0, sheet.width, sheet.height);
      g.imageSmoothingEnabled = false;
      g.font = '14px system-ui';
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 48;
      const c = canvas.getContext('2d', { willReadFrequently: true });
      let row = 0, samples = 0;
      for (const [name, {room, place, style}] of cases) {
        g.fillStyle = '#ffffff';
        g.fillText(name, 10, row*84+46);
        const gold = parseInt(art.finishes[style][2].slice(1), 16);
        let closed;
        for (let frame = 0; frame <= 100; frame++) {
          c.clearRect(0, 0, 48, 48);
          c.save();
          c.translate(8, 41-(room.door.y+1)*art.TILE);
          art.paintDoor(c, room, place, frame/100);
          c.restore();
          const data = c.getImageData(0,0,48,48).data;
          let trim = 0, coverage = 0;
          for (let j = 0; j < data.length; j += 4) {
            if (!data[j+3]) continue;
            const x = j/4 % 48, y = Math.floor(j/192);
            if (!x || !y || x === 47 || y === 47) throw Error('Clipped ' + name);
            if ((data[j] << 16 | data[j+1] << 8 | data[j+2]) === gold) trim++;
            coverage++;
          }
          if (trim < 30) throw Error('Missing trim ' + name + ' at ' + frame);
          if (!frame) closed = coverage;
          if (frame === 100 && coverage >= closed/2) throw Error('Blocked ' + name);
          if (frame % 25 === 0) g.drawImage(canvas, 180+frame*4, row*84-6, 96, 96);
          samples++;
        }
        row++;
      }
      return { samples, cases: cases.size, palettes: palettes.size, expected: Object.keys(art.finishes).length,
        mechanisms: mechanisms.size, image: sheet.toDataURL() };
    });
    const { image, ...counts } = result;
    console.log(counts);
    assert.equal(counts.palettes, counts.expected);
    assert.equal(counts.mechanisms, 5);
    if (process.argv[2]) await fs.writeFile(process.argv[2], Buffer.from(image.split(',')[1], 'base64'));
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
