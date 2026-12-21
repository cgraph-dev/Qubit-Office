// Local canvas only. Run with CHROMIUM_PATH and optional CITY_MOTION_SHEET.
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const path = require('node:path');
const bundle = buildSync({
  stdin: {
    contents:
      'export * as colors from "../../../../shared/world/appearance-flat";export * from "./gestures";export * from "./cityEffect";export * from "../../art";export * from "./performances";export * from "./repertoire";',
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
      const poses = new Map();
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
            const normalized = { dir:m.dir, pose:m.pose, held:m.held, frame:m.frame % city.poseFrameCount(m.pose) };
            poses.set(JSON.stringify(normalized), normalized);
            if (frame % 6) continue;
            const x = i * 240 + frame * 8 + 24 + m.step,
              y = j * 46 + 43;
            out.fillStyle = '#565f74';
            out.fillRect(x - 9, y, 18, 1);
            out.drawImage(s.canvas, x - s.ax, y - s.ay - m.lift);
          }
        }
      }
      // Lift and step translate the same sprite. Exercise every distinct raster
      // request once per skin/top pair and check that pigment never changes its mask.
      const { SKINS, JACKET_COLORS, TOP_COLORS } = city.colors;
      const masks = new Map();
      const colors = document.createElement('canvas');
      colors.width = 32 * (JACKET_COLORS.length + TOP_COLORS.length);
      colors.height = 44 * SKINS.length;
      const swatches = colors.getContext('2d');
      swatches.fillStyle = '#30364a';
      swatches.fillRect(0,0,colors.width,colors.height);
      const probe = document.createElement('canvas');
      const read = probe.getContext('2d', { willReadFrequently:true });
      let checks = 0;
      for (const [row,skin] of SKINS.entries()) {
        let column = 0;
        for (const [topStyle, palette] of [['jacket',JACKET_COLORS],['hoodie',TOP_COLORS]]) {
          const hashes = new Set();
          for (const top of palette) {
            const appearance = { ...city.appearanceFromSeed(9), topStyle, skin, top };
            for (const [key, pose] of poses) {
              const {canvas} = city.characterSprite({appearance, ...pose});
              if (probe.width !== canvas.width) probe.width = canvas.width;
              if (probe.height !== canvas.height) probe.height = canvas.height;
              read.clearRect(0,0,probe.width,probe.height);
              read.drawImage(canvas,0,0);
              const rgba = new Uint32Array(read.getImageData(0,0,probe.width,probe.height).data.buffer);
              let mask = 0, hash = 0;
              for (const pixel of rgba) {
                mask = Math.imul(mask,31) + (pixel >>> 24) | 0;
                hash = Math.imul(hash,31) + pixel | 0;
              }
              const id = topStyle + key;
              if (!mask || (masks.has(id) && masks.get(id) !== mask)) throw Error('Invalid silhouette ' + id + skin + top);
              masks.set(id,mask);
              if (pose.dir === 'down' && pose.pose === 'stand' && pose.held === 'none' && pose.frame === 0) {
                hashes.add(hash);
                swatches.drawImage(canvas,32*column,44*row);
              }
              checks++;
            }
            column++;
          }
          if (hashes.size !== palette.length) throw Error('Indistinguishable tops ' + hashes.size + ' ' + topStyle + skin);
        }
      }
      const tile = document.createElement('canvas');
      tile.width = 96;
      tile.height = 96;
      const c = tile.getContext('2d', { willReadFrequently: true });
      for (const [j, [name, duration]] of Object.entries(city.lifetime).entries()) {
        let visible = 0;
        for (let frame = -1; frame <= 60; frame++) {
          const t = (frame / 60) * (Number.isFinite(duration) ? duration : 1);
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
      return {sheet:sheet.toDataURL(), colors:colors.toDataURL(), checks};
    });
    if (process.env.CITY_MOTION_SHEET)
      require('node:fs').writeFileSync(
        process.env.CITY_MOTION_SHEET,
        Buffer.from(data.sheet.split(',')[1], 'base64'),
      );
    if (process.env.CITY_COLOR_SHEET)
      require('node:fs').writeFileSync(process.env.CITY_COLOR_SHEET, Buffer.from(data.colors.split(',')[1], 'base64'));
    console.log(data.checks, 'gesture palette renders');
    console.log('1000 pose samples, 310 effect samples with quiet replay, 12 paired frames');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
