import { mulberry32 } from '../../../../shared/hash';

// Deterministic low-frequency height field for exterior sorting and future
// collision-aware terrain. Values are in authored height units.
export function elevationAt(x: number, y: number) {
  const ridge = Math.max(0, 1 - Math.hypot((x - 1124) / 1080, (y + 1680) / 720));
  const foothill = Math.max(0, 1 - Math.hypot((x - 1280) / 1160, (y + 512) / 1160));
  const coast = Math.max(0, (y - 640) / 520);
  const variation = (mulberry32((Math.round(x) * 73856093 ^ Math.round(y) * 19349663) >>> 0)() - .5) * .8;
  return Math.max(0, ridge * 24 + foothill * 8 - coast * 3 + variation);
}

export function elevationBand(x: number, y: number) {
  const height = elevationAt(x, y);
  return height > 18 ? 'alpine' : height > 8 ? 'foothill' : height > 2 ? 'upland' : 'coastal';
}

export function elevationSortKey(x: number, y: number, base = y) {
  return base + elevationAt(x, y) * .35;
}

export function elevationCollision(x: number, y: number, threshold = 1) {
  return elevationAt(x, y) >= threshold;
}
