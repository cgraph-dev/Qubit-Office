const assert = require('node:assert/strict');
const load = name => require('tsx/cjs/api').require('../client/src/ui/town/' + name + '.ts', __filename);
const { roads, roadHierarchy, junctions } = load('geography');
const { traceStreet } = load('pavement');
assert.deepEqual(Object.values(roadHierarchy).flat().sort(), [...roads].sort());

// Flood fill actual centerlines, including separate M subpaths. Do not infer
// connectivity from street names, shared SVG paths or pedestrian shortcuts.
const { beachRescue, farmRoad, terminalAccess, shuttleRoad, airportLink, terminalParking, footbridges } = load('expansion');
const stride = 8192;
const key = (x, y) => Math.round(y) * stride + Math.round(x);
const network = new Set();
for (const path of [...roads,...terminalAccess,shuttleRoad,airportLink, terminalParking,beachRescue,farmRoad]) traceStreet(path, (x, y) => network.add(key(x, y)));
traceStreet(beachRescue,(x,y)=>{
  // Both rescue lanes join the park turnaround at 616. The west lane
  // curves into the airport road north of 390.
  if (y>380) assert(x>=4104 && x<=4128 && y<=616, 'rescue lane outside shore corridor');
  if (y>=394) assert(x===4108 || x===4128, 'off rescue lane centerline');
});
for (const [x, y] of junctions) assert(network.has(key(x, y)), 'off center: ' + [x, y]);
for (const path of terminalAccess) traceStreet(path,(x,y)=>{
  for (const [left,right,level] of footbridges)
    assert(Math.hypot(Math.max(0,left-x,x-right),Math.max(0,Math.abs(y-level)-9))>9);
  assert(x<=2324 && y>=0, 'mainland access outside land');
});
const scenarios = [null, [4108,500], [4128,500], [4280,660], [4280,680], [2800,240], [3712,240], [3100,144], [385,319], [798,366], [1192,535], [2158,123], [2219,123], [496, 80], [1064, 163], [962, 360], [1324, 216], [1136, 565], [534, 576]];
for (const closure of scenarios) {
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
console.log(network.size, 'centerline cells connected under normal conditions and', scenarios.length-1, 'single closures');
