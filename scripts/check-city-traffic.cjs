// SVG lengths and tangents must match the browser, including on tight turns.
const { chromium } = require('playwright-core');
const { lines, timetable } = require('tsx/cjs/api').require('../client/src/ui/town/journeys.ts', __filename);
const { lanes } = require('tsx/cjs/api').require('../client/src/ui/town/harbor.ts', __filename);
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
      ({ lots, lanes, buses, fleetSizes, roads, turningBays }) => {
        const conflicts = new Set();
        // Separating axes for the largest vehicle body (excluding its shadow).
        function overlaps(a, b) {
          const dx = a.x - b.x, dy = a.y - b.y;
          if (Math.abs(dx) > 42 || Math.abs(dy) > 42) return false;
          const c = Math.abs(a.cos * b.cos + a.sin * b.sin);
          const s = Math.abs(a.sin * b.cos - a.cos * b.sin);
          return [a, b].every(({ cos, sin }) =>
            Math.abs(dx * cos + dy * sin) < 18.75 * (1 + c) + 7.5 * s &&
            Math.abs(dy * cos - dx * sin) < 7.5 * (1 + c) + 18.75 * s);
        }
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.lineWidth = 32;
        ctx.lineJoin = 'round';
        const surface = new Path2D([...roads, ...turningBays].join(' '));
        function checkFootprint(i, a, L, W) {
          const cos = Math.cos(a.angle), sin = Math.sin(a.angle);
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
        // Timetables already contain the actual offset lane, unlike the road centrelines.
        for (const [index, lane] of buses.entries())
          for (const point of lane) checkFootprint('bus ' + index, point, 18.75, 7.5);
        // The coastal bus and the eastbound cars meet on the diagonal by
        // the cemetery. Verify their footprints at every relative phase.
        const bend = buses[0].filter(b => b.x >= 894 && b.x < 1050 && b.y > 350 && b.y < 477)
          .map(b => ({ ...b, cos: Math.cos(b.angle), sin: Math.sin(b.angle) }));
        if (!bend.length) conflicts.add('missing cemetery bus lane');
        const circuits = [];
        for (const [i, d] of lanes.entries()) {
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          path.setAttribute('d', d);
          const length = Math.floor(path.getTotalLength());
          const samples = [];
          for (let k = 0; k < length; k++) {
            const a = path.getPointAtLength(k),
              b = path.getPointAtLength(k + 1);
            const point = { x: a.x, y: a.y, angle: Math.atan2(b.y - a.y, b.x - a.x) };
            samples.push(point);
            // Swept half-width includes both travel directions and lane offsets.
            const L = i >= fleetSizes.length ? 17.2 : 15,
              W = i >= fleetSizes.length ? 14.6 : 14.1;
            checkFootprint(i, point, L, W);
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
              checkFootprint("ambient " + i, { ...a, angle: Math.atan2(a.sin,a.cos) }, 18.75, 7.5);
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
            if (i === 2 && line.some(a => bend.some(b => overlaps(a, b))))
              conflicts.add('oncoming traffic at cemetery');
            circuits.push(line);
          }
        }
        return [...conflicts];
      },
      { lots: require('./city-footprints.cjs'), lanes, buses: lines.map((_, i) => timetable(i).lane), fleetSizes, roads, turningBays },
    );
    require('node:assert/strict').deepEqual(hits, []);
    const classic = require('esbuild').buildSync({
      entryPoints: [require.resolve('../client/src/ui/town/avenues.ts')],
      bundle: true, write: false, globalName: 'avenues',
    });
    await p.addScriptTag({ content: classic.outputFiles[0].text });
    const violations = await p.evaluate(() => {
      const bad = new Set();
      const surface = avenues.streetSurface();
      const c = document.createElement('canvas').getContext('2d');
      c.lineWidth = 37;
      for (const i of avenues.fleets.keys()) {
        for (const reverse of [true, false]) {
          for (const { x, y, angle } of avenues.trafficLine(avenues.circuits[i], reverse)) {
            let onRoad = c.isPointInStroke(surface, x, y);
            for (const [u, v] of avenues.islands) {
              if (Math.hypot(u-x, v-y) <= 46) onRoad = true;
              const dx = Math.abs((u-x)*Math.cos(angle) + (v-y)*Math.sin(angle));
              const dy = Math.abs((v-y)*Math.cos(angle) - (u-x)*Math.sin(angle));
              if (Math.hypot(Math.max(0, dx - avenues.carBounds.width / 2), Math.max(0, dy - avenues.carBounds.height / 2)) < 17)
                bad.add('island ' + u + ',' + v + ' route ' + i);
            }
            if (!onRoad) bad.add('off avenue ' + Math.round(x) + ',' + Math.round(y));
          }
        }
      }
      return [...bad];
    });
    require('node:assert/strict').deepEqual(violations, []);
    console.log('Both directions clear all three classic roundabouts');
    console.log(lines.length, 'bus routes clear the city footprints');
    console.log(lanes.length, 'clear road and rail paths');
  } finally {
    await browser.close();
  }
})();
