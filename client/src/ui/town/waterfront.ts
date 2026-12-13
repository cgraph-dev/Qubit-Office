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
    // Keep the entire silhouette clear of the boardwalks, even at peak bob.
    const view = c.getTransform();
    for (const [kind, cx, travel, y, rate, phase, scale, paint] of [
      ['tug', 614, 125, 744, 0.102, 0.6, 0.76, '#e95839'],
      ['sloop', 625, 118, 785, 0.077, 3.8, 0.77, '#135b79'],
      ['ferry', 1472, 69, 722, 0.083, -1, 1, '#218b96'],
      ['launch', 1425, 116, 780, 0.24, 1.8, 0.88, '#f1882b'],
      ['sloop', 1130, 100, 787, 0.095, 0.2, 0.68, '#a5364b'],
    ] as const) {
      const angle = t * rate + phase;
      const x = cx + travel * Math.sin(angle);
      if ((x + 80) * view.a + view.e < 0 || (x - 80) * view.a + view.e > c.canvas.width) continue;
      const speed = Math.abs(Math.cos(angle));
      const swell = Math.sin(t * 2.4 + phase);
      c.save();
      c.translate(x, y + swell * 1.2);
      c.scale(Math.cos(angle) < 0 ? -scale : scale, scale);
      // Scattered foam recedes toward the stern as each vessel slows to turn.
      const trail = kind === 'launch' ? 45 : kind === 'sloop' ? 23 : 32;
      for (let j = 0; j < 14; j++) {
        const age = (t * 0.96 + j / 14) % 1;
        const u = -17 - trail * speed * age;
        c.globalAlpha = speed * (1 - age);
        for (const d of [-1, 1]) {
          const v = 7 + d * (2 + 6 * age) + Math.sin(j * 3 + t * 5);
          r(u, v, 6, 1.6, '#77dedb');
          r(u, v, 3, 0.8, '#fffefa');
        }
        if (kind !== 'sloop') r(u - 6, 7 + Math.sin(j * 2 + t * 7), 5, 1.4, '#aef6ef');
      }
      c.globalAlpha = 1;
      r(-21, 7, 42, 4, '#07375888');
      for (let j = 0; j < 9; j++)
        r(-20 + j * 4.5, 11 + Math.sin(j * 2 + t * 4), 4, 1, j % 3 ? '#d5fffa77' : '#19416699');
      // Raked bow, painted strake and dark keel.
      for (let j = 0; j < 10; j++) {
        const u = -24 + Math.floor(j / 2);
        const w = 51 - Math.floor(j * 1.2) - Math.floor(j / 2);
        r(u, j, w, 1.1, ink);
        if (j < 8) r(u + 1, j, w - 2, 1.1, j < 2 ? pale : j === 6 ? sun : paint);
      }
      r(-24, -2, 51, 2, ink);
      r(-23, -2, 48, 1, '#e59b56');
      r(18, 7, 6 * speed, 1, '#cefbff');
      r(20, 5 + swell, 3 * speed, 1, '#fff');
      const cabin = (x: number, y: number, bays: number) => {
        const width = 4 + bays * 5;
        r(x, y, width, 9, ink);
        r(x + 1, y + 1, width - 2, 8, pale);
        r(x - 1, y - 1, width + 2, 2, ink);
        r(x, y - 1, width, 1, '#ffffff');
        for (let i = 0; i < bays; i++) {
          r(x + 3 + i * 5, y + 2, 3, 5, '#183d60');
          r(x + 3 + i * 5, y + 3, 3, 2, '#60c7dd');
        }
      };
      if (kind === 'sloop') {
        r(-2, -33, 2, 31, ink);
        r(-16, -5, 33, 2, '#874431');
        for (let j = 0; j < 25; j++) {
          const w = Math.round(j * 0.74 + Math.sin(j / 8) * (2 + swell));
          r(1, -30 + j, w + 1, 1.1, '#fff9df');
          r(w, -30 + j, 2, 1.1, '#f5bd77');
          r(-4 - w * 0.8, -30 + j, w * 0.8 + 1, 1.1, j % 10 < 4 ? paint : '#a9e3eb');
        }
        for (let j = 0; j < 8; j++) r(-3 - j, -33 + Math.sin(t * 5 - j * 0.6), 1.1, 4 - j * 0.4, sun);
      } else if (kind === 'launch') {
        r(-27, -3, 5, 10, ink);
        r(-26, -2, 3, 2, '#b9c9d6');
        r(-13, -5, 11, 3, '#d26c34');
        r(-7, -11, 5, 5, '#f6bc80');
        r(-8, -12, 8, 2, ink);
        for (let j = 0; j < 7; j++) {
          r(1 + j, -9 + j, 4, 1, ink);
          r(1 + j, -9 + j, 2, 1, '#80e5ee');
        }
        r(5, -4, 18, 2, pale);
      } else {
        const tug = kind === 'tug';
        cabin(tug ? -7 : -19, -11, tug ? 4 : 7);
        if (tug) {
          r(-18, -18, 7, 16, ink);
          r(-17, -15, 5, 10, paint);
          r(-19, -19, 9, 3, ink);
          for (const u of [-15, 0, 14]) {
            r(u, -1, 6, 7, ink);
            r(u + 2, 1, 2, 3, paint);
          }
          r(1, -19, 2, 7, ink);
          r(-2, -18, 8, 2, pale);
          r(1, -22, 2, 3, sun);
        } else {
          cabin(-8, -20, 3);
          r(-1, -26, 2, 6, ink);
          r(-5, -26, 10, 2, pale);
          r(-16, -19, 5, 7, '#c53f32');
          r(-17, -20, 7, 2, ink);
          for (let j = 0; j < 7; j++) r(-17 + j * 5, 3, 2, 2, ink);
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
    for (const x of [440, 964, 1268, 1580, 1964]) {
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
    const bounds = [
      -view.e / view.a,
      -view.f / view.d,
      c.canvas.width / view.a,
      c.canvas.height / view.d,
    ] as const;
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
