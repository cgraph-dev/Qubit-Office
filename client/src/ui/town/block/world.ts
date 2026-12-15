import { WalkGrid, FREE } from '../../../world/path/grid';
import { PathFinder } from '../../../world/path/astar';
export const T = 16;
export type Scene = 'street' | 'office';
export type Tile =
  | 'grass'
  | 'walk'
  | 'crossing'
  | 'road'
  | 'entrance'
  | 'floor'
  | 'stairs'
  | 'solid'
  | 'water'
  | 'wall'
  | 'furniture'
  | 'restricted';
export type Item =
  | 'hq'
  | 'tree'
  | 'lamp'
  | 'bench'
  | 'flowers'
  | 'bookshelf'
  | 'plant_tall'
  | 'desk'
  | 'seat'
  | 'table'
  | 'wall'
  | 'board'
  | 'coffee'
  | 'filing_cabinet'
  | 'printer'
  | 'hedge'
  | 'sign';
export type ObjectAt = { kind: Item; x: number; y: number; w: number; h: number };
export type Point = { x: number; y: number };
export const door = { street: { x: 22, y: 15 }, office: { x: 15, y: 18 } };
const passable = new Set<Tile>(['grass', 'walk', 'crossing', 'entrance', 'floor', 'stairs']);
export function layout(scene: Scene) {
  const city = scene === 'street',
    w = city ? 45 : 31,
    h = city ? 30 : 20;
  const cells = Array<Tile>(w * h).fill(city ? 'grass' : 'floor');
  const objects: ObjectAt[] = [];
  function rect(x: number, y: number, width: number, height: number, tile: Tile) {
    for (let j = y; j < y + height; j++) cells.fill(tile, j * w + x, j * w + x + width);
  }
  function item(kind: Item, x: number, y: number, width = 1, height = 1) {
    objects.push({ kind, x, y, w: width, h: height });
    rect(x, y, width, height, kind === 'wall' ? 'wall' : city ? 'solid' : 'furniture');
  }
  if (city) {
    rect(0, 0, w, 2, 'restricted');
    rect(0, 3, w, 2, 'walk');
    for (const x of [10, 33]) rect(x, 5, 2, 14, 'walk');
    rect(0, 17, w, 3, 'walk');
    rect(0, 20, w, 4, 'road');
    rect(0, 24, w, 3, 'walk');
    for (const x of [10, 21, 33]) rect(x, 20, 3, 4, 'crossing');
    rect(19, 15, 7, 2, 'walk');
    rect(20, 15, 5, 2, 'stairs');
    rect(1, 7, 7, 7, 'water');
    rect(2, 6, 5, 9, 'water');
    rect(0, 8, 2, 5, 'water');
    item('hq', 14, 9, 17, 6);
    for (const x of [13, 31]) {
      item('tree', x, 15);
      item('lamp', x, 19);
      item('tree', x, 27);
    }
    for (const x of [15, 26]) {
      item('flowers', x, 15, 4);
      item('hedge', x, 16, 4);
    }
    for (const x of [2, 6, 16, 27, 36, 41]) item('tree', x, 1);
    for (const [x, y] of [
      [3, 16],
      [8, 14],
      [8, 6],
      [36, 7],
      [42, 8],
      [40, 14],
      [37, 16],
      [5, 27],
      [39, 27],
    ])
      item('tree', x, y);
    for (const x of [6, 29, 37]) item('bench', x, 19, 2);
    for (const x of [8, 25, 36]) item('lamp', x, 24);
    item('sign', 19, 16);
    rect(36, 10, 7, 2, 'walk');
    rect(35, 11, 2, 2, 'walk');
    item('bench', 38, 12, 2);
    item('flowers', 38, 9, 4);
  } else {
    item('wall', 0, 0, w, 3);
    item('wall', 0, 3, 1, 17);
    item('wall', 30, 3, 1, 17);
    item('wall', 1, 19, 13);
    item('wall', 17, 19, 13);
    item('wall', 19, 3, 1, 6);
    item('wall', 19, 12, 1, 7);
    for (const x of [3, 9, 15])
      for (const y of [6, 12]) {
        item('seat', x, y - 1);
        item('desk', x - 1, y, 3);
      }
    item('table', 22, 7, 6, 3);
    for (const x of [23, 26]) {
      item('seat', x, 6);
      item('seat', x, 10);
    }
    item('board', 23, 3, 4);
    item('filing_cabinet', 10, 3);
    item('printer', 11, 3);
    item('bookshelf', 2, 3, 2);
    item('bookshelf', 5, 3, 2);
    item('coffee', 21, 15, 3);
    for (const [x, y] of [
      [1, 3],
      [17, 3],
      [28, 4],
      [28, 16],
      [12, 17],
      [18, 17],
    ])
      item('plant_tall', x, y);
    item('bookshelf', 2, 16, 2);
    item('bench', 5, 16, 2);
    item('bench', 25, 16, 2);
  }
  const entrance = door[scene];
  rect(entrance.x, entrance.y, 1, 1, 'entrance');
  const grid = new WalkGrid(w, h);
  cells.forEach((v, i) => {
    if (passable.has(v)) grid.cells[i] = FREE;
  });
  const finder = new PathFinder(grid);
  function route(a: Point, b: Point) {
    const path: number[] = [];
    if (!grid.walkable(a.x, a.y) || !grid.walkable(b.x, b.y)) return [];
    finder.find(a.x, a.y, b.x, b.y, path);
    const result: Point[] = [];
    for (let i = 0; i < path.length; i += 2) result.push({ x: path[i], y: path[i + 1] });
    return result;
  }
  return { w, h, grid, objects, cells, scene, route, entrance };
}
export const maps = { street: layout('street'), office: layout('office') };
export type Actor = {
  scene: Scene;
  at: Point;
  path: Point[];
  progress: number;
  dir: 'up' | 'down' | 'left' | 'right';
  goal?: { scene: Scene; at: Point };
};
export function actor(scene: Scene, x: number, y: number): Actor {
  return { scene, at: { x, y }, path: [], progress: 0, dir: 'down' };
}
export function walk(a: Actor, scene: Scene, at: Point) {
  if (!maps[scene].grid.walkable(at.x, at.y)) return false;
  const dest = a.scene === scene ? at : door[a.scene];
  const next = a.progress ? a.path[0] : undefined;
  const from = next ?? a.at;
  const route = maps[a.scene].route(from, dest);
  if (!route.length && (from.x !== dest.x || from.y !== dest.y)) return false;
  if (!a.path.length) a.progress = 0;
  a.goal = { scene, at };
  a.path = next ? [next, ...route] : route;
  return true;
}
export function step(a: Actor, dt: number, blocked?: (next: Point) => boolean) {
  if (!a.goal) return;
  a.progress += dt * 4;
  while (a.path.length) {
    const p = a.path[0];
    if (blocked && a.scene === 'street' && (a.at.y < 20 || a.at.y >= 24) && blocked(p)) {
      a.progress = 0;
      return;
    }
    a.dir = p.x > a.at.x ? 'right' : p.x < a.at.x ? 'left' : p.y > a.at.y ? 'down' : 'up';
    if (a.progress < 1) return;
    a.at = a.path.shift()!;
    a.progress--;
  }
  // Hold on the threshold while the door opens. No jump from pavement to an indoor desk.
  if (a.goal.scene !== a.scene && a.progress < 1.6) return;
  a.progress = 0;
  if (a.goal.scene !== a.scene) {
    a.scene = a.goal.scene;
    a.at = door[a.scene];
    a.path = maps[a.scene].route(a.at, a.goal.at);
    a.dir = a.scene === 'office' ? 'up' : 'down';
  }
  if (!a.path.length) a.goal = undefined;
}
export function feet(a: Actor) {
  const b = a.path[0] ?? a.at;
  return {
    x: Math.round((a.at.x + (b.x - a.at.x) * a.progress) * T) + 8,
    y: Math.round((a.at.y + (b.y - a.at.y) * a.progress) * T) + 14,
  };
}

// Use the same approach tile for pointer hit tests, keyboard cues and walks.
// Sit on the near side of a chair, never across the boardroom table.
export function usePoint(scene: Scene, o: ObjectAt, x: number): Point | undefined {
  if (o.kind === 'seat' && o.x >= 19) return { x: o.x, y: o.y === 6 ? 5 : 11 };
  if (o.kind === 'bench' || o.kind === 'bookshelf' || o.kind === 'coffee')
    return { x: o.kind === 'coffee' ? o.x : Math.max(o.x, Math.min(x, o.x + o.w - 1)), y: scene === 'street' ? o.y - 1 : o.y + o.h };
}

export function nearbyUse(a: Actor) {
  if (a.goal) return;
  const map = maps[a.scene];
  let nearest: ObjectAt | undefined, distance = 3;
  for (const o of map.objects) {
    const p = usePoint(a.scene, o, a.at.x);
    if (!p) continue;
    const d = Math.abs(p.x - a.at.x) + Math.abs(p.y - a.at.y);
    if (d >= distance || !map.grid.walkable(p.x, p.y)) continue;
    // At most two steps away. Avoid pathfinding on every animation frame.
    if (d === 2) {
      const dx = Math.sign(p.x - a.at.x), dy = Math.sign(p.y - a.at.y);
      if (!(dx && map.grid.walkable(a.at.x + dx, a.at.y)) &&
          !(dy && map.grid.walkable(a.at.x, a.at.y + dy))) continue;
    }
    nearest = o;
    distance = d;
  }
  return nearest;
}

export function coffeePhase(seconds: number) {
  if (seconds < 1.2) return 'pour';
  if (seconds < 3.8) return 'sip';
  if (seconds < 4.7) return 'return';
}
