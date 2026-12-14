import { encounterAt } from './guardianTurns';

// Room sockets are on the centre of each seam. All templates stay in the
// stone corridor between the pools (x 112–272), clear of the checkpoint posts.
type Point = readonly [number, number];
const door: Point = [192, 213],
  checkpoint: Point = [192, 194],
  arena: Point = [192, 142],
  chest: Point = [192, 100];
const galleries: Point[][] = [
  [
    [192, 173],
    [192, 158],
  ],
  [
    [168, 180],
    [168, 156],
  ],
  [
    [216, 180],
    [216, 156],
  ],
];
export function vaultPath(seed: number) {
  return [door, checkpoint, ...galleries[(seed >>> 0) % galleries.length], arena, chest];
}
const approach = 2.4;
export function expedition(dragon: boolean, elapsed: number) {
  const age = Math.max(0, elapsed - approach);
  const { state, lastMove } = encounterAt(dragon, age);
  const after = state.boss && state.hp ? -Infinity : age - state.turn * 1.15;
  return { state, lastMove, age, after, collected: state.boss === 0 && after >= 1.5 };
}
export function patrol(path: Point[], time: number, after: number, win: boolean, secondsToExit = Infinity) {
  // Approach, encounter, inspect chest, backtrack to the checkpoint. A
  // retreat skips the chest entirely, even on a failed final turn.
  let progress = Math.min(4, Math.max(0, (time / approach) * 4));
  const retreat = after - (win ? 2 : 0);
  if (after >= 0)
    progress = retreat < 0 ? 4 + Math.min(1, after) : Math.max(1, (win ? 5 : 4) - retreat / 0.65);
  if (progress === 1 && secondsToExit < 0.65) progress = Math.max(0, secondsToExit / 0.65);
  const i = Math.min(4, Math.floor(progress));
  const [x, y] = path[i],
    [u, v] = path[i + 1];
  const sign = retreat >= 0 ? -1 : 1;
  const dx = (u - x) * sign,
    dy = (v - y) * sign;
  const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  return {
    x: Math.round(x + (u - x) * (progress - i)),
    y: Math.round(y + (v - y) * (progress - i)),
    dir,
    moving: time < approach || (after >= 0 && after < 1 && win) || (retreat >= 0 && progress !== 1),
  } as const;
}

// Two linked galleries precede the arena. Use the same visit clock for
// map rewards and room rendering, even while the viewer is elsewhere.
const crossing = 3.4;
const galleriesTime = 2 * crossing;
export const arenaTime = (elapsed: number) => Math.max(0, elapsed - galleriesTime);
export const vaultDuration = 32;
export function galleryPlan(seed: number, dragon: boolean) {
  const pattern = (seed >>> 0) % 4;
  const seam = pattern % 2 ? 264 : 120;
  const first = dragon ? 'spring' : 'crypt';
  const second = pattern < 2 ? 'bridge' : 'geodes';
  function room(theme: 'spring' | 'crypt' | 'bridge' | 'geodes', entrance: number, exit: number) {
    const path: Point[] = [
      [entrance, 213],
      [entrance, 135],
      [exit, 135],
      [exit, 48],
    ];
    return { theme, entrance, exit, path };
  }
  return [room(first, 192, seam), room(second, seam, 192)];
}

export function galleryAt(seed: number, dragon: boolean, elapsed: number, duration: number) {
  const back = elapsed >= duration - galleriesTime;
  const travel = Math.max(0, back ? duration - elapsed : elapsed);
  if (travel >= galleriesTime) return;
  const index = Math.floor(travel / crossing);
  const room = galleryPlan(seed, dragon)[index];
  const lengths = room.path.slice(1).map(([x, y], i) => Math.hypot(x - room.path[i][0], y - room.path[i][1]));
  const fraction = travel / crossing - index;
  let distance = fraction * lengths.reduce((sum, n) => sum + n, 0);
  let segment = 0;
  while (segment < lengths.length - 1 && distance >= lengths[segment]) distance -= lengths[segment++];

  const [x, y] = room.path[segment],
    [u, v] = room.path[segment + 1];
  const f = distance / lengths[segment];
  const dir = x === u ? (back ? 'down' : 'up') : u > x !== back ? 'right' : 'left';
  return {
    ...room,
    fraction,
    index,
    back,
    x: Math.round(x + (u - x) * f),
    y: Math.round(y + (v - y) * f),
    dir,
  } as const;
}

// A brief doorway fade hides the camera cut at each gallery seam.
export function doorwayShade(elapsed: number, duration: number) {
  const edge = Math.min(elapsed, duration - elapsed);
  const gap = Math.min(Math.abs(edge - crossing), Math.abs(edge - galleriesTime));
  return Math.max(0, 1 - gap / 0.18);
}
