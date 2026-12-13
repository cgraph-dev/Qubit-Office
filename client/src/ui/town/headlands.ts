import { cityWidth } from './geography';
import { highlands } from './highlands';
import { propSprite } from '../../world/render/props';

// Scenic land beyond the road tunnels, in the same half-scale units as coast.
// The contour returns along the inside edge, leaving the town and docks clear.
export const margin = { side: 156, north: 306, south: 48 };

export function headlands() {
  const tile = document.createElement('canvas');
  tile.width = cityWidth + 2 * margin.side;
  tile.height = margin.north + 800;
  const c = tile.getContext('2d')!;
  c.translate(margin.side, margin.north);
  const land = new Path2D(
    'M3 773 Q-38 767 -34 680 C-29 586 -152 592 -120 480 S-42 378 -78 310 ' +
    'Q-152 215 -74 127 C-42 85 -143 9 -67 -57 Q-14 -89 74 -132 ' +
    'C174 -215 237 -113 358 -158 S538 -289 728 -209 Q821 -156 922 -233 ' +
    'C1080 -326 1232 -188 1330 -232 Q1472 -281 1588 -168 ' +
    'C1688 -93 1740 -195 1900 -126 S2098 -40 2208 -76 ' +
    'C2360 -132 2474 12 2410 106 Q2380 154 2448 244 C2482 332 2376 349 2394 427 ' +
    'Q2445 584 2316 618 L2294 614 Q2322 580 2321 543 V3 H3Z',
  );
  function stroke(path: Path2D, width: number, color: string) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(path);
  }
  c.lineJoin = 'round';
  stroke(land, 28, '#9cfff933');
  stroke(land, 14, '#bbffed99');
  stroke(land, 9, '#35475a');
  stroke(land, 5, '#ab9264');
  c.clip(land);
  c.fillStyle = '#739d52';
  c.fill(land);
  const snow = new Path2D('M806 6 Q888 -95 794 -264 L1540 -310 Q1740 -142 2015 6Z');
  c.fillStyle = '#c9e2f1';
  c.fill(snow);
  const river = new Path2D('M426 -230 C380 -102 148 -175 90 -85 Q55 -52 69 5');
  const trail = new Path2D('M-34 25 Q-25 -45 112 -44 C350 -38 372 -159 531 -154 S673 -59 825 -84 Q886 -100 858 -192');
  stroke(river, 32, '#476958');
  stroke(river, 26, '#96dad1');
  stroke(river, 21, '#3089ac');
  stroke(trail, 10, '#766c4a');
  stroke(trail, 7, '#c5ad70');
  for (let x = 45; x <= 84; x += 3) {
    c.fillStyle = x % 2 ? '#915c39' : '#c08e52';
    c.fillRect(x, -49, 3, 12);
  }
  let seed = 937;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const trees = Array.from({ length: 10 }, (_, i) =>
    propSprite({ kind: i < 7 ? 'pine' : 'tree', x: 0, y: 0, seed: i }));
  for (let y = -286; y < 770; y += 9) {
    for (let x = -140; x < 2460; x += 10) {
      if (y > 5 && x > 10 && x < 2310) continue;
      const a = x + rand() * 9, b = y + rand() * 8;
      const px = a + margin.side, py = b + margin.north;
      if (!c.isPointInPath(land, px, py)) continue;
      c.lineWidth = 45;
      if (c.isPointInStroke(river, px, py)) continue;
      c.lineWidth = 27;
      if (c.isPointInStroke(trail, px, py)) continue;
      const frost = c.isPointInPath(snow, px, py);
      if (frost && rand() < 0.74) continue;
      const s = trees[Math.floor(rand() * (frost ? 7 : 10))];
      const k = 0.35 + rand() * 0.44;
      c.globalAlpha = frost ? 0.53 : 1;
      c.drawImage(s.canvas, a - s.ax * k, b - s.ay * k, s.canvas.width * k, s.canvas.height * k);
    }
  }
  c.globalAlpha = 1;
  // Back to front so the snowfields meet the foothills below each summit.
  highlands(c, [
    [1030, -104, 1.24], [1342, -92, 1.16], [1440, -88, 1.04],
    [973, -74, 0.9], [1120, -68, 1.37], [1270, -66, 1.28],
    [1507, -56, 1.15], [1218, -51, 0.85], [1360, -46, 1.54],
    [913, -32, 0.77], [1030, -30, 0.97], [1589, -28, 0.86],
    [1150, -20, 0.73], [1449, -19, 1.04], [1266, -14, 0.69],
    [1374, -11, 0.57], [990, -8, 0.58], [1540, -6, 0.62],
  ]);
  return tile;
}
