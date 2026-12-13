import { propSprite } from '../../world/render/props';
type C = CanvasRenderingContext2D;
const ink = '#192a49',
  pale = '#fff4d1',
  sun = '#ffbe49';
function pen(c: C) {
  return (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
}
export function tide(c: C, w: number, h: number, t: number) {
  const r = pen(c);
  for (let y = 0; y < h; y += 8) {
    const drift = Math.sin(t * 1.6 + y * 0.15) * 3;
    for (let x = -15 + (y % 16 ? 8 : 0); x < w; x += 16) {
      const a = x + drift,
        b = y + 1.5 * Math.sin(t * 2 + x * 0.14);
      r(a, b, 8, 1, '#93ffed55');
      r(a + 7, b + 1, 3, 1, '#93ffed50');
      r(a + 10, b + 2, 5, 1, '#93ffed45');
      r(a + 3, b + 3, 8, 2, '#04479024');
      if (Math.cos(0.4 * x + y + t * 3) > 0.91) r(a, b, 5, 1.3, '#ecffffbf');
    }
  }
}
export function dock(c: C) {
  const r = pen(c);
  for (let i = 0; i < 3; i++) {
    const x = 42 + i * 77;
    r(x - 3, 688, 70, 51, ink);
    r(x, 690, 64, 46, '#9b6148');
    for (let j = 0; j < 3; j++) {
      r(x + 4 + j * 20, 700, 17, 32, ink);
      for (let k = 0; k < 8; k++) r(x + 5 + j * 20, 701 + k * 3, 15, 2, k < 2 ? '#ffcd6a' : '#777f97');
    }
    for (let j = 0; j < 21; j++) {
      r(x - 5 + j * 0.5, 670 + j, 74 - j, 2, ink);
      r(x - 3 + j * 0.5, 669 + j, 70 - j, 1.4, j % 4 ? '#536381' : '#8fa2b8');
    }
    for (let j = 0; j < 5; j++) r(x + 4 + j * 12, 673, 8, 9, ink);
  }
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 26,
      y = 742 + (i % 2) * 4;
    r(x, y, 25, 11, ink);
    r(x + 1, y + 1, 23, 9, ['#d45033', '#2e8291', '#ffb33a', '#4373b4'][i % 4]);
    for (let j = 0; j < 7; j++) r(x + 2 + j * 3, y + 1, 1, 9, '#17192c48');
  }
  for (const x of [25, 286]) {
    r(x - 7, 679, 14, 76, ink);
    r(x - 4, 681, 8, 72, sun);
    for (let j = 0; j < 12; j++) r(x - 4, 686 + j * 5, 8, 2, '#955031');
    r(x - 12, 669, 65, 11, ink);
    r(x - 11, 670, 63, 8, sun);
    for (let j = 0; j < 10; j++) r(x - 10 + j * 6, 671, 4, 5, '#80543c');
    r(x + 43, 680, 1, 34, ink);
    r(x + 39, 712, 9, 5, sun);
    r(x - 7, 678, 19, 15, ink);
    r(x - 5, 680, 15, 8, '#8de3e5');
  }
}
export function sea(c: C, t: number) {
  const r = pen(c);
  if (c.getTransform().f + c.getTransform().d * 630 < c.canvas.height) {
    for (const [x, y, dir, kind] of [
      [581 + 104 * Math.sin(t * 0.14), 746, Math.cos(t * 0.14), 2],
      [675 + 140 * Math.sin(t * 0.1), 787, Math.cos(t * 0.1), 1],
      [472, 699, 1, 1],
      [794, 704, -1, 0],
      [1310, 755, -1, 2],
    ]) {
      c.save();
      c.translate(x, y + Math.sin(t * 2 + x * 0.03) * 1.5);
      c.scale(Math.sign(dir), 1);
      for (let j = 0; j < 12; j++)
        for (const d of [-1, 1]) r(-18 - j * 2, 4 + d * j * 0.5 + Math.sin(t * 4 + j), 3, 1, '#ddffffb0');
      for (let j = 0; j < 10; j++)
        r(-23 + j * 0.5, j, 49 - 1.6 * j, 1.2, j < 2 ? pale : j < 6 ? '#dc5439' : ink);
      if (kind === 2) {
        // Stepped flybridge, teak deck, radar, pennant and reflected running lights.
        for (let i = 0; i < 8; i++) {
          r(-27 + i, i, 57 - 2 * i, 1.1, i < 5 ? '#f5f6ea' : '#1d4568');
          r(-20 + i * 5, 12 + Math.sin(i + t * 3), 4, 1, '#eafcff88');
        }
        r(-26, -2, 53, 2, '#c58a56');
        r(-17, -10, 31, 8, '#ebf8ff');
        r(-10, -15, 17, 6, '#d4efff');
        for (let i = 0; i < 7; i++) r(-14 + i * 4, -9, 3, 5, '#244465');
        for (let i = 0; i < 5; i++) r(-15 + i * 7, 2, 3, 2, '#396283');
        r(-11, -16, 20, 2, pale);
        r(-4, -23, 1, 8, ink);
        r(-7, -23, 7, 2, pale);
        r(-22, -12, 1, 10, ink);
        r(-29, -12 + Math.sin(t * 4), 7, 4, '#fa6656');
      } else if (kind) {
        r(-16, -11, 32, 11, ink);
        r(-15, -10, 30, 9, pale);
        r(-9, -17, 16, 6, pale);
        r(-5, -22, 5, 6, ink);
        for (let j = 0; j < 5; j++) r(-13 + j * 6, -8, 4, 5, '#235689');
      } else {
        r(-9, -35 + Math.sin(t * 4), 9, 3, '#ffb444');
        r(-1, -33, 2, 33, ink);
        for (let j = 0; j < 25; j++) {
          r(2, -30 + j, j * 0.71 + 1, 1.2, pale);
          r(-3 - j * 0.57, -29 + j, j * 0.57, 1.2, j % 9 < 3 ? '#49adcc' : '#ecfbff');
        }
      }
      c.restore();
    }
    for (let j = 0; j < 7; j++) {
      const x = 359 + ((j * 101 + t * 13) % 540),
        y = 737 + Math.sin(t + j) * 8;
      for (const side of [-1, 1])
        for (let i = 0; i < 6; i++)
          r(x + side * i, y - Math.sin(i * 0.48) * 2 + i * Math.sin(t * 5 + j) * 0.58, 1.4, 1.8, pale);
      r(x, y, 3, 1, sun);
    }
    for (const x of [338, 566, 741, 835]) {
      const y = 764 + 2 * Math.sin(t * 2 + x);
      r(x - 7, y + 3, 14, 2, '#8de1e0');
      r(x - 4, y - 4, 8, 7, ink);
      r(x - 3, y - 4, 6, 6, '#db4547');
      r(x - 2, y - 7, 4, 4, pale);
      r(x - 1, y - 10, 2, 3, sun);
    }
  }
  for (let i = 0; i < 15; i++) {
    const x = 532 + Math.cos(i * 2.1) * 12,
      y = 332 + Math.sin(i * 2.1) * 7,
      f = (t * 1.4 + i / 15) % 1;
    r(532 + (x - 532) * f, 326 + (y - 326) * f - 17 * Math.sin(f * Math.PI), 2, 3, '#cdffff');
  }
  for (let j = 0; j < 9; j++)
    r(40 + ((j * 7) % 21), 215 + ((j * 9) % 25) + 2 * Math.sin(t * 2 + j), 5, 1, '#96e9f4');
  for (let j = 0; j < 42; j++)
    r(83 + Math.sin(j * 17) * 11, 48 + ((j * 13 + t * 47) % 27), 2, 7, j % 2 ? '#acf8ff' : '#55cbea');
}
// Fixed scenery outside the playable city. Paint only on camera changes.
export function outskirts(c: C, left: number, top: number, w: number, h: number) {
  const W = c.canvas.width,
    H = c.canvas.height;
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b547d');
  g.addColorStop(0.68, '#0c86ac');
  g.addColorStop(1, '#0a5188');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  if (left <= 0 && top <= 0) return;
  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.rect(left, top, w, h);
  c.clip('evenodd');
  tide(c, W, H, 0);
  const k = w / 1200;
  c.translate(left, top);
  c.scale(k, k);
  const tree = (x: number, y: number, d: number) => {
    const seed = Math.round(Math.abs(x + y));
    const p = propSprite({ kind: seed % 4 ? 'pine' : 'tree', x, y, seed: seed % 8 });
    const size = d * 0.84;
    c.drawImage(p.canvas, x - p.ax * size, y - p.ay * size, p.canvas.width * size, p.canvas.height * size);
  };
  for (const side of [-1, 1]) {
    c.save();
    if (side === 1) {
      c.translate(1200, 0);
      c.scale(-1, 1);
    }
    const ridge = new Path2D(
      'M0 -75H-185L-192 42Q-105 60 -124 182T-67 347Q-33 392 -137 453T-171 655Q-150 710 -70 691L-32 754H0Z',
    );
    for (const [size, col] of [
      [48, '#45b9bc'],
      [32, '#8de1cf'],
      [26, ink],
      [23, '#785858'],
      [15, '#af9871'],
      [9, '#354f38'],
    ] as const) {
      c.lineWidth = size;
      c.strokeStyle = col;
      c.stroke(ridge);
    }
    c.fillStyle = side === 1 ? '#50884c' : '#38734a';
    c.fill(ridge);
    for (let y = -55; y < 745; y += 9)
      for (let x = -189; x < -4; x += 10) {
        const u = x + 6 * Math.sin(x * 5 + y),
          v = y + 5 * Math.sin(x + y * 5);
        if (c.isPointInPath(ridge, left + k * (side === 1 ? 1200 - u : u), top + k * v))
          tree(u, v, 0.7 + Math.sin(x * y + 1) * 0.26);
      }
    c.restore();
  }
  for (let j = 0; j < 12; j++) {
    const x = (j * 361) % 1200,
      y = 826 + ((j * 74) % 280);
    for (const [s, col] of [
      [52, '#2287aa'],
      [46, '#69ccbd'],
      [42, '#e1bc74'],
      [36, '#719348'],
    ] as const) {
      c.beginPath();
      c.ellipse(x, y, s, s * 0.57, 0, 0, 7);
      c.fillStyle = col;
      c.fill();
    }
    for (let v = -25; v <= 25; v += 10) tree(x + v, y + 7 * Math.sin(v), 1);
  }
  c.restore();
}

// One continuous tide below the transparent coast, piers and outdoor actors.
export function ocean() {
  const tiles = Array.from({ length: 16 }, (_, frame) => {
    const tile = document.createElement('canvas');
    tile.width = 128;
    tile.height = 64;
    const g = tile.getContext('2d')!;
    const phase = (frame * Math.PI) / 8;
    for (let j = -1; j <= 8; j++)
      for (let i = -1; i <= 8; i++) {
        const x = i * 16 + (j % 2 ? 8 : 0) + 2 * Math.sin(phase + (j * Math.PI) / 4);
        const y = j * 8 + Math.sin(phase + (i * Math.PI) / 2);
        const bright = Math.cos(phase + ((i + j * 3) * Math.PI) / 4);
        g.fillStyle = '#0759a232';
        g.fillRect(x, y + 1, 11, 4);
        g.strokeStyle = bright > 0.9 ? '#b7fff8b0' : '#89f7ef57';
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 5, y - 2);
        g.lineTo(x + 11, y);
        g.lineTo(x + 13, y + 3);
        g.stroke();
        if (bright > 0.5) {
          g.fillStyle = '#ebffff90';
          g.fillRect(x + 2, y - 2, 4, 1);
        }
      }
    return tile;
  });
  const patterns: CanvasPattern[] = [];
  return (c: C, t: number) => {
    const f = Math.floor(t * 7) % tiles.length;
    const g = c.createLinearGradient(0, 633, 0, 800);
    g.addColorStop(0, '#31c8c0');
    g.addColorStop(0.42, '#0e99c7');
    g.addColorStop(1, '#095caa');
    c.fillStyle = g;
    const view = c.getTransform();
    const bounds = [-view.e / view.a, -view.f / view.d, c.canvas.width / view.a, c.canvas.height / view.d] as const;
    c.fillRect(...bounds);
    c.fillStyle = patterns[f] ??= c.createPattern(tiles[f], 'repeat')!;
    c.fillRect(...bounds);
  };
}

export function pier(c: C, x: number, y: number, endX: number, endY: number) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(endY - y, endX - x));
  const len = Math.hypot(endX - x, endY - y);
  const r = pen(c);
  r(-5, -6, len + 12, 14, '#142d4688');
  r(-5, -6, len + 10, 12, ink);
  for (let i = -4; i < len + 4; i += 4) {
    r(i, -5, 3.8, 10, i % 8 ? '#ba7543' : '#c38755');
    r(i, -5, 1, 10, '#edbb77');
    r(i + 2, -4, 0.7, 8, '#955834');
  }
  for (let i = 0; i <= len; i += 16)
    for (const k of [-6, 6]) {
      r(i - 1.5, k - 1.5, 3, 3, ink);
      r(i - 1, k - 1, 2, 2, '#ffd891');
    }
  c.restore();
}
