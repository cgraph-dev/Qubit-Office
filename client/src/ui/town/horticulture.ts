// Foot anchors are shared with the walk grid. Static landscape work is baked once.
type C = CanvasRenderingContext2D;
function brush(c: C) {
  return (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
}
export function turf(c: C, x: number, y: number, w: number, h: number) {
  const r = brush(c);
  let seed = 1 + Math.abs(x * 127 + y * 43 + w * 331 + h);
  const next = (n: number) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  for (let i = 0; i < (w * h) / 32; i++) {
    const a = x + next(w - 5),
      b = y + next(h - 4);
    r(a, b + 2, 5, 1, '#224e4730');
    r(a + 1, b + 1, 1, 2, '#478545');
    r(a + 2, b + next(2), 1, 2, '#add970');
    r(a + 3, b + 1, 1, 1, '#8dc659');
    if (!next(10)) {
      r(a + 1, b, 3, 1, '#fff5ce');
      r(a + 2, b, 1, 1, '#fda33e');
    }
  }
}
export function seat(c: C, x: number, y: number) {
  const r = brush(c);
  r(x - 15, y - 2, 31, 3, '#30213755');
  for (const a of [x - 13, x + 10]) {
    r(a, y - 16, 3, 16, '#292c42');
    r(a + 1, y - 15, 1, 14, '#718191');
  }
  for (const b of [y - 16, y - 12, y - 7, y - 5]) {
    r(x - 15, b, 30, 4, '#483041');
    r(x - 14, b, 28, 2, '#bc6740');
    r(x - 14, b, 28, 1, '#ffc47b');
    for (const a of [x - 12, x + 11]) r(a, b + 1, 1, 1, '#4e3843');
  }
  for (const a of [x - 15, x + 12]) {
    r(a, y - 9, 3, 6, '#32384a');
    r(a, y - 9, 3, 1, '#a4a8ae');
  }
}
export function bed(c: C, x: number, y: number, w: number, kind = 0) {
  const r = brush(c);
  r(x + 2, y - 3, w, 4, '#30203750');
  r(x, y - 11, w, 11, '#443440');
  r(x + 1, y - 10, w - 2, 9, '#b56345');
  r(x + 1, y - 10, w - 2, 5, '#583829');
  r(x, y - 6, w, 2, '#f0ad70');
  for (let a = x + 2; a < x + w - 2; a += 10) {
    r(a, y - 4, 1, 3, '#753c38');
    r(a + 1, y - 3, 1, 1, '#ffc789');
  }
  const colors = ['#ff6875', '#ffbd36', '#b790ff', '#fffde3'];
  for (let i = 0; i < Math.floor((w - 2) / 6); i++) {
    const a = x + 4 + i * 6,
      b = y - 8;
    for (const d of [-1, 1]) {
      r(a + d * 2 - 2, b - 3, 4, 4, '#235845');
      r(a + d * 2 - 1, b - 4, 3, 3, '#519639');
      r(a + d * 2 - 1, b - 4, 2, 1, '#a2d755');
    }
    const top = b - 4 - ((i * 7 + kind) % 4);
    r(a, top, 1, b - top, '#34753c');
    const col = colors[(kind + (i % 4 === 0 ? 3 : 0)) % 4];
    r(a - 2, top - 1, 5, 3, '#6a394a');
    r(a - 2, top - 2, 5, 3, col);
    r(a - 1, top - 3, 3, 5, col);
    r(a - 1, top - 3, 2, 1, '#fff2e3');
    r(a, top - 1, 1, 2, '#ffec73');
  }
}

const cache = new Map<string, HTMLCanvasElement>();
export function grounds(c: C, id: string) {
  let sheet = cache.get(id);
  if (!sheet) {
    sheet = document.createElement('canvas');
    sheet.width = 384;
    sheet.height = 224;
    const g = sheet.getContext('2d')!,
      r = brush(g);
    r(0, 0, 384, 224, '#63aa58');
    turf(g, 0, 0, 384, 224);
    const path = (x: number, y: number, w: number, h: number) => {
      r(x - 2, y - 2, w + 4, h + 4, '#497441');
      r(x - 1, y - 1, w + 2, h + 2, '#af8054');
      r(x, y, w, h, '#dbaf74');
      for (let j = 0; j < h - 1; j += 6)
        for (let i = 0; i < w - 1; i += 9) {
          r(x + i, y + j, Math.min(w - i, 8), Math.min(h - j, 5), (i + j) % 4 ? '#efc88b' : '#eec18a');
        }
    };
    path(168, 0, 42, 224);
    path(0, 132, 384, 32);
    r(168, 130, 42, 36, '#efc88b');
    if (id === 'garden') {
      path(15, 35, 136, 9);
      path(15, 43, 9, 90);
      path(142, 43, 9, 90);
      path(78, 43, 10, 90);
      for (const x of [30, 94])
        for (let j = 0; j < 3; j++) bed(g, x, 67 + 27 * j, 42, (j + (x === 30 ? 0 : 1)) % 4);
      // A circular lily pool set into a stone apron.
      for (const [radius, color] of [
        [48, '#396745'],
        [46, '#b58759'],
        [44, '#efd5a2'],
        [38, '#544754'],
        [36, '#f9e3b6'],
        [33, '#35647a'],
        [31, '#348c9d'],
        [27, '#53bfbd'],
      ] as const) {
        g.fillStyle = color;
        g.beginPath();
        g.ellipse(289, 80, radius, radius * 0.79, 0, 0, Math.PI * 2);
        g.fill();
      }
      for (const [x, y] of [
        [267, 82],
        [307, 71],
        [295, 96],
      ]) {
        r(x - 5, y, 10, 4, '#27635c');
        r(x - 4, y - 1, 8, 4, '#8cc650');
        r(x - 2, y - 3, 4, 3, '#ffc4db');
      }
      for (const x of [224, 352]) for (const y of [59, 83, 107]) bed(g, x, y, 17, 2);
      for (const x of [115, 227]) bed(g, x, 192, 37, 0);
    }
    cache.set(id, sheet);
  }
  c.drawImage(sheet, 0, 0);
}
