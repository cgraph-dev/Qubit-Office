import type { Lot } from '../../world/town/catalog';
import { WalkGrid, FREE } from '../../world/path/grid';
import { PathFinder } from '../../world/path/astar';

export const width = 2320,
  height = 864,
  step = 8;
export const roads = [328, 608];
export const crossings = [280, 512, 768, 1040, 1344, 1672, 1816, 2128];
export const bridges = [280, 768, 1000, 1304, 1632, 1888];
// Centres at the threshold. Width and height bound the clickable silhouette.
export const lots: Record<string, Lot> = {
  exchange: [1400, 544, 142, 154],
  brokerage: [1544, 544, 128, 134],
  pingpong: [2104, 88, 148, 80],
  island: [1952, 88, 144, 82],
  vice: [2240, 88, 118, 78],
  airport: [2120, 264, 344, 88],
  base: [2224, 536, 148, 134],
  trailers: [2032, 536, 148, 134],
  borough: [2032, 736, 148, 76],
  redstreet: [2224, 736, 148, 76],
  cabaret: [1720, 544, 122, 142],
  arcade: [1824, 544, 88, 116],
  station: [1440, 264, 188, 88],
  alley: [1760, 264, 174, 90],
  suburb: [1432, 88, 154, 80],
  garden: [1768, 88, 158, 80],
  restaurant: [1416, 736, 138, 76],
  cinema: [1560, 736, 110, 80],
  marina: [1760, 736, 196, 76],
  forest: [128, 88, 100, 82],
  zoo: [376, 88, 138, 88],
  farm: [720, 88, 114, 82],
  cave: [592, 88, 120, 88],
  castle: [888, 88, 146, 88],
  cemetery: [1104, 88, 120, 85],
  dungeon: [1224, 88, 98, 78],
  football: [264, 264, 111, 96],
  school: [120, 264, 156, 98],
  hall: [408, 264, 152, 95],
  hospital: [872, 264, 154, 96],
  police: [1080, 264, 122, 91],
  prison: [1208, 264, 103, 84],
  hotel: [104, 536, 146, 84],
  cafe: [224, 536, 100, 78],
  square: [400, 536, 124, 80],
  tower: [640, 528, 180, 302],
  bank: [864, 536, 140, 84],
  studio: [1104, 520, 135, 105],
  tech: [1216, 536, 94, 120],
  pool: [144, 448, 128, 62],
  park: [392, 448, 110, 62],
  court: [888, 448, 82, 64],
  fire: [80, 736, 122, 75],
  depot: [208, 736, 116, 76],
  market: [408, 736, 138, 77],
  theatre: [640, 736, 140, 79],
  homes: [880, 736, 122, 81],
  port: [1072, 736, 110, 78],
  beach: [1192, 736, 111, 72],
};
export const network = new WalkGrid(width / step, height / step);
export const sidewalks = [104, 288, 376, 560, 656, 760];
for (const y of sidewalks) {
  // Keep the walk band at two grid cells. A single eight-unit row was
  // technically reachable but collapsed to a couple of pixels at zoomed
  // map scales, trapping agents against the curb at corners.
  const row = y / step - 1;
  network.fill(2, row, width / step - 4, 2, FREE);
  if (y === 288 || y === 376) network.fill(66, row, 29, 2, 0);
}
// Bridge approaches and the gaps between blocks use different alignments
// from zebra crossings. Join them along the sidewalks instead of through lots.
for (const x of bridges) {
  network.fill(x / step, 13, 1, 24, FREE);
  network.fill(x / step, 82, 1, 14, FREE);
}
for (const x of [...bridges, 512]) network.fill(x / step, 47, 1, 24, FREE);
for (const x of crossings) {
  network.fill(x / step, 36, 1, 12, FREE);
  network.fill(x / step, 70, 1, 13, FREE);
}
for (const [x, y] of Object.values(lots)) {
  if (y === 448) {
    const side = x < 280 ? 280 : x < 512 ? 512 : 1000;
    network.fill(x / step, y / step, (side - x) / step + 1, 1, FREE);
    continue;
  }
  const dest = sidewalks.reduce((a, b) => (Math.abs(y - a) < Math.abs(y - b) ? a : b));
  network.fill(x / step, Math.min(dest, y) / step, 1, Math.abs(y - dest) / step + 1, FREE);
}
const finder = new PathFinder(network);
export function directions(x: number, y: number, tx: number, ty: number) {
  const result: number[] = [];
  finder.find(x / step, y / step, tx / step, ty / step, result);
  return result.map((n) => n * step);
}
