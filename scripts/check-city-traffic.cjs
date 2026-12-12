// SVG lengths and tangents must match the browser, including on tight turns.
const { chromium } = require('playwright-core');
const { lots, lanes } = require('tsx/cjs/api').require('../client/src/ui/town/harbor.ts', __filename);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await browser.newPage();
    const hits = await p.evaluate(
      ({ lots, lanes }) => {
        const conflicts = new Set();
        for (const [i, d] of lanes.entries()) {
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          path.setAttribute('d', d);
          const length = Math.floor(path.getTotalLength());
          for (let k = 0; k < length; k++) {
            const a = path.getPointAtLength(k),
              b = path.getPointAtLength(k + 1);
            const theta = Math.atan2(b.y - a.y, b.x - a.x),
              cos = Math.cos(theta),
              sin = Math.sin(theta);
            // Swept half-width includes both travel directions and lane offsets.
            const L = i >= 4 ? 17.2 : 15,
              W = i >= 4 ? 14.6 : 14.1;
            for (const [id, [x, y, w, h]] of Object.entries(lots)) {
              const u = x / 2 - a.x,
                v = y / 2 - h / 4 - a.y;
              if (
                Math.abs(u) > w / 4 + L * Math.abs(cos) + W * Math.abs(sin) ||
                Math.abs(v) > h / 4 + W * Math.abs(cos) + L * Math.abs(sin)
              )
                continue;
              if (
                Math.abs(u * cos + v * sin) > L + (w * Math.abs(cos) + h * Math.abs(sin)) / 4 ||
                Math.abs(v * cos - u * sin) > W + (w * Math.abs(sin) + h * Math.abs(cos)) / 4
              )
                continue;
              conflicts.add(i + ' / ' + id);
            }
          }
        }
        return [...conflicts];
      },
      { lots, lanes },
    );
    require('node:assert/strict').deepEqual(hits, []);
    console.log(lanes.length, 'clear road and rail paths');
  } finally {
    await browser.close();
  }
})();
