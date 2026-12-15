import { floor, workroom } from './routes';

// Foot positions on the half-size scene plan. First strip contains the entrance.
// Adjacent strips share a threshold so a path cannot cut diagonally over props.
type Strip = [number, number, number, number];
function aisle(left: number, right: number, cross: number, top: number): Strip[] {
  return [
    [left, top, right, 106],
    [12, cross, 180, cross + 6],
  ];
}
export const plans: Record<string, Strip[]> = {
  airport: [
    [53, 55, 132, 105],
    [10, 56, 180, 61],
    [62, 43, 114, 57],
  ],
  alley: aisle(55, 134, 54, 49),
  arcade: aisle(54, 132, 54, 48),
  bank: [
    [56, 54, 136, 106],
    [16, 52, 174, 59],
    [70, 48, 120, 56],
  ],
  base: aisle(54, 134, 72, 54),
  beach: [
    [96, 26, 103, 84],
    [18, 75, 102, 83],
    [98, 52, 174, 57],
  ],
  borough: aisle(58, 132, 86, 54),
  brokerage: aisle(56, 131, 74, 52),
  cabaret: [
    [77, 61, 112, 106],
    [14, 57, 177, 62],
    [55, 60, 64, 100],
    [127, 60, 136, 100],
  ],
  cafe: [
    [80, 88, 111, 106],
    [36, 82, 153, 88],
    [40, 39, 58, 85],
    [136, 39, 149, 84],
    [38, 39, 150, 46],
  ],
  castle: [
    [58, 56, 125, 106],
    [12, 57, 180, 69],
    [46, 26, 49, 60],
    [140, 28, 144, 61],
  ],
  cave: [
    [88, 56, 101, 106],
    [74, 39, 116, 76],
  ],
  cemetery: [
    [82, 22, 106, 106],
    [8, 67, 182, 80],
  ],
  cinema: [
    [79, 60, 112, 107],
    [16, 56, 172, 60],
    [66, 60, 70, 100],
    [122, 60, 126, 100],
  ],
  court: [
    [56, 94, 83, 106],
    [54, 29, 60, 96],
    [58, 52, 134, 61],
    [128, 23, 134, 97],
  ],
  depot: [
    [10, 68, 181, 106],
    [10, 60, 89, 70],
  ],
  dungeon: [
    [85, 51, 106, 107],
    [12, 50, 180, 56],
  ],
  exchange: aisle(58, 130, 72, 54),
  farm: [
    [86, 22, 104, 108],
    [12, 70, 182, 78],
    [112, 66, 156, 72],
  ],
  fire: aisle(59, 130, 76, 51),
  football: [
    [48, 20, 56, 106],
    [52, 94, 136, 102],
    [134, 22, 142, 101],
  ],
  forest: [
    [81, 19, 108, 105],
    [9, 65, 182, 79],
    [86, 21, 145, 26],
  ],
  garden: [
    [89, 22, 102, 107],
    [10, 70, 181, 78],
    [40, 32, 44, 74],
    [157, 29, 161, 75],
  ],
  hall: [
    [77, 56, 115, 106],
    [42, 50, 148, 55],
    [47, 51, 53, 97],
  ],
  homes: [
    [80, 62, 111, 107],
    [14, 58, 175, 63],
  ],
  hospital: [
    [62, 56, 128, 105],
    [12, 52, 136, 59],
    [54, 31, 57, 60],
  ],
  hotel: [
    [76, 58, 114, 107],
    [44, 51, 148, 56],
    [139, 50, 143, 97],
    [51, 51, 54, 97],
  ],
  island: [
    [86, 62, 106, 107],
    [49, 59, 142, 63],
  ],
  pier: [[66,68,124,104],[10,70,181,77],[69,50,120,72]],
  relay: [[62,69,126,104],[19,70,172,78]],
  locker: aisle(55,131,75,56),
  marina: [[16, 20, 20, 36]],
  market: [
    [65, 48, 124, 106],
    [14, 48, 132, 53],
    [88, 37, 96, 49],
  ],
  park: [
    [86, 27, 98, 107],
    [9, 76, 179, 81],
    [8, 24, 12, 78],
    [92, 22, 121, 29],
  ],
  pingpong: [
    [70, 92, 119, 106],
    [30, 88, 160, 93],
    [51, 36, 55, 90],
    [131, 36, 135, 90],
    [53, 44, 134, 48],
  ],
  police: aisle(55, 132, 74, 52),
  pool: [
    [81, 104, 111, 108],
    [8, 104, 118, 108],
    [6, 26, 9, 106],
    [8, 26, 12, 28],
  ],
  port: [
    [61, 64, 131, 106],
    [15, 64, 177, 68],
  ],
  prison: [
    [69, 56, 122, 105],
    [19, 58, 172, 61],
    [72, 48, 117, 60],
  ],
  redstreet: aisle(55, 133, 87, 56),
  restaurant: [
    [58, 54, 128, 106],
    [13, 56, 174, 61],
    [84, 42, 110, 56],
  ],
  school: aisle(56, 133, 75, 53),
  square: [
    [83, 64, 105, 107],
    [10, 66, 181, 80],
    [48, 25, 50, 68],
  ],
  station: [
    [56, 56, 133, 106],
    [11, 55, 173, 60],
  ],
  studio: [
    [80, 64, 111, 106],
    [16, 59, 177, 64],
    [56, 60, 59, 102],
  ],
  suburb: [
    [58, 58, 129, 106],
    [17, 59, 172, 63],
    [77, 55, 124, 59],
  ],
  tech: aisle(56, 134, 78, 56),
  theatre: [
    [84, 83, 106, 106],
    [26, 80, 164, 85],
    [95, 56, 98, 82],
  ],
  trailers: [
    [61, 57, 131, 106],
    [13, 60, 174, 64],
    [86, 51, 115, 60],
  ],
  vice: aisle(58, 131, 87, 51),
  zoo: [
    [94, 50, 99, 58],
    [8, 50, 181, 58],
  ],
  deck: [
    [67, 103, 126, 151],
    [16, 147, 178, 151],
    [64, 90, 74, 106],
    [119, 90, 129, 106],
  ],
  office: [
    [21, 63, 171, 74],
  ],
  desks: [
    [21, 63, 171, 74],
  ],
};

// Four logical pixels per step. Reuse the Office lounge collision mask below the desks.
export const stride = 96;
export function pavementFor(place: string, row = workroom()) {
  const tiles = new Set<number>();
  const strips = plans[place] ?? [];
  const office = place === 'office' || place === 'desks';
  const aisles: Strip[] = office ? row.slice(1).map((seat,i) =>
    [(row[i].x+44)/2,38,(seat.x-44)/2,65]) : [];
  for (const [l, t, r, b] of office ? [strips[0], ...aisles] : strips) {
    for (let y = Math.ceil(t / 2); y <= b / 2; y++)
      for (let x = Math.ceil(l / 2); x <= r / 2; x++) tiles.add(y * stride + x);
  }
  if (place === 'desks') {
    for (let y = 37; y < 40; y++) for (let x = 28; x <= 31; x++) tiles.add(y * stride + x);
    for (let y = 40; y < 80; y++)
      for (let x = 4; x < 92; x++) if (floor.walkable(x >> 2, (y - 40) >> 2)) tiles.add(y * stride + x);
  }
  return tiles;
}

export function closest(tiles: Set<number>, x: number, y: number) {
  let best = -1,
    d = Infinity;
  for (const key of tiles) {
    const dist = ((key % stride) * 4 - x) ** 2 + (Math.floor(key / stride) * 4 - y) ** 2;
    if (dist < d) {
      best = key;
      d = dist;
    }
  }
  return best;
}
export function reach(tiles: Set<number>, start: number) {
  const from = new Map([[start, start]]);
  for (const p of from.keys())
    for (const n of [p - 1, p + 1, p - stride, p + stride]) {
      if (tiles.has(n) && !from.has(n)) from.set(n, p);
    }
  return from;
}

// Collect floor contact, excluding the height of foliage, lamps and wall art.
export type Footprint = [x: number, y: number, radius: number, depth: number];
export function activityPlan(venue: string, cue?: readonly string[]) {
  return cue?.[1] === 'pier' ? 'pier' : cue?.[4] === 'relay' ? 'relay'
    : cue?.[1] === 'locker' ? 'locker' : cue && venue === 'marina' ? 'hotel' : venue;
}
export function activityTiles(place: string, props: Footprint[]) {
  const tiles = pavementFor(place);
  for (const [x, y, radius, depth] of props) {
    for (let j = Math.ceil((y-depth)/4); j <= (y+4)/4; j++)
      for (let i = Math.max(0, Math.ceil((x-radius)/4)); i <= Math.min(stride-1,(x+radius)/4); i++)
        tiles.delete(j * stride + i);
  }
  // Furniture can close an aisle. Only offer targets connected to the door.
  if (!tiles.size) return tiles;
  return new Set(reach(tiles, closest(tiles,192,214)).keys());
}
