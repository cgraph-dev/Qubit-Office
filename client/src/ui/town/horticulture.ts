import { crown, ledge } from './roofForms';
import { gardenSeats, runningTrail } from './gardenPaths';
import { mulberry32 } from '../../../../shared/hash';
// Foot anchors are shared with the walk grid. Static landscape work is baked once.
type C = CanvasRenderingContext2D;
function brush(c: C) {
  return (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
}
// Paint a seamless transparent meadow once. Tile-sized calls at HQ sample the
// same world coordinates as their neighbours, so the tufts cross tile seams.
let meadow: CanvasPattern | null = null;
function meadowPattern() {
  const size = 256;
  const tile = document.createElement('canvas');
  tile.width = tile.height = size;
  const g = tile.getContext('2d')!;
  let seed = 227;
  const next = (n: number) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  function r(x: number, y: number, w: number, h: number, color: string) {
    g.fillStyle = color;
    const a = (x + size) % size,
      b = (y + size) % size;
    g.fillRect(a, b, w, h);
    if (a + w > size) g.fillRect(a - size, b, w, h);
    if (b + h > size) g.fillRect(a, b - size, w, h);
    if (a + w > size && b + h > size) g.fillRect(a - size, b - size, w, h);
  }
  // Step the contours of shaded hollows and sunlit patches.
  for (let i = 0; i < 145; i++) {
    const x = next(size),
      y = next(size),
      span = 5 + next(17);
    const color = next(2) ? '#1b614b23' : '#f8db5a21';
    for (let j = -2; j <= 2; j++) {
      const width = Math.floor(span * (1 - 0.13 * j * j));
      r(x - width + next(4), y + j * 3, 2 * width, 3, color);
    }
  }
  for (let i = 0; i < 1760; i++) {
    const a = next(size),
      b = next(size);
    if (next(3)) {
      r(a, b, 2 + next(3), 1, next(2) ? '#163d4338' : '#dcf78d60');
      if (!next(3)) r(a + 3, b - 2, 1, 1, '#e7f57d9c');
      continue;
    }
    const tip = next(2) ? '#add970' : '#91c55c';
    r(a - 1, b + 2, 6, 1, '#224e4745');
    r(a, b, 1, 2, '#417946');
    r(a + 1, b + 1, 3, 2, '#4d8c49');
    r(a + 2, b - next(2), 1, 2, tip);
    r(a + 4, b, 1, 1, tip);
  }
  for (let i = 0; i < 37; i++) {
    const x = next(size),
      y = next(size);
    const petals = ['#fff8de', '#ffe363', '#f4adc2', '#d2bcfe'][next(4)];
    for (let j = 0; j < 3; j++) {
      const a = x + j * 4,
        b = y + next(5);
      r(a - 1, b + 2, 3, 1, '#39764b');
      r(a, b - 1, 1, 3, petals);
      r(a - 1, b, 3, 1, petals);
      r(a, b, 1, 1, '#f99945');
    }
  }
  // Scattered seed heads and bent blades along the sunlit edges of grass clumps.
  for (let i = 0; i < 95; i++) {
    const x = next(size), y = next(size);
    r(x - 3, y, 8, 2, '#234a4936');
    for (let j = -1; j <= 1; j++) {
      const h = 2 + next(3), a = x + j * 2;
      r(a, y - h + 1, 1, h, '#326939a6');
      r(a + j, y - h, 1, 2, '#bdde72b3');
      if (i % 7 === 0) r(a + j, y - h - 1, 1, 2, '#ffdf91');
    }
  }
  return g.createPattern(tile, 'repeat')!;
}

export function turf(c: C, x: number, y: number, w: number, h: number) {
  meadow ??= meadowPattern();
  c.fillStyle = meadow;
  c.fillRect(x, y, w, h);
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
// These boxes also sit in the moving depth queue in front of HQ.
const planters = new Map<string, HTMLCanvasElement>();
export function bed(c: C, x: number, y: number, w: number, kind = 0) {
  const key = w + '/' + kind;
  let tile = planters.get(key);
  if (!tile) {
    tile = document.createElement('canvas');
    tile.width = w;
    tile.height = 18;
    plant(tile.getContext('2d')!, w, kind);
    planters.set(key, tile);
  }
  c.fillStyle = '#25244138';
  c.fillRect(x + 2, y - 4, w, 6);
  c.drawImage(tile, x, y - 18);
}

function plant(c: C, w: number, kind: number) {
  const r = brush(c);
  const dark = '#203f3c';
  // Recessed soil, copper corners, tongue-and-groove boards and a bevelled lip.
  r(0, 7, w, 11, '#453040');
  r(1, 8, w - 2, 4, '#744236');
  r(1, 13, w - 2, 4, '#983f33');
  for (let a = 1; a < w - 2; a += 8) {
    r(a, 14, Math.min(7, w - 1 - a), 3, '#c56c42');
    r(a, 14, Math.min(7, w - 1 - a), 1, '#eb9655');
    r(a + 1, 16, Math.min(3, w - 2 - a), 1, '#a3513c');
  }
  r(0, 12, w, 1, '#ffce80');
  for (const x of [1, w - 4]) {
    r(x, 12, 3, 5, '#753936');
    r(x, 12, 2, 4, '#db8642');
    r(x, 13, 1, 1, '#fff0a0');
  }
  if (kind % 2) {
    r(4, 13, w - 8, 4, '#244458');
    r(4, 13, w - 8, 1, '#5cc6bb');
    for (let j = 5; j < w - 6; j += 5) {
      r(j, 15, 3, 1, '#419795');
      r(j + 1, 14, 1, 2, '#ffdf93');
    }
  }
  const topiary = w >= 48;
  if (topiary) {
    // Paired clipped bay trees flank the long boxes.
    for (const x of [6, w - 7]) {
      r(x - 1, 5, 3, 7, '#573534');
      r(x, 6, 1, 5, '#d99454');
      r(x - 4, 1, 9, 7, dark);
      r(x - 5, 3, 11, 4, dark);
      r(x - 2, 0, 5, 9, dark);
      r(x - 4, 3, 8, 4, '#277448');
      r(x - 3, 1, 6, 4, '#5da840');
      r(x - 4, 3, 4, 2, '#83bd3e');
      r(x - 2, 1, 3, 1, '#cbe063');
      r(x + 1, 4, 2, 1, '#a4d758');
      r(x - 2, 6, 1, 1, '#8dc44d');
    }
  }
  const margin = topiary ? 10 : 1;
  const colors = [
    ['#bf3556', '#ff6671', '#ffb0ac'],
    ['#d3682f', '#ffb32a', '#fff2a1'],
    ['#78498f', '#bb81fa', '#edbeff'],
    ['#cc9991', '#ffeac5', '#ffffff'],
  ];
  const count = Math.floor((w - margin * 2) / 6);
  for (let i = 0; i < count; i++) {
    const x = margin + Math.floor(((i + 0.5) * (w - margin * 2)) / count);
    const y = 4 + ((i * 7 + kind) % 4);
    r(x - 3, 8, 7, 4, dark);
    r(x, y, 1, 11 - y, '#54983d');
    for (const dir of [-1, 1]) {
      const a = x + dir * 2;
      const b = 8 + ((i + dir + 1) % 3);
      r(a - 1, b - 1, 3, 2, '#348646');
      r(a - 1, b - 1, 2, 1, '#a6d74f');
      r(a - dir, b, 1, 1, '#68bd43');
    }
    const [shade, petal, light] = colors[(kind + (i % 3 === 1 ? 1 : 0)) % 4];
    r(x - 2, y, 5, 2, shade);
    r(x - 1, y + 2, 3, 1, shade);
    r(x - 2, y - 1, 5, 2, petal);
    r(x - 1, y - 2, 3, 4, petal);
    r(x - 1, y - 2, 2, 1, light);
    r(x - 2, y - 1, 1, 1, light);
    r(x, y, 1, 1, '#ffe85e');
    if (i % 2) {
      r(x + 2, 10, 1, 4, dark);
      r(x + 2, 11, 2, 1, '#6fba46');
      r(x + 1, 13, 2, 1, '#71a347');
      r(x + 1, 14, 1, 2, dark);
      r(x - 1, 13, 2, 2, '#469455');
      r(x - 1, 13, 1, 1, '#c6ee7d');
      r(x + 2, 15, 2, 1, '#a3cf56');
    }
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

// A copper bandstand seen from the garden gate. Work in scanlines so the
// ribs meet the same stepped eaves at both scene and street zoom.
function bandstand(c: C) {
  const { box, oval } = tools(c);
  const wood = '#4c2b3c', brass = '#ffc673', ink = '#142d42';
  c.save();
  c.translate(288, 0);
  oval(3, 113, 56, 13, '#22364555');
  // Raised octagonal stage, inset stair treads and slatted balustrades.
  for (let j = 0; j < 17; j++) {
    const w = 43 - Math.max(j - 8, 8 - j) * 2;
    box(-w, 94 + j, 2*w, 5, wood);
    box(1-w, 94 + j, 2*w-2, 1, j % 4 === 3 ? '#96523b' : '#cb8051');
  }
  for (let i = 0; i < 4; i++) {
    const w = 14 + i * 2;
    box(-w, 108 + i * 4, 2*w, 4, wood);
    box(1-w, 108 + i * 4, 2*w-2, 3, '#ad6043');
    box(1-w, 108 + i * 4, 2*w-2, 1, '#ffdc91');
  }
  for (const dir of [-1, 1]) {
    c.save();
    c.scale(dir, 1);
    box(13, 89, 26, 13, wood);
    for (let x = 14; x < 38; x += 4) box(x, 90, 2, 11, '#d78747');
    box(12, 88, 27, 2, brass);
    ledge(c, 12, 103, 27, 4, '#a74634', brass);
    for (const [x, base] of [[35, 101], [16, 110]]) {
      box(x-3, 67, 6, base-67, wood);
      box(x-2, 68, 4, base-69, '#c57443');
      box(x-2, 74, 2, base-77, '#ffe4a3');
      for (const y of [74, base - 5]) {
        box(x-4, y, 8, 5, wood);
        box(x-3, y+1, 6, 2, brass);
      }
    }
    for (let j = 0; j < 8; j++) box(16+j, 82-j, 3, 3, '#924433');
    c.restore();
  }

  // The roof flares out at the corners, with alternating light and shade
  // on the four visible facets and narrow seams between shingle courses.
  for (let i = 0; i < 43; i++) {
    const w = 8 + Math.floor(i * .6 + i*i * .012);
    const seam = i % 7 === 6;
    const edge = Math.floor(w * .47);
    const y = 31+i;
    box(-w-1, y, w*2+2, 2, ink);
    box(-w, y, w-edge, 1, seam ? '#15606c' : '#4fb4a3');
    box(-edge, y, edge, 1, seam ? '#125261' : '#288d87');
    box(0, y, edge, 1, seam ? '#143e53' : '#1a6d74');
    box(edge, y, w-edge, 1, seam ? '#122e49' : '#145166');
    for (const x of [-edge, 0, edge]) {
      box(x-1, y, 3, 1, ink);
      box(x-1, y, 1, 1, x < 0 ? '#fff1aa' : '#efa857');
    }
    for (const d of [-1, 1]) box((w-1)*d, y, 2, 1, brass);
  }
  for (let x = -54; x <= 54; x++) {
    const y = 73 - Math.floor(7 * (Math.abs(x)/54)**4);
    box(x, y, 1, 7, ink);
    box(x, y+1, 1, 2, brass);
    box(x, y+4, 1, 2, '#ae5842');
    if (x % 5 === 0) box(x, y+5, 1, 3, '#ffe598');
  }
  // Lanterns hang from the outer rafters on both sides of the steps.
  for (const x of [-27,27]) {
    box(x-1,78,2,6,ink);
    oval(x,85,5,7,ink);
    oval(x,85,4,6,'#df5035');
    oval(x-1,85,2,5,'#ffb647');
    box(x-2,91,4,2,brass);
  }
  // Open lantern and gilded spire above the ridge.
  box(-10, 23, 20, 12, ink);
  for (const x of [-7, -2, 3]) box(x, 25, 4, 7, '#ffbb57');
  crown(c, -14, 12, 28, 11, '#388d82', brass);
  box(-14, 23, 28, 2, brass);
  box(-1, 5, 2, 10, wood);
  oval(0, 10, 4, 4, ink);
  oval(0, 10, 3, 3, '#ed9440');
  box(-2, 8, 3, 2, '#fff7b4');
  c.restore();
}

// Painted once into the park cache. Keep the entrance centred on the
// north-south pedestrian route and the activity path clear at y=149.
export function parkGround(c: C) {
  const { box, oval, stroke } = tools(c);
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const trails = runningTrail + ' M190 224V50 M288 149V112';
  for (const [w, color] of [
    [23, '#497241'],
    [20, '#b98754'],
    [17, '#e6bf83'],
  ] as const)
    stroke(trails, w, color);
  const promenade = 'M26 196H352 ' + gardenSeats.map(x => 'M' + x + ' 196V186').join(' ');
  stroke(promenade, 12, '#a47652');
  stroke(promenade, 10, '#eac68b');
  stroke('M192 208V184', 15, '#e6bf83');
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
  bandstand(c);
  for (const x of [216, 329]) bed(c, x, 128, 26, 1);
  for (const x of [20, 90, 214, 314]) bed(c, x, 28, 44, 2);
  for (const x of [115, 222]) bed(c, x, 187, 39, 1);
  c.restore();
}

const cache = new Map<string, HTMLCanvasElement>();
export function grounds(c: C, id: string, sharedTerrain = false) {
  const key = sharedTerrain ? id + '-outside' : id;
  let sheet = cache.get(key);
  if (!sheet) {
    sheet = document.createElement('canvas');
    sheet.width = 384;
    sheet.height = 224;
    const g = sheet.getContext('2d')!,
      r = brush(g);
    if (!sharedTerrain) {
      r(0, 0, 384, 224, id === 'park' ? '#82ad59' : '#63aa58');
      turf(g, 0, 0, 384, 224);
    }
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
    cache.set(key, sheet);
  }
  c.drawImage(sheet, 0, 0);
}

// Keep Office sprites immutable. Tint and detail each unique silhouette once,
// so public gardens can bloom while the northern pines carry snow.
type Foliage = 'snow' | 'blossom' | 'orchard' | 'leaf';
const foliageCache = new WeakMap<HTMLCanvasElement, Partial<Record<Foliage, HTMLCanvasElement>>>();
export function foliage(base: HTMLCanvasElement, kind: Foliage) {
  const variants = foliageCache.get(base) ?? {};
  const cached = variants[kind];
  if (cached) return cached;
  const tile = document.createElement('canvas');
  tile.width = base.width;
  tile.height = base.height;
  const c = tile.getContext('2d')!;
  c.drawImage(base, 0, 0);
  c.globalCompositeOperation = 'source-atop';
  const r = brush(c);
  if (kind === 'snow') {
    for (let i = 0; i < 4; i++) {
      const radius = 4 + i * 2;
      for (let x = -radius; x <= radius; x++) {
        const y = 5 + 8 * i + Math.floor((Math.abs(x) * 11) / radius);
        const drop = ((x + radius) * 7 + i) % 3;
        r(14 + x, y, 1, 4 + drop, '#8faacf');
        r(14 + x, y, 1, 2 + drop, x > 0 ? '#cee8ff' : '#fffefa');
      }
    }
  } else {
    if (kind === 'blossom') {
      const rose = c.createLinearGradient(10, 4, 22, 32);
      rose.addColorStop(0, '#ffbfcfe8');
      rose.addColorStop(0.55, '#ee7999be');
      rose.addColorStop(1, '#682853b0');
      c.fillStyle = rose;
      c.fillRect(0, 0, tile.width, 31);
    }
    const light = c.createRadialGradient(12, 9, 2, 12, 9, 23);
    light.addColorStop(0, '#fff3a146');
    light.addColorStop(.52, '#fff3a100');
    light.addColorStop(1, '#11284173');
    c.fillStyle = light;
    c.fillRect(0, 0, tile.width, 32);
    // Separate deterministic noise from the road and plot placement stream.
    const rng = mulberry32(kind === 'leaf' ? 341 : kind === 'orchard' ? 627 : 152);
    for (let i = 0; i < 34; i++) {
      const x = Math.floor(tile.width * (0.17 + rng() * 0.66));
      const y = 5 + Math.floor(rng() * 22);
      c.globalAlpha = 1 - (0.38 * y) / 27;
      const fruit = kind === 'orchard' && i % 5 === 0;
      const pink = kind === 'blossom';
      r(x - 1, y + 1, 3, 2, pink ? '#94345a84' : '#10373495');
      r(x - 1, y, 3, 2, pink ? '#f68daa' : fruit ? '#ec5037' : '#6aa444');
      r(x, y - 1, 2, 2, pink ? '#ffd3e0' : fruit ? '#ff8b38' : '#93bf51');
      r(x, y - 1, 1, 1, pink ? '#fffeee' : fruit ? '#ffe386' : '#cfe87e');
    }
  }
  variants[kind] = tile;
  foliageCache.set(base, variants);
  return tile;
}

export function wind(x: number, y: number, t: number) {
  return Math.sin(t * 1.6 + x * 0.07 + y * 0.04) * 0.044;
}
