const assert = require('node:assert/strict');
const load = name => require('tsx/cjs/api').require('../client/src/ui/town/' + name + '.ts', __filename);
const { roads, roadHierarchy, junctions } = load('geography');
const { traceStreet } = load('pavement');
assert.deepEqual(Object.values(roadHierarchy).flat().sort(), [...roads].sort());

// Flood fill actual centerlines, including separate M subpaths. Do not infer
// connectivity from street names, shared SVG paths or pedestrian shortcuts.
const stride = 4096;
const key = (x, y) => Math.round(y) * stride + Math.round(x);
const network = new Set();
for (const path of roads) traceStreet(path, (x, y) => network.add(key(x, y)));
for (const [x, y] of junctions) assert(network.has(key(x, y)), 'off center: ' + [x, y]);
for (const closure of [null, [496, 80], [1064, 163], [962, 360], [1324, 216], [1136, 565], [534, 576]]) {
  const remaining = new Set(network);
  if (closure) {
    for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++)
      remaining.delete(key(closure[0] + x, closure[1] + y));
  }
  const queue = [key(0, 16)];
  assert(remaining.delete(queue[0]));
  for (const point of queue) {
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
      const next = point + y * stride + x;
      if (remaining.delete(next)) queue.push(next);
    }
  }
  const first = remaining.values().next().value;
  assert.equal(remaining.size, 0, 'Disconnected after ' + closure + ' at ' + [first % stride, Math.floor(first / stride)]);
}
console.log(network.size, 'centerline cells connected under normal conditions and six single closures');
