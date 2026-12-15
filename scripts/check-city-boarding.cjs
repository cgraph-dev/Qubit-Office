// Exercise the real fleet manifest, including two groups sharing one stop.
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const assert = require('node:assert/strict');
const path = require('node:path');

(async () => {
  const bundle = buildSync({
    stdin: {
      resolveDir: path.resolve(__dirname, '../client/src/ui/town'),
      contents: `
        import { roadTransit } from './transit';
        import { lines, reserveDeparture, timetable } from './journeys';
        window.exchange = (line) => {
          const transit = roadTransit(document.createElement('dialog'), document.createElement('select'),
            [], document.createElement('input'), () => {});
          const { calls } = timetable(line);
          const group = (start, now) => Array.from({ length: 4 }, (_, i) => {
            const from = calls[start].stop, to = calls[start + 1].stop;
            const ride = { service: 'bus', line, from, to, destination: lines[line].stops[to][2] };
            reserveDeparture(ride, now, transit.passengers.values());
            transit.passengers.set(start + '-' + i, ride);
            return ride;
          });
          const incoming = group(0, 0);
          const arrival = incoming[0].arrival;
          const outgoing = group(1, arrival);
          const index = lines.slice(0, line).reduce((n, _, i) => n + timetable(i).count, 0) + incoming[0].vehicle;
          const counts = [-.1, .05, .2, .35, .5, 1, 1.6, 1.75, 1.9, 2.05].map(dt =>
            transit.fleet(arrival + dt)[index].bus.countOnboard);
          transit.passengers.delete('1-2');
          return { counts, seats: transit.fleet(arrival + 2.1)[index].bus.seats,
            same: outgoing.every(r => r.vehicle === incoming[0].vehicle) };
        };
        window.lines = lines.length;
      `,
    },
    bundle: true, write: false, platform: 'browser',
  });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const results = await page.evaluate(() => Array.from({ length: window.lines }, (_, i) => window.exchange(i)));
    assert.ok(results.length > 0);
    for (const result of results) {
      assert.deepEqual(result, { counts: [4,3,2,1,0,0,1,2,3,4], seats: 11, same: true });
    }
    console.log(results.length, 'bus lines exchanged four riders each and cleared the recalled seat.');
  } finally {
    await browser.close();
  }
})();
