import type { Dir, Pose, HeldItem } from '../../art';

// Local waypoints in doubled map coordinates, relative to each entrance.
// Both directions use the same path so returning visitors meet the street grid.
const trails: Record<string, [number, number][]> = {
  square: [
    [0, 0],
    [0, -25],
    [0, -52],
  ],
  zoo: [
    [0, 0],
    [0, -55],
    [38, -55],
  ],
  forest: [
    [0, 0],
    [29, -12],
    [42, -43],
    [43, -73],
    [65, -89],
  ],
  airport: [
    [0, 0],
    [0, -12],
    [24, -12],
  ],
};
export function excursion(site: string, elapsed: number, remaining: number) {
  const path = trails[site];
  if (!path) return;
  const progress = Math.min(1, Math.min(elapsed, remaining) / 2.8) * (path.length - 1);
  const index = Math.min(path.length - 2, Math.floor(progress));
  const [x, y] = path[index],
    [tx, ty] = path[index + 1];
  const dx = tx - x,
    dy = ty - y;
  const back = remaining < elapsed;
  const moving = progress < path.length - 1;
  let dir: Dir =
    Math.abs(dx) > Math.abs(dy) ? (dx > 0 !== back ? 'right' : 'left') : dy > 0 !== back ? 'down' : 'up';
  let pose: Pose = 'walk',
    held: HeldItem = 'none';
  if (!moving) {
    dir = site === 'forest' ? 'right' : 'up';
    const beat = Math.floor(elapsed * 1.25) % 4;
    if (site === 'square') {
      pose = beat < 2 ? 'raise_hand' : 'stand';
    } else if (site === 'forest') {
      pose = beat < 2 ? 'drink' : 'stand';
      held = 'coffee';
    } else if (site === 'airport') {
      pose = beat < 3 ? 'read' : 'raise_hand';
      held = 'papers';
    } else pose = beat < 2 ? 'raise_hand' : 'cheer';
  }
  return { x: x + dx * (progress - index), y: y + dy * (progress - index), pose, held, dir };
}
