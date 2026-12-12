import { district, train } from './district';
import { propSprite, carSprite, CAR_COLOR_COUNT } from '../../world/render/props';
import type { ExteriorProp } from '../../world/layout/types';
import { width, height, network, lots, bridges, crossings, roads } from './streets';
import { facade } from './facades';

// Source bounds in the 550-unit reference grid of the transparent atlas.
const art: Record<string, number[]> = {
  hotel: [11, 0, 166, 177],
  theatre: [186, 0, 178, 177],
  castle: [371, 0, 174, 177],
  hall: [3, 178, 179, 185],
  hospital: [186, 187, 178, 176],
  police: [365, 184, 182, 179],
  cafe: [6, 368, 174, 180],
  market: [184, 370, 180, 180],
  homes: [372, 366, 173, 184],
};
export function landscape(sheet?: HTMLImageElement) {
  const land = document.createElement('canvas');
  land.width = width;
  land.height = height;
  const c = land.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const prop = (kind: ExteriorProp['kind'], x: number, y: number) => {
    const s = propSprite({ kind, x, y, seed: x + y });
    c.drawImage(s.canvas, x - s.ax, y - s.ay);
  };
  let seed = 683;
  const rand = (n: number) => {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  };
  r(0, 0, width, height, '#79b66b');
  r(0, 0, width, 120, '#53885c');
  for (let i = 0; i < 16400; i++)
    r(rand(width), rand(800), rand(4) + 1, 2, i % 2 ? '#b9d77852' : '#457c5845');
  for (let x = 0; x < width; x += 8) {
    const river = Math.round(Math.sin(x * 0.021) * 6 + Math.sin(x * 0.006) * 8);
    const coast = Math.round(Math.sin(x * 0.018) * 8 + Math.cos(x * 0.006) * 9);
    r(x, 115 + river, 8, 55, '#847858');
    r(x, 118 + river, 8, 49, '#6fcbbe');
    r(x, 122 + river, 8, 40, '#348fad');
    r(x, 774 + coast, 8, 104, '#ecc286');
    r(x, 794 + coast, 8, 108, '#a8ead4');
    r(x, 798 + coast, 8, 110, '#38a3bc');
    for (let j = 0; j < 4; j++) {
      r(x, river + 127 + rand(28), 5, 1, '#80d4da');
      r(x, coast + 800 + rand(56), 6, 1, '#68cbd2');
    }
  }
  for (const x of bridges) {
    r(x - 21, 104, 42, 90, '#734a3b');
    for (let y = 106; y < 191; y += 7) r(x - 18, y, 36, 6, '#cf9157');
    for (const a of [-20, 16]) for (let y = 104; y < 193; y += 17) r(x + a, y, 5, 7, '#563947');
  }
  r(1280, 193, 640, 572, '#797982');
  r(1292, 384, 324, 166, '#bab5a9');
  r(1648, 384, 272, 168, '#39314a');
  for (let y = 395; y < 547; y += 9) for (let x = 1295; x < 1615; x += 12) r(x, y, 11, 8, '#c8c0af');
  for (const x of [1264, 1656, 1912]) {
    r(x - 17, 177, 34, 583, '#46475a');
    for (let y = 185; y < 756; y += 17) r(x, y, 2, 9, '#ffecba');
  }
  for (const [x, y, w, h] of Object.values(lots)) {
    if (y > 180 && y !== 448) {
      r(x - w / 2 - 5, y - h, w + 10, h + 9, '#b3a78a');
      r(x - w / 2 - 5, y - h, w + 10, h + 6, '#d7c8aa');
    }
  }
  for (let y = 0; y < network.h; y++)
    for (let x = 0; x < network.w; x++)
      if (network.get(x, y)) {
        if (y >= 15 && y <= 21) continue;
        r(x * 8 - 11, y * 8 - 10, 23, 21, y < 15 ? '#ba8d5c' : '#d6c6ab');
        r(x * 8 - 10, y * 8 - 9, 7, 8, y < 15 ? '#e7b369' : '#e3d7c0');
      }
  for (const y of roads) {
    r(0, y - 30, width, 60, '#767680');
    r(0, y - 27, width, 54, '#424555');
    for (let x = 0; x < width; x += 26) r(x, y, 15, 2, '#efe5c3');
    for (const x of crossings) {
      for (let j = -24; j < 25; j += 6) r(x - 12, y + j, 24, 3, '#ebeadf');
      prop('lamp', x - 24, y - 31);
      prop('lamp', x + 24, y + 31);
    }
  }
  for (let x = 0; x < width; x += 26) {
    r(x, 132, 22, 4, '#424e60');
    r(x, 153, 22, 4, '#424e60');
  }
  r(0, 133, width, 2, '#848a96');
  r(0, 154, width, 2, '#848a96');
  for (let x = 0; x < width; x += 72) {
    r(x, 150, 9, 23, '#404a5a');
    r(x + 1, 151, 3, 20, '#878987');
  }
  for (let x = 8; x < width; x += 16) {
    prop('pine', x, 28 + rand(34));
    if (x % 48 === 8) prop('pine', x, 70 + rand(16));
  }
  for (let i = 0; i < 280; i++) {
    const x = rand(width),
      y = rand(750);
    if (
      roads.some((a) => Math.abs(a - y) < 36) ||
      Math.abs(143 - y) < 46 ||
      crossings.some((a) => Math.abs(a - x) < 17)
    )
      continue;
    if (network.nearestWalkable(Math.round(x / 8), Math.round(y / 8), 2)) continue;
    if (
      Object.values(lots).some(
        ([cx, cy, w, h]) => Math.abs(cx - x) < w / 2 + 8 && y > cy - h - 8 && y < cy + 20,
      )
    )
      continue;
    prop(y < 180 ? 'pine' : (['tree', 'flowers', 'bush', 'tree'] as const)[i % 4], x, y);
  }
  for (const x of [36, 200, 312, 464, 548, 720, 822, 941, 1140, 1244]) {
    prop('tree', x, 278);
    prop('tree', x, 548);
    prop('flowers', x - 11, 551);
    prop('lamp', x, 746);
    prop('parasol', x + 20, 795);
  }
  for (const [i, [id, [x, y, w, h]]] of Object.entries(lots).entries()) {
    if (id === 'tower') continue;
    if (x > 1280) {
      district(c, id, x, y, w, h);
      continue;
    }
    if (y >= 260 && y !== 448) {
      for (let j = 0; j < 4; j++) r(x - w / 2 - 6 + j * 3, y - 10 + j * 3, w + 12, 12, '#29324922');
    }
    c.save();
    c.translate(Math.round(x - w / 2), y - h);
    if (id === 'court' || id === 'football') {
      // Painted live over the terrain by the street simulation.
    } else if (sheet && art[id]) {
      const [u, v, a, b] = art[id],
        k = sheet.naturalWidth / 550;
      const dw = Math.min(w, Math.round(((h * a) / b) * 1.14));
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      c.drawImage(sheet, u * k, v * k, a * k, b * k, Math.round((w - dw) / 2), 0, dw, h);
    } else if (id === 'farm') {
      const ink = '#493444';
      r(0, 5, 114, 77, '#639956');
      for (let j = 0; j < 6; j++) {
        r(2, 9 + j * 6, 39, 5, '#995f39');
        for (let l = 0; l < 6; l++) {
          r(4 + l * 6, 8 + j * 6, 4, 3, '#334d2a');
          r(5 + l * 6, 8 + j * 6, 2, 2, j % 2 ? '#f9b349' : '#bdcf65');
        }
      }
      r(42, 53, 70, 25, '#c99a60');
      r(62, 67, 13, 15, '#c99a60');
      r(46, 8, 66, 54, ink);
      r(48, 34, 62, 26, '#af473a');
      for (let l = 0; l < 15; l++) r(49 + l * 4, 35, 1, 25, '#842f30');
      for (let j = 0; j < 30; j++)
        r(47 - Math.floor(j / 7), 7 + j, 64 + 2 * Math.floor(j / 7), 1, j % 7 === 0 ? ink : '#39485b');
      for (let j = 0; j < 16; j++) r(78 - j, 22 + j, 2 * j + 1, 1, '#c8583b');
      r(64, 39, 30, 23, '#ffe9bd');
      r(66, 41, 26, 19, ink);
      for (let j = 0; j < 18; j++) {
        r(66 + j * 1.4, 41 + j, 2, 1, '#ffdea9');
        r(90 - j * 1.4, 41 + j, 2, 1, '#ffdea9');
      }
      for (const x of [3, 26]) {
        r(x, 52, 21, 21, ink);
        r(x + 1, 61, 19, 10, '#b67c47');
        for (let j = 0; j < 5; j++) {
          r(x + 4 * j, 51, 4, 9, j % 2 ? '#fff6d8' : x === 3 ? '#ea9942' : '#70bd64');
          r(x + 2 + j * 3, 64, 3, 3, j % 2 ? '#bce572' : '#ffb649');
        }
      }
    } else {
      c.scale(w / 122, h / 65);
      facade(c, id, i);
    }
    c.restore();
    if (y > 170 && y !== 448) {
      prop('bush', x - Math.floor(w / 2) + 4, y + 2);
      prop('flowers', x + Math.floor(w / 2) - 5, y + 2);
    }
  }
  for (const [x, y] of benches) {
    prop('bench', x, y);
    prop('lamp', x + 21, y);
    prop('flowers', x - 24, y);
  }
  for (const x of [26, 88, 347, 480, 832, 951, 1056, 1145, 1368, 1464, 1754, 1850]) {
    for (const y of [286, 657]) {
      r(x - 22, y - 9, 43, 18, '#706e72');
      r(x - 21, y - 8, 41, 16, '#e1d7be');
      r(x - 19, y - 6, 37, 12, '#4e8d60');
      prop('hedge', x, y + 1);
    }
  }
  const tower = document.createElement('canvas');
  tower.width = 210;
  tower.height = 320;
  const t = tower.getContext('2d')!;
  function block(x: number, y: number, w: number, h: number, color: string) {
    t.fillStyle = color;
    t.fillRect(x, y, w, h);
  }
  const ink = '#192e49',
    gold = '#ffd276';
  block(104, 0, 3, 44, ink);
  block(103, 1, 5, 5, '#ff746d');
  for (const [x, y, w, h] of [
    [61, 39, 88, 68],
    [33, 79, 144, 210],
    [14, 267, 182, 46],
  ]) {
    block(x, y, w, h, ink);
    block(x + 4, y + 3, w - 8, h - 7, '#44748f');
    for (let v = y + 9; v < y + h - 14; v += 17)
      for (let u = x + 8; u < x + w - 12; u += 14) {
        block(u, v, 11, 14, ink);
        block(u + 1, v + 1, 9, 10, rand(6) === 0 ? gold : u < x + w * 0.5 ? '#86cce1' : '#4993b1');
        block(u + 1, v + 2, 9, 2, '#fff6d888');
      }
    for (const u of [x + 1, x + w - 6]) block(u, y + 4, 5, h - 6, '#b6dadd');
    block(x - 3, y - 3, w + 6, 7, ink);
    block(x - 2, y - 2, w + 4, 3, '#e1f3eb');
  }
  block(29, 98, 152, 34, ink);
  block(29, 100, 152, 2, gold);
  block(29, 127, 152, 2, gold);
  t.font = 'bold 19px monospace';
  t.fillStyle = '#ffde89';
  t.textAlign = 'center';
  t.fillText('QUBIT OFFICE', 105, 121);
  block(75, 274, 60, 40, ink);
  for (const x of [80, 104]) block(x, 276, 22, 36, '#91dbe3');
  block(66, 270, 78, 6, gold);
  block(65, 313, 80, 5, '#d5a25e');
  return (out: CanvasRenderingContext2D, seconds: number) => {
    out.drawImage(land, 0, 0);
    for (const [i, y] of roads.entries())
      for (let j = 0; j < 18; j++) {
        const flip = j % 2 === 0,
          speed = flip ? 44 : 57,
          dist = Math.floor(seconds * speed),
          u = (dist + j * 114 + i * 62) % 2052;
        if (j === 2 || j === 9) {
          const x = Math.round(flip ? width - u : u),
            v = y + (flip ? -12 : 14);
          out.save();
          out.translate(x, v);
          out.scale(flip ? -1 : 1, 1);
          out.fillStyle = '#202235';
          out.fillRect(-35, -8, 70, 15);
          out.fillStyle = j === 2 ? '#f0ebdc' : '#343648';
          out.fillRect(-34, -7, 68, 11);
          out.fillStyle = '#172139';
          out.fillRect(-24, -14, 46, 9);
          for (let k = 0; k < 5; k++) {
            out.fillStyle = '#729ab2';
            out.fillRect(-22 + k * 9, -13, 7, 7);
          }
          out.fillStyle = '#ffd377';
          out.fillRect(31, -5, 4, 4);
          out.fillRect(-32, 0, 64, 1);
          for (const a of [-24, 23]) {
            out.fillStyle = '#161c32';
            out.fillRect(a - 5, 2, 10, 9);
            out.fillStyle = '#99a4ac';
            out.fillRect(a - 2, 4, 4, 5);
          }
          out.restore();
          continue;
        }
        const car = carSprite(
          (['taxi', 'sedan', 'suv', 'van', 'hatch', 'bus'] as const)[(i + j) % 6],
          j % CAR_COLOR_COUNT,
          flip,
          Math.floor(dist / 3) % 4,
        );
        out.drawImage(car.canvas, (flip ? width - u : u) - car.ax, y + (flip ? -12 : 14) - car.ay);
      }
    train(out, seconds);
    out.drawImage(tower, 535, 210);
    for (let i = 0; i < 70; i++) {
      out.fillStyle = '#d2fff693';
      out.fillRect((i * 71 + Math.floor(10 * seconds)) % width, 818 + ((i * 17) % 44), 7, 2);
    }
  };
}

export const benches = [
  [196, 273],
  [466, 550],
  [748, 739],
  [80, 741],
  [1160, 550],
  [968, 272],
  [48, 549],
  [1340, 548],
  [1800, 741],
] as const;
