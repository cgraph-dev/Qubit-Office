import type { Dir } from '../../art';

// Local coordinates match the 384 × 224 garden, farm and park canvases.
// Stay on the central path until the fork, then walk to separate fixtures.
export function gardenPath(site: string, elapsed: number, companion = false, joined = 0) {
  const start = companion ? 199 : 185;
  const target = companion ? (site === 'farm' ? 257 : 288) : site === 'park' ? 95 : 105;
  const endY = site === 'park' ? (companion ? 110 : 95) : companion && site === 'garden' ? 129 : 149;
  // A colleague who arrives later starts at the gate and rejoins the group
  // for the bench walk, without skipping the first part of the path.
  const age = 6 * Math.max(0, Math.min(1, (elapsed - joined) / (6 - joined)));
  const progress = Math.min(1, age / 2.2, (6 - age) / 2.2);
  const across = Math.abs(target - start);
  const distance = progress * (59 + across + 149 - endY);
  const x = start + Math.sign(target - start) * Math.max(0, Math.min(across, distance - 59));
  const y = 208 - Math.min(59, distance) - Math.max(0, distance - 59 - across);
  const stopped = progress >= 1;
  const horizontal = distance > 59 && distance < 59 + across;
  const returning = age >= 3;
  let dir: Dir = returning ? 'down' : 'up';
  if (horizontal) dir = companion !== returning ? 'right' : 'left';
  if (stopped) dir = site === 'park' && !companion ? 'right' : 'up';
  return { x, y, dir, stopped, progress, age };
}

// The music garden's seats face a second walk below the flower beds.
// Approach from the gate along the path and turn back up at the bench.
export const gardenSeats = [26, 76, 293, 352] as const;
// The two three-unit shoulders belong to the same floor as the aisle.
export const gardenGateWidth = 48;
export const benchRow = 186;
// Half the seat (15), half the lantern (5) and a two-unit reveal.
// Seed the existing glass variants independently of the new pole position.
export const benchLamps = gardenSeats.map((seat,index)=>({
  x:seat+22, y:benchRow, seed:index%2===0?0:2, head:benchRow-25,
}));
export const benchAisle = 196;
export const benchWalks = [
  [192, 224, 192, 149, 24],
  [14, benchAisle, 364, benchAisle, 12],
  ...gardenSeats.map(x => [x, benchAisle, x, benchRow, 22]),
] as const;
export function parkBenchPath(dest: number, elapsed: number, seed = 0, lane = 0) {
  // Follow the crosswalk at y=196. Nearer seats take less time and each
  // walker keeps their own pace on both legs, even in a paired outing.
  const start = 192 + lane;
  const across = Math.abs(dest - 192);
  const speed = 96 + (Math.imul(seed, 0x9e3779b1) >>> 28);
  const approach = 208 - benchAisle;
  const length = approach + across + benchAisle - benchRow;
  const seconds = length / speed;
  const phase = Math.max(0, Math.min(1, elapsed / seconds, (6 - elapsed) / seconds));
  const distance = phase * length;
  const x = start + Math.sign(dest - 192) * Math.max(0, Math.min(across, distance - approach));
  const y = 208 - Math.min(approach, distance) - Math.max(0, distance - approach - across);
  const dir: Dir = distance < approach || distance > across + approach
    ? elapsed < 3 ? 'up' : 'down'
    : (dest < 192) === (elapsed < 3) ? 'left' : 'right';
  return { x, y, dir, seated: phase === 1 };
}

// Use the same centreline for the gravel trail and the runners. The short
// segments approximate the bends, with distance measured along each segment.
const circuit = [
  [80, 50], [268, 50], [312, 53], [351, 60], [365, 78], [368, 99],
  [365, 121], [357, 137], [342, 146], [322, 149], [45, 149],
  [31, 147], [22, 140], [16, 128], [14, 112], [18, 85], [31, 66], [51, 54],
];
export const runningTrail = 'M' + circuit.map(([x, y]) => x + ' ' + y).join('L') + 'Z';
let lap = 0;
const legs = circuit.map(([x, y], i) => {
  const [u, v] = circuit[(i + 1) % circuit.length];
  const length = Math.hypot(u - x, v - y);
  const start = lap;
  lap += length;
  const dir: Dir = Math.abs(u - x) > Math.abs(v - y)
    ? u > x ? 'right' : 'left'
    : v > y ? 'down' : 'up';
  return { x, y, dx: (u - x) / length, dy: (v - y) / length, start, end: lap, dir };
});

export function joggerAt(seconds: number, phase: number) {
  const d = ((seconds / 15 + phase) % 1) * lap;
  const leg = legs.find(segment => d < segment.end)!;
  return { x: leg.x + leg.dx * (d - leg.start), y: leg.y + leg.dy * (d - leg.start), dir: leg.dir };
}
