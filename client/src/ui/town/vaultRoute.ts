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
export function patrol(path: Point[], time: number, after: number, win: boolean) {
  // Approach, encounter, inspect chest, backtrack to the checkpoint. A
  // retreat skips the chest entirely, even on a failed final turn.
  let progress = Math.min(4, Math.max(0, (time / approach) * 4));
  const retreat = after - (win ? 2 : 0);
  if (after >= 0)
    progress = retreat < 0 ? 4 + Math.min(1, after) : Math.max(1, (win ? 5 : 4) - retreat / 0.65);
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
    moving: time < approach || (after >= 0 && after < 1 && win) || (retreat >= 0 && progress > 1),
  } as const;
}
