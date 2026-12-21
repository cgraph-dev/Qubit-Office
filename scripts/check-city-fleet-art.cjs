const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const fs = require('node:fs/promises');

async function main() {
  const bundle = buildSync({
    entryPoints: ['client/src/ui/town/vehicles.ts'], bundle: true, write: false, globalName: 'art',
  });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const results = await page.evaluate(() => {
      const { models, headings } = art.fleetArt;
      const canvas = document.createElement('canvas');
      const size = 160;
      canvas.width = canvas.height = size;
      const c = canvas.getContext('2d', { willReadFrequently: true });
      const sheet = document.createElement('canvas');
      sheet.width = 8 * size;
      sheet.height = models * size;
      const gallery = sheet.getContext('2d');
      gallery.fillStyle = '#283149';
      gallery.fillRect(0, 0, sheet.width, sheet.height);
      let samples = 0;
      const daylight = new Set();
      for (let model = 0; model < models; model++) {
        for (let h = 0; h < headings; h++) {
          const angle = h * 2 * Math.PI / headings;
          const variants = new Set();
          for (const braking of [false, true]) for (const signal of [0, -1, 1])
            for (const night of [0, .5, 1]) for (const distance of [0, Math.PI]) {
              c.clearRect(0, 0, size, size);
              art.paintVehicle(c, { model, angle, braking, distance, signal, index: 0, x: size/2, y: size/2 }, night);
              const data = new Uint32Array(c.getImageData(0, 0, size, size).data.buffer);
              let hash = 0, opaque = 0;
              for (let j = 0; j < data.length; j++) {
                if (!data[j]) continue;
                if (data[j] >>> 24 > 128) {
                  opaque++;
                  if (j < size || j >= data.length-size || j%size === 0 || j%size === size-1)
                    throw Error('Clipped body ' + [model,h,braking,signal,night,distance]);
                }
                hash = Math.imul(hash ^ data[j], 16777619) + j | 0;
              }
              if (opaque < 50) throw Error('Missing vehicle ' + [model,h]);
              variants.add(hash);
              if (!braking && !signal && !distance) {
                if (!night && !h) daylight.add(hash);
                if (h % (headings/8) === 0 && night === (h >= headings/2 ? 1 : 0))
                  gallery.drawImage(canvas, h*8/headings*size, model*size);
              }
              samples++;
            }
          // Occluded wheels and rear lights can intentionally give identical frames.
          if (variants.size < 9) throw Error('Insufficient signal/lighting states ' + [model,h,variants.size]);
        }
      }
      return { samples, models, headings, distinct: daylight.size, image: sheet.toDataURL() };
    });
    const { image, ...counts } = results;
    assert.equal(counts.distinct, counts.models);
    assert.equal(counts.samples, counts.models * counts.headings * 36);
    if (process.argv[2]) await fs.writeFile(process.argv[2], Buffer.from(image.split(',')[1], 'base64'));
    console.log(counts);
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
