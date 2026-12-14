import type { Dir } from '../../art';

// Local coordinates match the 384 × 224 garden, farm and park canvases.
// Stay on the central path until the fork, then walk to separate fixtures.
export function gardenPath(site: string, elapsed: number, companion = false, joined = 0) {
  const start = companion ? 199 : 185;
  const target = companion ? (site === 'farm' ? 257 : 288) : site === 'park' ? 95 : 105;
  const endY = site === 'park' ? (companion ? 120 : 95) : companion && site === 'garden' ? 129 : 149;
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
export function parkBenchPath(dest: number, elapsed: number) {
  const phase = Math.max(0, Math.min(1, elapsed / 1.6, (6 - elapsed) / 1.6));
  const across = Math.abs(dest - 192);
  const distance = phase * (12 + across + 10);
  const x = 192 + Math.sign(dest - 192) * Math.max(0, Math.min(across, distance - 12));
  const y = 208 - Math.min(12, distance) - Math.max(0, distance - 12 - across);
  const dir: Dir = distance < 12 || distance > across + 12
    ? elapsed < 3 ? 'up' : 'down'
    : (dest < 192) === (elapsed < 3) ? 'left' : 'right';
  return { x, y, dir };
}
