// SVG lengths and tangents must match the browser, including on tight turns.
const { chromium } = require('playwright-core');
const { lots, lanes } = require('tsx/cjs/api').require('../client/src/ui/town/harbor.ts', __filename);
const { fleetSizes, roads, turningBays } = require('tsx/cjs/api').require('../client/src/ui/town/geography.ts', __filename);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await browser.newPage();
    const code = require('esbuild').buildSync({
      entryPoints: [require.resolve('../client/src/ui/town/driving.ts')],
      bundle: true, write: false, globalName: 'driving',
    });
    await p.addScriptTag({ content: code.outputFiles[0].text });
    const hits = await p.evaluate(
      ({ lots, lanes, fleetSizes, roads, turningBays }) => {
        const conflicts = new Set();
        // Separating axes for the largest vehicle body (excluding its shadow).
        function overlaps(a, b) {
          const dx = a.x - b.x, dy = a.y - b.y;
          if (Math.abs(dx) > 31 || Math.abs(dy) > 31) return false;
          const c = Math.abs(a.cos * b.cos + a.sin * b.sin);
          const s = Math.abs(a.sin * b.cos - a.cos * b.sin);
          return [a, b].every(({ cos, sin }) =>
            Math.abs(dx * cos + dy * sin) < 14 * (1 + c) + 5 * s &&
            Math.abs(dy * cos - dx * sin) < 5 * (1 + c) + 14 * s);
        }
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.lineWidth = 22;
        ctx.lineJoin = 'round';
        const surface = new Path2D([...roads, ...turningBays].join(' '));
        const circuits = [];
        for (const [i, d] of lanes.entries()) {
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          path.setAttribute('d', d);
          const length = Math.floor(path.getTotalLength());
          const samples = [];
          for (let k = 0; k < length; k++) {
            const a = path.getPointAtLength(k),
              b = path.getPointAtLength(k + 1);
            const theta = Math.atan2(b.y - a.y, b.x - a.x),
              cos = Math.cos(theta),
              sin = Math.sin(theta);
            samples.push({ x: a.x, y: a.y, angle: theta });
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
          const count = fleetSizes[i];
          if (!count) continue;
          const open = i === 3;
          for (const reverse of open ? [false, true] : [false]) {
            const line = driving.drivingLine(samples, i, reverse).map(({ x, y, angle }) => ({
              x, y, cos: Math.cos(angle), sin: Math.sin(angle),
            }));
            for (let k = 0; k < length; k++) {
              const a = line[k], b = line[(k + 1) % length];
              if (!ctx.isPointInStroke(surface, a.x, a.y))
                conflicts.add('off road ' + i + ' near ' + Math.round(a.x) + ',' + Math.round(a.y));
              if ((!open || k + 1 < length) && Math.hypot(a.x - b.x, a.y - b.y) > 2)
                conflicts.add('lane jump ' + i);
              // Fractional starting offsets can round either way on a given tick.
              for (let j = open ? 2 : 1; j < count; j += open ? 2 : 1) {
                const gap = j * length / count;
                for (const step of [Math.floor(gap), Math.ceil(gap)])
                  if (overlaps(a, line[(k + step) % length])) conflicts.add('fleet ' + i);
              }
              // Independent circuits can meet at any phase, including on shared streets.
              for (const other of circuits)
                if (other.some((v) => overlaps(a, v))) conflicts.add('shared street ' + i + ' near ' + Math.round(a.x) + ',' + Math.round(a.y));
            }
            circuits.push(line);
          }
        }
        return [...conflicts];
      },
      { lots, lanes, fleetSizes, roads, turningBays },
    );
    require('node:assert/strict').deepEqual(hits, []);
    console.log(lanes.length, 'clear road and rail paths');
  } finally {
    await browser.close();
  }
})();
