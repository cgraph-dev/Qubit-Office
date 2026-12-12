import { sea } from './waterfront';
import { coast } from './coast';
import { WalkGrid, FREE } from '../../world/path/grid';
import { PathFinder } from '../../world/path/astar';
import { carSprite, CAR_COLOR_COUNT, propSprite } from '../../world/render/props';

// Art coordinates are authored against a 1200 x 800 proof, doubled for Office sprites.
export const width = 2400,
  height = 1600;
const doors: Record<string, [number, number, number, number]> = {
  tower: [736, 604, 116, 169],
  market: [656, 504, 85, 72],
  hall: [532, 256, 108, 99],
  hotel: [656, 264, 103, 116],
  police: [1000, 272, 95, 71],
  hospital: [824, 268, 114, 102],
  theatre: [256, 252, 131, 92],
  station: [108, 292, 76, 45],
  cafe: [372, 448, 65, 84],
  court: [236, 484, 49, 39],
  football: [640, 112, 54, 46],
  school: [572, 104, 61, 72],
  cinema: [856, 532, 49, 59],
  cabaret: [912, 532, 66, 79],
  arcade: [980, 532, 68, 72],
  alley: [924, 452, 169, 54],
  exchange: [652, 408, 92, 95],
  brokerage: [716, 412, 39, 89],
  bank: [464, 444, 40, 104],
  tech: [796, 412, 50, 59],
  studio: [424, 416, 37, 93],
  restaurant: [468, 496, 82, 52],
  square: [532, 384, 100, 81],
  garden: [616, 608, 97, 62],
  suburb: [732, 120, 70, 83],
  homes: [128, 472, 96, 60],
  park: [264, 132, 161, 87],
  pool: [240, 376, 80, 40],
  zoo: [108, 416, 134, 87],
  forest: [92, 148, 136, 135],
  farm: [432, 100, 78, 59],
  castle: [1140, 356, 80, 72],
  cemetery: [1080, 424, 89, 80],
  dungeon: [1164, 468, 68, 62],
  cave: [1124, 108, 106, 82],
  beach: [940, 756, 121, 102],
  marina: [632, 704, 167, 76],
  port: [148, 760, 223, 105],
  depot: [196, 624, 171, 108],
  prison: [1068, 692, 109, 66],
  fire: [1120, 736, 92, 40],
};
export const lots: typeof doors = Object.fromEntries(
  Object.entries(doors).map(([id, [x, y, w, h]]) => [id, [x * 2, y * 2, w * 2, h * 2]]),
);
export const benches = [
  [340, 552],
  [560, 784],
  [1144, 768],
  [1600, 568],
  [1280, 1256],
] as const;
export const network = new WalkGrid(300, 200);
function street(...points: number[]) {
  let x = points[0] / 4,
    y = points[1] / 4;
  network.set(x, y, FREE);
  for (let i = 2; i < points.length; i += 2) {
    const u = points[i] / 4,
      v = points[i + 1] / 4,
      dx = Math.abs(u - x),
      dy = Math.abs(v - y);
    let error = dx - dy;
    while (x !== u || y !== v) {
      const e = error * 2;
      if (e > -dy) {
        x += Math.sign(u - x);
        error -= dy;
        network.set(x, y, FREE);
      }
      if (e < dx) {
        y += Math.sign(v - y);
        error += dx;
        network.set(x, y, FREE);
      }
    }
  }
}
street(
  108,
  292,
  152,
  292,
  152,
  276,
  420,
  276,
  456,
  276,
  596,
  276,
  620,
  288,
  720,
  288,
  744,
  284,
  888,
  284,
  904,
  272,
  920,
  272,
  920,
  304,
  1000,
  304,
  1080,
  304,
  1108,
  272,
  1108,
  228,
  1080,
  180,
  1024,
  180,
  1024,
  112,
  1124,
  108,
);
street(152, 276, 152, 200, 196, 160, 332, 160, 364, 132, 396, 120, 468, 120, 468, 276);
street(92, 148, 152, 200);
street(264, 132, 264, 160);
street(432, 100, 432, 120);
street(468, 120, 480, 120, 480, 36, 684, 36, 684, 120, 732, 120);
street(480, 120, 572, 120, 640, 120, 684, 120, 684, 144, 728, 144, 728, 284);
street(572, 104, 572, 120);
street(640, 112, 640, 120);
street(728, 144, 864, 144, 888, 180, 1024, 180);
street(256, 252, 256, 276);
street(
  532,
  256,
  532,
  276,
  532,
  304,
  488,
  304,
  468,
  324,
  468,
  368,
  496,
  384,
  572,
  384,
  592,
  368,
  592,
  304,
  532,
  304,
);
street(656, 264, 656, 288);
street(824, 268, 824, 284);
street(1000, 272, 1000, 304);
street(108, 292, 108, 336, 304, 336, 304, 416, 304, 448, 400, 524, 516, 524, 532, 524, 532, 384);
street(304, 336, 424, 336, 424, 276);
street(108, 416, 108, 388, 168, 388, 188, 408, 280, 408, 304, 416);
street(128, 472, 128, 484, 236, 484, 280, 484, 280, 408);
street(240, 376, 240, 408);
street(372, 448, 304, 448);
street(424, 416, 424, 444, 468, 444, 516, 444, 516, 524);
street(468, 496, 468, 524);
street(592, 304, 756, 304, 756, 416, 584, 416, 548, 408, 532, 408);
street(652, 408, 652, 416);
street(716, 412, 716, 416);
street(756, 416, 796, 416, 824, 416, 824, 320, 756, 320);
street(796, 412, 796, 416);
street(824, 416, 824, 540, 1016, 540, 1016, 452, 924, 452, 848, 452, 824, 452);
street(912, 532, 912, 540);
street(980, 532, 980, 540);
street(856, 532, 856, 540);
street(1080, 304, 1140, 356, 1080, 424, 1016, 452);
street(1080, 424, 1104, 472, 1164, 468);
street(532, 524, 656, 524, 656, 504);
street(532, 524, 532, 608, 736, 608, 800, 608, 824, 576, 824, 540);
street(736, 604, 736, 608);
street(616, 608, 616, 584);
street(128, 484, 128, 512, 196, 512, 196, 532, 296, 532, 296, 624, 196, 624, 148, 624, 148, 760);
street(296, 624, 328, 624, 352, 584, 424, 608, 532, 608);
street(532, 608, 532, 636, 632, 636, 632, 704);
street(632, 636, 768, 636, 820, 628, 956, 628, 1016, 576, 1016, 540);
street(956, 628, 988, 648, 988, 716, 940, 756);
street(1016, 576, 1100, 576, 1100, 472, 1104, 472);
street(1100, 576, 1100, 620, 1024, 620, 1024, 692, 1068, 692, 1120, 692, 1120, 736);
for (const [x, y] of Object.values(doors)) {
  if (network.walkable(x / 4, y / 4)) continue;
  const n = network.nearestWalkable(x / 4, y / 4, 8);
  if (n) street(x, y, n.x * 4, n.y * 4);
}
const finder = new PathFinder(network);
export function directions(x: number, y: number, tx: number, ty: number) {
  const result: number[] = [];
  finder.find(x / 8, y / 8, tx / 8, ty / 8, result);
  return result.map((v) => v * 8);
}

function track(d: string) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  const n = Math.floor(p.getTotalLength());
  return Array.from({ length: n }, (_, i) => {
    const a = p.getPointAtLength(i),
      b = p.getPointAtLength(i + 1);
    return { x: a.x, y: a.y, angle: Math.atan2(b.y - a.y, b.x - a.x) };
  });
}
const lanes = [
  'M 62 491 Q 10 491 10 448 V399 Q10 366 74 328 H268 Q294 328 294 356 V441 Q294 457 314 472 L392 529 Q400 537 426 537 H503 Q534 537 534 566 V595 Q534 620 505 620 H448 Q415 620 396 606 L264 500 Q253 491 230 491 Z',
  'M478 288 H573 Q615 288 615 308 H862 Q911 308 911 275 V217 Q911 192 942 192 H1040 Q1100 192 1100 253 Q1100 326 1035 326 H974 Q942 326 912 314 L867 308 H750 Q734 308 734 284 V165 Q734 138 690 138 H504 Q442 138 442 203 V265 Q442 288 478 288 Z',
  'M 566 537 H649 Q682 537 682 508 V448 Q682 424 706 424 H787 Q836 424 836 380 V342 Q836 297 883 340 L1009 447 Q1029 462 1029 498 V538 Q1029 560 991 594 Q968 618 944 618 H564 Q535 618 535 581 Q535 537 566 537 Z',
  'M 201 29 H784 Q822 29 830 67 Q837 94 869 94 H974 Q1000 94 1029 127 L1080 165',
  'M -120 308 H390 Q417 308 417 281 V247',
  'M 743 135 H1040 Q1108 135 1149 171 Q1174 194 1250 194',
];
let tracks: ReturnType<typeof track>[] | undefined;
export function harbor() {
  const image = coast(doors, lanes, network);
  tracks ??= lanes.map(track);
  const paths = tracks;
  return (c: CanvasRenderingContext2D, t: number) => {
    c.save();
    c.imageSmoothingEnabled = c.getTransform().a < 1.5;
    c.drawImage(image, 0, 0, width, height);
    for (const [x, y] of benches) {
      const s = propSprite({ kind: 'bench', x, y, seed: x });
      c.drawImage(s.canvas, x - s.ax, y - s.ay);
    }
    c.scale(2, 2);
    sea(c, t);
    for (const [i, path] of paths.entries()) {
      if (i >= 4) {
        for (let j = 0; j < 5; j++) {
          const u = Math.floor((t * 42 + i * 200) % (path.length + 320)) - j * 34;
          if (!path[u]) continue;
          const { x, y, angle } = path[u];
          c.save();
          c.translate(x, y);
          c.rotate(angle);
          c.scale(1.43, 1.62);
          c.fillStyle = '#13243c';
          c.fillRect(-12, -7, 24, 10);
          c.fillStyle = '#437bc4';
          c.fillRect(-11, -6, 22, 8);
          c.fillStyle = '#ffc969';
          c.fillRect(-11, 0, 22, 1);
          c.fillStyle = '#d2f3ff';
          for (let k = 0; k < 5; k++) c.fillRect(-10 + 4 * k, -5, 3, 3);
          c.fillStyle = '#b9daef';
          c.fillRect(-11, -9, 22, 2);
          c.fillStyle = '#566277';
          c.fillRect(-7, -9, 5, 1);
          c.fillRect(3, -9, 5, 1);
          c.fillStyle = '#fff5a2';
          if (!j) c.fillRect(10, -5, 2, 4);
          c.restore();
        }
        continue;
      }
      for (let j = 0; j < 10; j++) {
        const u = Math.floor((t * 24 + (j * path.length) / 10) % path.length);
        const reverse = j % 2 === 1;
        const { x, y, angle } = path[reverse ? path.length - 1 - u : u];
        const direction = angle + (reverse ? Math.PI : 0);
        c.save();
        c.translate(x - Math.sin(direction) * 5.6, y + Math.cos(direction) * 5.6);
        const left = Math.cos(direction) < 0;
        c.rotate(left ? direction - Math.PI : direction);
        const s = carSprite(
          (['taxi', 'sedan', 'suv', 'van', 'hatch', 'bus'] as const)[(i + j) % 6],
          j % CAR_COLOR_COUNT,
          left,
          u % 4,
        );
        const k = (i + j) % 6 === 5 ? 0.56 : 0.71;
        c.scale(k, k);
        c.drawImage(s.canvas, -s.canvas.width / 2, -s.canvas.height / 2);
        c.restore();
      }
    }
    for (let i = 0; i < 60; i++) {
      c.fillStyle = '#acffffa0';
      c.fillRect((i * 93 + t * 3) % 1190, 788 + Math.sin(i) * 10, 5, 1);
    }
    c.restore();
  };
}
