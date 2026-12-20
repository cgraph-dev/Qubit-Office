require('tsx/cjs');
const assert = require('node:assert/strict');
const { network, lots, directions } = require('../client/src/ui/town/harbor.ts');
const { excludeTraffic } = require('../client/src/ui/town/pavement.ts');
const { WalkGrid, FREE } = require('../client/src/world/path/grid.ts');

const mask = new WalkGrid(network.w, network.h);
mask.cells.fill(FREE);
excludeTraffic(mask);
let wide = 0;
for (let y = 6; y <= 147; y++) {
  for (let x = 39; x <= 565; x++) {
    if (!network.walkable(x, y) || !mask.walkable(x, y)) continue;
    if ([1, network.w].some(step => {
      const i = y * network.w + x;
      const along = step === 1 ? network.w : 1;
      return network.cells[i - along] && network.cells[i + along] && network.cells[i - step] && network.cells[i + step] &&
        mask.cells[i - step] && mask.cells[i + step];
    })) wide++;
  }
}
// Guard against reverting the wider promenades to single-file routes.
assert(wide > 2000, String(wide));
let pairs = 0;
for (const [from, [x, y]] of Object.entries(lots)) {
  for (const [to, [u, v]] of Object.entries(lots)) {
    if (from === to) continue;
    const path = directions(x, y, u, v);
    assert.deepEqual(path.slice(-2), [u, v], from + ' -> ' + to);
    pairs++;
  }
}
console.log({ wide, pairs });
