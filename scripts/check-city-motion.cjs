// Local canvas only. Run with CHROMIUM_PATH and optional CITY_MOTION_SHEET.
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const path = require('node:path');
const bundle = buildSync({
  stdin: {
    contents:
      'export * from "./gestures";export * from "./cityEffect";export * from "../../art";export * from "./performances";export * from "./repertoire";',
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
    const data = await page.evaluate(() => {
      const sheet = document.createElement('canvas');
      sheet.width = 960;
      sheet.height = 790;
      const out = sheet.getContext('2d');
      out.fillStyle = '#30364a';
      out.fillRect(0, 0, 960, 790);
      out.imageSmoothingEnabled = false;
      const actions = [
        'carry',
        'turn',
        'climb',
        'waveBack',
        'pass',
        'catch',
        'jump',
        'pat',
        'point',
        'dance',
      ];
      const dirs = ['left', 'right', 'up', 'down'];
      for (const [j, action] of actions.entries()) {
        for (const [i, facing] of dirs.entries()) {
          const appearance = {
            ...city.appearanceFromSeed(i + 8),
            topStyle: i % 2 ? 'hoodie' : 'jacket',
            accessory: ['cap', 'headphones', 'glasses', 'bow'][i],
          };
          for (let frame = 0; frame <= 24; frame++) {
            const m = city.gesture(action, facing, frame / 24);
            const s = city.characterSprite({ appearance, ...m });
            if (!s.canvas.width || m.lift < 0 || (frame === 24 && m.lift && action !== 'climb'))
              throw Error(action);
            if (frame % 6) continue;
            const x = i * 240 + frame * 8 + 24 + m.step,
              y = j * 46 + 43;
            out.fillStyle = '#565f74';
            out.fillRect(x - 9, y, 18, 1);
            out.drawImage(s.canvas, x - s.ax, y - s.ay - m.lift);
          }
        }
      }
      const tile = document.createElement('canvas');
      tile.width = 96;
      tile.height = 96;
      const c = tile.getContext('2d', { willReadFrequently: true });
      for (const [j, [name, duration]] of Object.entries(city.lifetime).entries()) {
        let visible = 0;
        for (let frame = -1; frame <= 60; frame++) {
          const t = (frame / 60) * Math.min(duration, 1);
          c.clearRect(0, 0, 96, 96);
          city.cityEffect(c, name, 48, 54, t, 0.65);
          const pixels = c.getImageData(0, 0, 96, 96).data.some((v) => v);
          if ((frame < 0 || t >= duration) && pixels) throw Error(name + ' residual');
          if (pixels) visible++;
          if (frame >= 0 && frame % 5 === 0)
            out.drawImage(tile, 0, 0, 96, 96, (frame / 5) * 73, 462 + j * 42, 72, 42);
          c.clearRect(0, 0, 96, 96);
          city.cityEffect(c, name, 48, 54, t, 0.65, true);
          if (name !== 'portal.open' && c.getImageData(0, 0, 96, 96).data.some((v) => v))
            throw Error(name + ' quiet');
        }
        if (!visible) throw Error(name + ' missing');
      }
      tile.width = 384;
      tile.height = 224;
      const cues = city.repertoire();
      for (const [i, key] of ['zoo/feed', 'cafe/brew', 'station/meet', 'prison/exercise'].entries()) {
        const cue = cues.find((q) => q[0] + '/' + q[4] === key);
        for (let j = 0; j < 3; j++) {
          const t = [2.4, 3.9, 5.2][j];
          city.perform(c, cue, t, t, [
            { id: 'a', seed: 12 },
            { id: 'b', seed: 51 },
          ]);
          out.drawImage(tile, 152, 102, 80, 62, i * 240 + j * 80, 692, 80, 62);
        }
      }
      return sheet.toDataURL();
    });
    if (process.env.CITY_MOTION_SHEET)
      require('node:fs').writeFileSync(
        process.env.CITY_MOTION_SHEET,
        Buffer.from(data.split(',')[1], 'base64'),
      );
    console.log('1000 pose samples, 310 effect samples with quiet replay, 12 paired frames');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
