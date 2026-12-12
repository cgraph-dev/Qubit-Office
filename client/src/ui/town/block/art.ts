import { drawFloor, furnitureSprites } from '../../../art';
import { propSprite } from '../../../world/render/props';
import { maps, T, type Scene, type ObjectAt } from './world';
type C = CanvasRenderingContext2D;
const ink = '#293149',
  slate = '#495978',
  cream = '#e9d8b5',
  light = '#fff0cd',
  brick = '#ae5850',
  teal = '#287678',
  gold = '#efb95b',
  glass = '#8dc9dc',
  shade = '#29314942';
function brush(c: C) {
  function r(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function panel(x: number, y: number, w: number, h: number, col: string, hi = light, lo = slate) {
    r(x, y, w, h, ink);
    r(x + 1, y + 1, w - 2, h - 2, col);
    r(x + 1, y + 1, w - 2, 1, hi);
    r(x + 1, y + h - 2, w - 2, 1, lo);
  }
  return { r, panel };
}
export function ground(scene: Scene) {
  const m = maps[scene],
    sheet = document.createElement('canvas');
  sheet.width = m.w * T;
  sheet.height = m.h * T;
  const c = sheet.getContext('2d')!,
    { r, panel } = brush(c);
  if (scene === 'office') {
    drawFloor(c, 'wood', 0, 0, sheet.width, sheet.height, { seed: 12 });
    drawFloor(c, 'carpet', 16, 48, 288, 176, { seed: 52, tint: '#53697e', tint2: '#637992' });
    drawFloor(c, 'tile_white', 320, 192, 160, 112, { seed: 33 });
    for (const x of [32, 128, 224])
      for (const y of [65, 161]) {
        r(x - 7, y, 62, 54, '#2b375036');
        r(x - 6, y + 1, 60, 1, '#c7e9ef33');
      }
    panel(219, 274, 58, 44, '#974d46', gold);
    r(223, 278, 50, 1, cream);
    return sheet;
  }
  m.cells.forEach((v, i) => {
    const u = i % m.w,
      j = Math.floor(i / m.w),
      x = u * T,
      y = j * T;
    if (j >= 20 && j <= 23) {
      r(x, y, T, T, '#494c60');
      if (j === 20 || j === 23) r(x, j === 20 ? y + 3 : y + 12, T, 1, cream);
      if (v === 'crossing') {
        for (let n = 0; n < 3; n++) r(x + 1 + n * 5, y, 3, T, '#f3e7d2');
      } else if (j === 22 && u % 2) r(x, y, 16, 2, '#efe5cf');
      return;
    }
    if (v === 'water') {
      r(x, y, 16, 16, '#3b9eb0');
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        if (m.cells[i + dy * m.w + dx] === 'water') continue;
        for (let k = 0; k < 5; k++)
          r(
            x + (dx === 1 ? 15 - k : dx === -1 ? k : 0),
            y + (dy === 1 ? 15 - k : dy === -1 ? k : 0),
            dx ? 1 : 16,
            dy ? 1 : 16,
            ['#48724d', '#785749', '#a98561', '#86dacf', '#6dc4c8'][k],
          );
      }
      return;
    }
    if (v === 'stairs' || v === 'entrance') {
      for (let k = 0; k < 16; k += 4) {
        r(x, y + k, 16, 4, '#97877e');
        r(x, y + k, 16, 2, cream);
        r(x, y + k, 16, 1, light);
      }
      return;
    }
    if (v === 'walk' || (j >= 17 && j <= 26)) {
      r(x, y, 16, 16, '#b3a298');
      r(x, y, 15, 15, (u * 7 + j) % 5 ? '#dacbb7' : '#d6c6b0');
      r(x, y, 15, 1, '#e7d9c6');
      if (j === 19 || j === 24) {
        const b = j === 19 ? y + 12 : y;
        r(x, b, 16, 4, slate);
        r(x, b, 15, 2, light);
      }
      return;
    }
    r(x, y, 16, 16, j < 2 ? '#376646' : '#70a65c');
    for (let k = 0; k < 3; k++) {
      const a = x + ((j * 13 + u * 5 + 5 * k) % 14),
        b = y + ((j * 7 + u * 11 + k * 5) % 14);
      r(a, b, 2, 1, k ? '#5c9754' : '#9ec768');
      if (!k) r(a + 2, b - 1, 1, 1, '#b6d681');
    }
  });
  // Retaining stones, rushes and lilies share the bank tiles.
  for (const [x, y] of [
    [37, 113],
    [62, 102],
    [111, 128],
    [115, 201],
    [55, 223],
    [27, 197],
    [104, 173],
  ]) {
    for (let k = 0; k < 4; k++) {
      const u = x + k * 3,
        v = y + (k % 2) * 3;
      r(u, v, 6, 4, '#40575a');
      r(u + 1, v - 1, 4, 3, '#9b9983');
      r(u + 2, v - 5 - k, 1, 6 + k, '#327759');
      r(u + 1, v - 6 - k, 2, 3, '#e0ad5d');
    }
  }
  for (const [x, y] of [
    [53, 129],
    [73, 193],
    [61, 199],
    [89, 147],
  ]) {
    r(x, y, 10, 5, '#226e6c');
    r(x + 1, y - 1, 8, 4, '#79b96a');
    r(x + 4, y - 3, 3, 3, '#ffb1a6');
  }
  for (const x of [10, 21, 33]) {
    for (const y of [310, 389]) for (let n = 0; n < 12; n++) r(x * 16 + 2 + n * 4, y, 2, 3, gold);
  }
  for (let x = 0; x < 720; x += 8) {
    r(x, 16, 8, 2, ink);
    r(x, 22, 8, 2, ink);
    panel(x, 10, 4, 19, '#93705b');
  }
  return sheet;
}
function office(c: C, open: number) {
  const { r, panel } = brush(c);
  // Local origin is the NW ground corner. Floors rise north above the footprint.
  r(4, 86, 272, 14, shade);
  panel(0, -39, 272, 135, brick);
  for (let y = -36; y < 89; y += 5)
    for (let x = 1 + (y % 2 ? 7 : 0); x < 261; x += 14) {
      r(x, y, 13, 1, '#934b49');
      r(x, y + 1, 1, 4, '#954744');
      r(x + 1, y + 1, 9, 1, '#c16b58');
    }
  function windowBay(x: number, y: number, w: number) {
    panel(x - 2, y - 2, w + 4, 36, cream);
    panel(x, y, w, 31, teal, '#58a1a0');
    r(x + 3, y + 3, w - 6, 23, ink);
    for (let j = 0; j < 2; j++) {
      const u = x + 4 + j * (w / 2 - 3);
      r(u, y + 4, w / 2 - 5, 20, glass);
      r(u, y + 4, w / 2 - 5, 5, '#5279a0');
      r(u, y + 18, w / 2 - 5, 6, '#759db7');
      for (let a = 0; a < 6; a++) r(u + 6 - a, y + 9 + a, 2, 1, '#cde9e6');
    }
    r(x + 2, y + 7, w - 4, 2, ink);
    r(x + 3, y + 8, w - 6, 1, '#539094');
    panel(x - 3, y + 29, w + 6, 5, cream);
  }
  for (const x of [14, 54, 188, 228]) for (const y of [-24, 30]) windowBay(x, y, 30);
  for (const y of [13, 72, 84]) panel(0, y, 272, y === 13 ? 8 : 12, cream);
  for (const x of [0, 91, 173, 263]) {
    panel(x, -36, 9, 127, '#c3ab93');
    r(x + 2, -34, 3, 121, cream);
    for (const y of [-34, 13, 69, 84]) panel(x - 2, y, 13, 8, cream);
  }
  // Sloping slate roof, ridge, skylights, flashing and a gutter.
  for (let j = 0; j < 48; j++) {
    const l = 20 - Math.floor(j / 2);
    r(l, -87 + j, 272 - 2 * l, 1, ink);
    r(
      l + 2,
      -87 + j,
      268 - 2 * l,
      1,
      ['#324561', '#425878', '#536d8e', '#475d7a', '#405775', '#394c6c'][j % 6],
    );
    for (let x = l + 8; x < 269 - l; x += 13) r(x, -87 + j, 1, 1, '#34445c');
  }
  panel(19, -90, 234, 5, slate);
  for (const x of [34, 204]) {
    panel(x, -78, 34, 25, slate);
    panel(x + 2, -76, 30, 18, '#7096ae');
    for (let i = 0; i < 4; i++) r(x + 5 + i * 7, -74, 4, 13, '#355678');
    r(x + 4, -68, 26, 1, glass);
  }
  panel(-5, -41, 282, 7, cream);
  panel(95, -55, 82, 151, '#d7c09f');
  panel(102, -47, 68, 135, '#95504b');
  for (const x of [108, 139]) windowBay(x, -34, 25);
  for (let i = 0; i < 30; i++) {
    const w = 2 + i * 3;
    r(136 - Math.floor(w / 2), i - 79, w, 1, ink);
    if (i > 2) r(139 - Math.floor(w / 2), i - 79, w - 6, 1, i % 4 ? '#518d89' : teal);
  }
  panel(90, -51, 92, 7, cream);
  panel(129, -65, 14, 14, gold);
  panel(107, 33, 58, 63, ink);
  r(111, 38, 50, 57, '#473c40');
  for (const side of [-1, 1]) {
    const x = side < 0 ? 114 - open : 136 + open;
    panel(x, 44, 22, 50, teal);
    panel(x + 3, 48, 16, 27, glass);
    r(x + 5, 50, 12, 6, '#5880a1');
    r(x + (side < 0 ? 17 : 3), 76, 2, 7, gold);
    panel(side < 0 ? 94 : 164, 30, 14, 65, cream);
    panel(side < 0 ? 91 : 161, 84, 20, 12, '#bda88d');
  }
  panel(88, 5, 96, 26, '#1f535c', gold);
  panel(84, 29, 104, 8, cream);
  r(91, 37, 90, 5, shade);
  c.font = 'bold 14px monospace';
  c.textAlign = 'center';
  c.fillStyle = light;
  c.fillText('QUBIT', 136, 23);
  for (const x of [79, 185]) {
    panel(x, 42, 8, 14, gold);
    r(x + 2, 43, 4, 9, light);
  }
}
export function paintObject(c: C, o: ObjectAt, open: number, t: number, active = false) {
  const { r, panel } = brush(c),
    w = o.w * T,
    h = o.h * T,
    k = o.kind;
  c.save();
  c.translate(o.x * T, o.y * T);
  if (k === 'hq') office(c, open);
  else if (k === 'tree' || k === 'lamp' || k === 'bench' || k === 'flowers' || k === 'hedge') {
    for (let i = 0; i < w; i += k === 'bench' ? 32 : 16) {
      const s = propSprite({ kind: k === 'hedge' ? 'bush' : k, x: o.x, y: o.y, seed: (i + o.x) % 7 });
      c.drawImage(s.canvas, i + (k === 'bench' ? 16 : 8) - s.ax, 14 - s.ay);
    }
  } else if (k === 'bookshelf' || k === 'plant_tall' || k === 'printer' || k === 'filing_cabinet') {
    const { base: s } = furnitureSprites(k);
    c.drawImage(s.canvas, w / 2 - s.ax, h - s.ay);
  } else if (k === 'sign') {
    r(7, -7, 3, 21, ink);
    panel(-5, -11, 27, 16, teal);
    r(2, -4, 12, 2, light);
    for (let i = 0; i < 4; i++) r(10 + i, -7 + i, 1, 8 - i * 2, light);
  } else if (k === 'wall') {
    panel(0, 0, w, h, '#90a4ae');
    r(1, 1, w - 2, 4, cream);
    r(1, h - 4, w - 2, 3, slate);
    if (w > 400)
      for (const x of [31, 128, 221, 332, 422]) {
        panel(x, 8, 51, 32, teal);
        panel(x + 3, 10, 45, 24, glass);
        r(x + 24, 12, 2, 21, ink);
        r(x + 2, 17, 47, 2, ink);
        panel(x - 2, 34, 55, 5, cream);
      }
  } else if (k === 'board') {
    panel(0, -20, w, 32, '#dfefeb');
    for (let i = 0; i < 6; i++) r(6 + i * 5, 5 - i * 3, 3, 3 + i * 3, teal);
    for (let i = 0; i < 4; i++) r(39, -14 + i * 5, 18 - i * 2, 2, i % 2 ? brick : slate);
  } else if (k === 'seat') {
    const s = furnitureSprites('office_chair_front', 'blue').base;
    c.drawImage(s.canvas, 8 - s.ax, 16 - s.ay);
  } else if (k === 'desk') {
    const s = furnitureSprites('desk_back', 'wood', 0, { seed: o.x + o.y }).base;
    c.drawImage(s.canvas, 17 - s.ax, 16 - s.ay);
    const drawers = furnitureSprites('filing_cabinet').base;
    c.drawImage(drawers.canvas, 40 - drawers.ax, 16 - drawers.ay);
    if (active) r(30, 2, 2, 2, Math.floor(t * 2) % 2 ? '#7fe4af' : gold);
  } else {
    r(2, 7, w, h - 3, shade);
    panel(0, -2, w, h + 2, '#90563e');
    panel(0, -7, w, h, '#d19365');
    if (k === 'coffee') {
      panel(4, -17, 18, 19, slate);
      r(8, -10, 10, 10, ink);
      r(11, -5, 6, 5, cream);
      for (let i = 0; i < 3; i++) panel(26 + i * 6, -4, 6, 6, light);
    } else {
      for (const x of [10, 62]) {
        panel(x, 2, 20, 14, ink);
        r(x + 2, 4, 16, 9, glass);
        panel(x, 15, 20, 6, slate);
      }
      panel(40, 8, 14, 19, cream);
      r(43, 13, 8, 2, teal);
    }
  }
  c.restore();
}
