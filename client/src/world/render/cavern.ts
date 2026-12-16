import type { FurnitureSprites } from '../../art/api';
type C = CanvasRenderingContext2D;

function rockArt(c: C) {
  function facet(color: string, ...points: number[]) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
  }
  function shard(x: number, y: number, h: number, purple = false) {
    const w = Math.ceil(h / 4);
    const [a, b, d] = purple ? ['#ffcdf9', '#bb74ec', '#583ea3'] : ['#bcfffa', '#49dbe2', '#3264ab'];
    facet(
      '#191834',
      x - w - 2,
      y + 2,
      x - w - 2,
      y - h + w,
      x,
      y - h - 3,
      x + w + 2,
      y - h + w,
      x + w + 2,
      y + 2,
    );
    facet(d, x - w, y, x - w, y - h + w, x, y - h, x + w, y - h + w, x + w, y);
    facet(b, x - w, y, x - w, y - h + w, x, y - h, x + 1, y - 3);
    facet(a, x - w, y - h + w, x, y - h, x + 1, y - h + w * 2);
    c.fillStyle = a;
    c.fillRect(x - w + 1, y - h + w, 2, h - w - 3);
  }
  function stone(x: number, y: number, w: number, h: number) {
    facet('#201d34', x - w, y, x - w + 2, y - h + 5, x - 3, y - h - 1, x + w - 2, y - h + 3, x + w, y);
    facet(
      '#504966',
      x - w + 2,
      y - 2,
      x - w + 4,
      y - h + 5,
      x - 3,
      y - h + 1,
      x + w - 4,
      y - h + 4,
      x + w - 2,
      y - 2,
    );
    facet('#857a96', x - w + 4, y - h + 5, x - 3, y - h + 1, x + w - 4, y - h + 4, x, y - h + 8);
    facet('#363049', x, y - h + 8, x + w - 4, y - h + 4, x + w - 2, y - 2, x - 3, y - 2);
  }
  return { facet, stone, shard };
}
export function cavernFloor(c: C, w: number, h: number, hall: boolean) {
  const { stone, shard } = rockArt(c);
  c.fillStyle = '#48435e';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 320; i++) {
    const x = (i * 67 + i * i * 3) % w,
      y = (i * 83 + Math.floor((i * i) / 7)) % h;
    c.fillStyle = i % 2 ? '#362f48' : '#635976';
    c.fillRect(x, y, 2 + (i % 6), 2);
  }
  if (hall) return;
  for (let i = 0; i < 16; i++) {
    const x = i * 16 + 8;
    if (i < 6 || i > 9) {
      stone(x, h, 13, 12 + ((i * 7) % 11));
      stone(x, 26, 15, 20 + (i % 6));
    }
    if (i === 1 || i === 14) {
      shard(x, 33, 23, i === 1);
      shard(x + 9, 36, 13);
    }
  }
  for (let y = 44; y < 175; y += 16) {
    stone(4, y, 10, 19);
    stone(w - 3, y, 10, 17);
  }
}
export function cavern(c: C, dungeon: boolean) {
  const { stone, shard, facet } = rockArt(c);
  c.fillStyle = '#1f1933';
  c.fillRect(0, 0, 192, 80);
  for (let i = 0; i < 12; i++) {
    stone(i * 16 + 8, 26 + ((i * 17) % 19), 16, 30 + ((i * 17) % 19));
    stone(i * 16 + 8, 80, 13, 12 + (i % 5));
  }
  if (dungeon) {
    for (let i = 0; i < 13; i++) {
      const a = (i * Math.PI) / 12;
      stone(96 + Math.cos(a) * 39, 65 - Math.sin(a) * 44, 8, 15);
    }
    for (let i = 0; i < 6; i++) {
      c.fillStyle = '#917e80';
      c.fillRect(73 + i * 9, 33, 3, 33);
    }
    for (const x of [36, 156]) {
      stone(x, 68, 16, 27);
      facet('#f66545', x - 8, 43, x, 12, x + 8, 43);
      facet('#ffe778', x - 5, 43, x, 25, x + 4, 43);
    }
  } else {
    for (const [x, h, col] of [
      [96, 70, '#29618a'],
      [89, 62, '#3895b3'],
      [80, 48, '#45babc'],
    ] as const) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, 55, h, 16, 0, 0, Math.PI * 2);
      c.fill();
    }
    for (const [x, h] of [
      [22, 37],
      [44, 54],
      [61, 25],
      [150, 35],
      [169, 50],
      [184, 18],
      [101, 26],
    ])
      shard(x, 61, h, x % 3 === 0);
  }
  for (let x = 6; x < 192; x += 15) stone(x, 80, 10, 10 + (x % 9));
}
export function cavernSprite(kind: string): FurnitureSprites {
  const canvas = document.createElement('canvas');
  const wide = kind.startsWith('department:');
  const small = kind === 'seat' || kind === 'crystal';
  const w = (canvas.width = wide ? 96 : small ? 20 : 48),
    h = (canvas.height = wide ? 58 : small ? 30 : 37);
  const c = canvas.getContext('2d')!,
    { stone, shard, facet } = rockArt(c);
  if (small) {
    if (kind === 'crystal') shard(9, 27, 23);
    stone(10, 30, 10, 12);
  } else {
    c.scale(w / 96, h / 58);
    if (kind.endsWith('water') || kind.endsWith('fish')) {
      c.fillStyle = '#3294af';
      c.beginPath();
      c.ellipse(48, 38, 44, 16, 0, 0, Math.PI * 2);
      c.fill();
      for (let x = 4; x < 90; x += 14) stone(x, 31, 11, 22 + (x % 9));
      for (let x = 35; x < 62; x += 4) {
        c.fillStyle = x % 3 ? '#5adcee' : '#d2fffa';
        c.fillRect(x, 9, 4, 30 + (x % 5));
      }
    } else if (kind.endsWith('guard') || kind.endsWith('books')) {
      for (let x = 2; x < 96; x += 15) stone(x, 23, 11, 22);
      c.fillStyle = '#252035';
      c.fillRect(10, 18, 76, 34);
      for (let x = 14; x < 90; x += 10) {
        c.fillStyle = '#87889d';
        c.fillRect(x, 15, 4, 36);
        c.fillStyle = '#c1bbbf';
        c.fillRect(x, 15, 1, 36);
      }
      for (const x of [7, 79]) {
        c.fillStyle = '#87424a';
        c.fillRect(x, 9, 10, 26);
        facet('#efb353', x, 18, x + 5, 10, x + 10, 18, x + 5, 25);
      }
    } else if (kind.endsWith('vault') || kind.endsWith('gold')) {
      for (const x of [5, 51]) {
        c.fillStyle = '#1f1933';
        c.fillRect(x, 15, 39, 35);
        c.fillStyle = '#94472f';
        c.fillRect(x + 2, 17, 35, 29);
        c.fillStyle = '#f4bb54';
        c.fillRect(x + 2, 27, 35, 4);
        for (const u of [5, 28]) c.fillRect(x + u, 16, 5, 30);
        c.fillStyle = '#3c2330';
        c.fillRect(x + 15, 26, 10, 10);
        c.fillStyle = '#ffe190';
        c.fillRect(x + 17, 28, 6, 6);
      }
    } else if (kind.endsWith('shrine') || kind.endsWith('candles')) {
      for (let i = 0; i < 9; i++) {
        const a = (i * Math.PI) / 8;
        stone(48 + Math.cos(a) * 32, 46 - Math.sin(a) * 30, 9, 16);
      }
      shard(48, 47, 26, true);
      for (const x of [19, 74]) {
        c.fillStyle = '#ffda8b';
        c.fillRect(x, 32, 5, 14);
        facet('#f18e39', x - 1, 31, x + 3, 22, x + 6, 31);
      }
    } else if (kind.endsWith('camp')) {
      facet('#241e36', 3, 49, 32, 5, 71, 5, 93, 49);
      facet('#b46433', 32, 7, 70, 7, 90, 47, 56, 47);
      facet('#f8bc54', 6, 47, 32, 7, 56, 47);
      facet('#312839', 19, 47, 32, 20, 43, 47);
    } else if (kind.endsWith('tools') || kind.endsWith('supply')) {
      for (let i = 0; i < 3; i++) {
        c.fillStyle = '#644338';
        c.fillRect(i * 32 + 4, 17, 25, 30);
        c.fillStyle = '#d58d49';
        c.fillRect(i * 32 + 6, 21, 21, 18);
        c.fillStyle = '#805038';
        for (const dx of [9, 21]) c.fillRect(i * 32 + dx, 18, 3, 26);
        c.fillStyle = '#e2d8ab';
        c.fillRect(i * 32 + 14, 21, 5, 6);
        c.fillStyle = '#3d3442';
        c.fillRect(i * 32 + 4, 18, 25, 3);
      }
      c.fillStyle = '#c9b894';
      c.fillRect(2, 46, 92, 3);
    } else {
      for (let x = 12; x < 90; x += 17) shard(x, 48, 20 + (x % 25), x % 2 === 0);
    }
    for (let x = 9; x < 96; x += 15) stone(x, 58, 9, 11 + (x % 6));
  }
  return { base: { canvas, ax: w / 2, ay: h } };
}
