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

export function tools(c: C) {
  function box(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  }
  function oval(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fill();
  }
  function stroke(path: string, width: number, col: string) {
    c.strokeStyle = col;
    c.lineWidth = width;
    c.stroke(new Path2D(path));
  }
  return { box, oval, stroke };
}

// Painted once into the park cache. Keep the entrance centred on the
// north-south pedestrian route and the activity path clear at y=149.
export function parkGround(c: C) {
  const { box, oval, stroke } = tools(c);
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const trails =
    'M190 224V149H45Q14 149 14 112Q14 50 80 50H268Q368 50 368 99Q368 149 322 149H190 M190 149V50 M288 149V112';
  for (const [w, color] of [
    [23, '#497241'],
    [20, '#b98754'],
    [17, '#e6bf83'],
  ] as const)
    stroke(trails, w, color);
  c.setLineDash([2, 10]);
  stroke(trails, 2, '#fff1c088');
  c.setLineDash([]);
  const pond = new Path2D('M38 92Q46 60 92 70C138 54 175 76 160 105Q151 136 100 123C72 137 22 125 38 92Z');
  for (const [w, col] of [
    [10, '#4e8340'],
    [7, '#817957'],
    [4, '#8ee4bf'],
  ] as const) {
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke(pond);
  }
  const water = c.createLinearGradient(0, 70, 0, 129);
  water.addColorStop(0, '#247da3');
  water.addColorStop(1, '#48cac5');
  c.fillStyle = water;
  c.fill(pond);
  for (const [x, y] of [
    [51, 91],
    [59, 84],
    [129, 104],
    [115, 116],
    [72, 113],
  ]) {
    oval(x, y, 6, 3, '#1a6753');
    oval(x, y - 1, 5, 2, '#a4d340');
    box(x, y - 4, 4, 3, '#ff97c3');
    box(x + 1, y - 5, 2, 2, '#fffde4');
  }
  // Timber footbridge and lantern caps.
  for (let i = 0; i < 16; i++) {
    const y = 57 + i * 5;
    box(84, y, 22, 5, '#673e31');
    box(85, y, 20, 4, '#cd8c4c');
    box(85, y, 20, 1, '#ffd989');
  }
  for (const x of [81, 105]) {
    box(x, 51, 3, 83, '#503746');
    box(x, 51, 1, 81, '#fcaf61');
    for (const y of [53, 79, 106, 133]) {
      box(x - 1, y - 5, 5, 10, '#463044');
      box(x, y - 4, 3, 4, '#ffdd72');
      box(x - 1, y - 6, 5, 1, '#d58d55');
    }
  }
  // Octagonal bandstand with warm timber columns and a stepped copper roof.
  oval(286, 111, 51, 14, '#22364555');
  for (let i = 0; i < 4; i++) {
    box(250 + i * 2, 118 - i * 4, 72 - i * 4, 4, '#693e33');
    box(250 + i * 2, 118 - i * 4, 72 - i * 4, 1, '#eab16d');
  }
  box(257, 76, 58, 31, '#643941');
  for (let x = 258; x < 314; x += 4) box(x, 80, 3, 26, '#9b5335');
  for (const x of [255, 272, 298, 315]) {
    box(x, 76, 5, 35, '#51313f');
    box(x + 1, 76, 3, 33, '#faca7b');
    box(x + 1, 76, 1, 30, '#ffefbf');
  }
  for (let i = 0; i < 34; i++) {
    const w = 4 + Math.floor(i * 1.12);
    box(287 - w, 51 + i, w * 2, 1, i % 6 === 0 ? '#132c41' : '#175765');
    box(287 - w + 3, 51 + i, w - 3, 1, i % 6 === 0 ? '#145061' : '#339694');
    box(287 - w / 2, 51 + i, 2, 1, '#8bccc0');
  }
  box(245, 85, 84, 3, '#492d3f');
  box(247, 85, 80, 1, '#ffce78');
  oval(287, 49, 4, 5, '#ffd963');
  for (const x of [216, 329]) bed(c, x, 128, 26, 1);
  for (const x of [20, 90, 226, 311]) bed(c, x, 28, 44, 2);
  for (const x of [115, 222]) bed(c, x, 187, 39, 1);
  c.restore();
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
    r(0, 0, 384, 224, id === 'park' ? '#82ad59' : '#63aa58');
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
    if (id === 'park') parkGround(g);
    else {
      path(168, 0, 42, 224);
      path(0, 132, 384, 32);
      r(168, 130, 42, 36, '#efc88b');
    }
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
