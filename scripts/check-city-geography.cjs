const { chromium } = require('playwright-core');
const load = (name) => require('tsx/cjs/api').require('../client/src/ui/town/' + name + '.ts', __filename);
const { lanes, lots, network } = load('harbor');
const routes = [];
for (let j = 0; j < network.h; j++)
  for (let i = 0; i < network.w; i++) if (network.walkable(i, j)) routes.push([4 * i, 4 * j]);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await b.newPage();
    const errors = await page.evaluate(
      ({ lanes, lots, routes, shoreline, river, roads, crossings, boardwalks, riverBridge }) => {
        const c = document.createElement('canvas').getContext('2d');
        const coast = new Path2D(shoreline),
          stream = new Path2D(river);
        const issues = new Map();
        function issue(id, x, y) {
          if (!issues.has(id)) issues.set(id, [Math.round(x), Math.round(y), 0]);
          issues.get(id)[2]++;
        }
        const paths = [...roads, ...lanes.slice(4)];
        // Compare asphalt on either side of one another, including folds of the
        // same curve. Shared nodes intersect at an angle. Parallel runs must not.
        const samples = [];
        for (const [id, d] of roads.entries()) {
          for (const segment of d.split('M').filter(Boolean)) {
            const edge = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            edge.setAttribute('d', 'M' + segment);
            const length = edge.getTotalLength();
            for (let u = 0; u < length - 1; u += 2) {
              const { x, y } = edge.getPointAtLength(u);
              const b = edge.getPointAtLength(u + 1);
              for (const p of samples) {
                if (p.edge === edge && u - p.u < 32) continue;
                if (Math.abs(x - p.x) > 22 || Math.abs(y - p.y) > 22) continue;
                const dx = b.x - x,
                  dy = b.y - y,
                  rx = p.x - x,
                  ry = p.y - y;
                if (Math.abs(dx * p.dx + dy * p.dy) < 0.94) continue;
                if (Math.abs(rx * dx + ry * dy) > 1.1) continue;
                if (
                  Math.hypot(rx, ry) < 22 &&
                  !(p.edge !== edge && Math.hypot(rx, ry) < 1.2 && (u === 0 || p.u === 0))
                )
                  issue('parallel asphalt ' + p.id + ' / ' + id, x, y);
              }
              samples.push({ x, y, id, edge, u, dx: b.x - x, dy: b.y - y });
            }
          }
        }
        const surface = new Path2D(roads.join(' '));
        c.lineWidth = 22;
        for (const [x, y] of crossings)
          for (let j = -10; j <= 10; j++)
            if (!c.isPointInStroke(surface, x, y + j)) issue('crossing outside asphalt', x, y);
        for (const [route, d] of lanes.slice(0, 4).entries()) {
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          line.setAttribute('d', d);
          for (let i = 0; i < line.getTotalLength(); i++) {
            const { x, y } = line.getPointAtLength(i);
            const next = line.getPointAtLength(i + 1);
            const theta = Math.atan2(next.y - y, next.x - x);
            for (const sign of route === 3 ? [1, -1] : [1]) {
              const u = x - sign * 5.6 * Math.sin(theta),
                v = y + sign * 5.6 * Math.cos(theta);
              if (!c.isPointInStroke(surface, u, v)) issue('traffic off road ' + route, u, v);
            }
          }
        }
        for (const [i, d] of paths.entries()) {
          const path = new Path2D(d);
          c.lineWidth = i >= roads.length ? 12 : 30;
          for (const [id, [x, y, w, h]] of Object.entries(lots)) {
            for (let a = (x - w / 2) / 2; a <= (x + w / 2) / 2; a += 2)
              for (let v = (y - h) / 2; v < y / 2; v += 2)
                if (c.isPointInStroke(path, a, v)) issue(i + ' hits ' + id, a, v);
          }
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          line.setAttribute('d', d);
          c.lineWidth = 24;
          for (let k = 0; k < line.getTotalLength(); k += 2) {
            const { x, y } = line.getPointAtLength(k);
            if (x < 0 || x >= 1200) continue;
            if (!c.isPointInPath(coast, x, y)) issue(i + ' sea', x, y);
            if (
              c.isPointInStroke(stream, x, y) &&
              !(i === 4 && y === riverBridge[1] && x >= riverBridge[0] && x <= riverBridge[2])
            )
              issue(i + ' river', x, y);
          }
        }
        c.lineWidth = 24;
        for (const [x, y] of routes) {
          const deck = boardwalks.some(
            ([a, b, u, v]) =>
              x >= Math.min(a, u) - 5 &&
              x <= Math.max(a, u) + 5 &&
              y >= Math.min(b, v) - 5 &&
              y <= Math.max(b, v) + 5,
          );
          if (!deck && !c.isPointInPath(coast, x, y)) issue('walk over sea', x, y);
          if (!deck && c.isPointInStroke(stream, x, y)) issue('walk over river', x, y);
        }
        return Object.fromEntries(issues);
      },
      { lanes, lots, routes, ...JSON.parse(JSON.stringify(load('geography'))) },
    );
    console.log(
      lanes.length - 4 + load('geography').roads.length,
      'paths,',
      routes.length,
      'walking cells,',
      Object.keys(lots).length,
      'sites',
      errors,
    );
    if (Object.keys(errors).length) process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
