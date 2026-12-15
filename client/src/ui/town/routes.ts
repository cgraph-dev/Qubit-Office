import { PathFinder } from '../../world/path/astar';
import { WalkGrid, FREE, BLOCKED } from '../../world/path/grid';
import { FURNITURE, type FurnitureKind, type Pose, type Dir } from '../../art/api';

export type Point = [number, number];
export type Fixture = [FurnitureKind, number, number, string?];
export const fixtures: Fixture[] = [
  ['fridge', 1, 3],
  ['counter_sink', 2, 3],
  ['counter', 3, 3, 'drawers'],
  ['coffee_machine', 4, 3],
  ['microwave', 5, 3],
  ['vending_machine', 6, 3],
  ['bookshelf', 1, 5],
  ['cafe_table', 3, 7],
  ['cafe_chair', 2, 7, 'right'],
  ['cafe_chair', 4, 7, 'left'],
  ['cafe_table', 6, 7],
  ['cafe_chair', 6, 8, 'up'],
  ['toilet_stall', 18, 2],
  ['toilet_stall', 20, 2],
  ['sink', 22, 3],
  ['water_cooler', 22, 8],
  ...[7, 8].flatMap((y) => [10, 11, 13, 14, 15].map((x) => ['armchair', x, y, 'up'] as Fixture)),
];
export const floor = new WalkGrid(24, 11);
floor.fill(1, 0, 22, 10, FREE);
floor.fill(1, 1, 22, 1, BLOCKED);
for (const x of [7, 12, 22]) floor.set(x, 1, FREE);
floor.fill(9, 2, 8, 3, BLOCKED);
for (const x of [8, 17]) {
  floor.fill(x, 1, 1, 9, BLOCKED);
  floor.set(x, 6, FREE);
}
for (const [kind, x, y] of fixtures) {
  const { w, h } = FURNITURE[kind].footprint;
  floor.fill(x, y, w, h, BLOCKED);
}
// The washroom entrance remains clear even when both stalls are occupied.
floor.set(22, 1, BLOCKED);
floor.set(22, 2, BLOCKED); // Sealed corner behind the sink.
floor.set(12, 1, BLOCKED);
const path = new PathFinder(floor);
type Beat = { at: Point; pose: Pose | 'private'; duration: number; dir: Dir };
export const routines = {
  read: [
    { at: [1, 6], pose: 'use', duration: 750, dir: 'up' },
    { at: [2, 6], pose: 'read', duration: 3200, dir: 'down' },
    { at: [1, 6], pose: 'use', duration: 750, dir: 'up' },
  ],
  sit: [{ at: [2, 6], pose: 'sit', duration: 4200, dir: 'right' }],
  coffee: [
    { at: [4, 4], pose: 'use', duration: 1250, dir: 'up' },
    { at: [3, 6], pose: 'drink', duration: 1900, dir: 'down' },
    { at: [2, 4], pose: 'use', duration: 950, dir: 'up' },
  ],
  wash: [
    { at: [19, 4], pose: 'private', duration: 2400, dir: 'up' },
    { at: [22, 4], pose: 'use', duration: 1600, dir: 'up' },
  ],
  service: [{ at: [12, 5], pose: 'use', duration: 4000, dir: 'up' }],
  show: [{ at: [12, 7], pose: 'stand', duration: 3200, dir: 'up' }],
  snack: [
    { at: [6, 4], pose: 'use', duration: 1000, dir: 'up' },
    { at: [5, 7], pose: 'talk', duration: 1300, dir: 'right' },
  ],
  water: [{ at: [22, 7], pose: 'drink', duration: 1600, dir: 'down' }],
} satisfies Record<string, Beat[]>;
export type Routine = keyof typeof routines;
export function route(start: Point, end: Point): Point[] {
  const pairs: number[] = [];
  if (!path.find(...start, ...end, pairs)) throw Error('Unreachable floor anchor ' + end);
  const result: Point[] = [];
  for (let i = 0; i < pairs.length; i += 2) result.push([pairs[i], pairs[i + 1]]);
  return result;
}
// The desk room sits 160 pixels above the lounge. Use tile coordinates
// through the seam, with feet anchored at (8,15) within the destination tile.
export const deskCenters = [86, 192, 298];
// All coordinates are stage pixels. Desk identity is always left to right.
export function workroom(site = '') {
  const [left, middle, right, depth] =
    ['hospital','police','station','airport','hotel','hall'].includes(site) ? [94,192,290,6] :
    ['restaurant','cafe','market','cinema','theatre','club'].includes(site) ? [86,192,298,-6] :
    ['depot','port','base','fire','garage','prison'].includes(site) ? [90,200,298,4] :
    ['tech','exchange','studio','bank','brokerage','school'].includes(site) ? [86,184,294,-4] :
    [86,192,298,0];
  return [left,middle,right].map((x,i) => ({x, y:80+(i===1 ? depth : -depth)}));
}
export type Workroom = ReturnType<typeof workroom>;
export function deskAt(row: Workroom, x: number, y: number) {
  return row.findIndex(seat => Math.abs(x-seat.x) <= 40 && y >= seat.y-38 && y < seat.y+37);
}
export function deskApproach(desk: number, home: Point, row = workroom()): Point[] {
  const {x,y} = row[desk];
  const aisle = [42, (row[0].x + row[1].x) / 2, 342][desk];
  const tile = (px: number, py: number): Point => [(px - 8) / 16, (py - 175) / 16];
  return [tile(x, y), tile(aisle, y), tile(aisle, 133), tile(home[0]*16 + 8, 133), home];
}

export function journey(home: Point, activity: Routine | Point, seated = false, desk = -1, row = workroom()) {
  const beats: Beat[] =
    typeof activity === 'string'
      ? routines[activity]
      : [{ at: activity, pose: 'stand', dir: 'down', duration: 800 }];
  const steps: Beat[] = [];
  // The chair is solid for pathfinding. Only its owner may rise into
  // the aisle and sit back down across that last tile.
  const approach = desk >= 0 ? deskApproach(desk, home, row) : undefined;
  const origin: Point = approach?.[0] ?? (seated ? [home[0], home[1] + 1] : home);
  if (seated) steps.push({ at: home, pose: 'walk', dir: 'up', duration: 200 });
  let last = approach ? origin : home;
  function advance(at: Point) {
    const dx = at[0] - last[0], dy = at[1] - last[1];
    if (!dx && !dy) return;
    steps.push({
      at,
      pose: 'walk',
      dir: dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up',
      duration: Math.hypot(dx, dy) * 170,
    });
    last = at;
  }
  if (approach) approach.slice(1).forEach(advance);
  function walk(to: Point) {
    for (const at of route(last, to)) advance(at);
  }
  for (const beat of beats) {
    walk(beat.at);
    steps.push(beat);
  }
  walk(home);
  if (approach) approach.slice(0, -1).reverse().forEach(advance);
  if (seated) steps.push({ at: origin, pose: 'walk', dir: 'down', duration: 200 });
  return (time: number) => {
    let from = origin;
    let cup = false;
    for (const beat of steps) {
      if (time < beat.duration) {
        const f = Math.max(0, time) / beat.duration;
        return {
          ...beat,
          cup: cup && !(beat.pose === 'use' && time >= 500),
          x: from[0] + (beat.at[0] - from[0]) * f,
          y: from[1] + (beat.at[1] - from[1]) * f,
          phase: time,
        };
      }
      if (activity === 'coffee' && beat.pose === 'use') cup = beat.at[0] === 4;
      time -= beat.duration;
      from = beat.at;
    }
    return null;
  };
}
