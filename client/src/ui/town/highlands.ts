type Context = CanvasRenderingContext2D;

// Carved snow faces on the northern ridge. Keep the trail at y=128 open.
export function highlands(c: Context, peaks?: readonly [number, number, number][]) {
  function face(color: string, ...points: number[]) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
  }
  for (const [x, y, scale] of peaks ?? [
    [1037, 86, 0.79],
    [1171, 84, 0.76],
    [1246, 98, 1],
    [1318, 85, 0.95],
    [1206, 111, 0.63],
    [1293, 110, 0.7],
    [1346, 113, 0.5],
  ]) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    // Wind-scoured snow banks pick up the blue shadow of each ridge.
    for (let i = 0; i < 5; i++) {
      c.fillStyle = '#455f7b19';
      c.beginPath();
      c.ellipse(4, -1, 66 - i * 4, 10 - i * 1.6, 0, 0, Math.PI * 2);
      c.fill();
    }
    // A long cold shadow, split ridge and scattered snow shelves give
    // adjacent peaks different profiles even under the same lighting.
    face('#47609036', -37, -6, 9, -33, 81, 3, 47, 9, -16, 6);
    face('#344461', -60, 0, -37, -54, -27, -58, -4, -93, 16, -69, 24, -45, 37, -40, 59, 0);
    face('#7d91b4', -57, -1, -35, -51, -25, -56, -4, -90, 8, -49, -10, -2);
    face('#526587', -4, -90, 14, -66, 22, -43, 36, -37, 55, -1, 26, -8, 4, -45);
    face(
      '#e2f5ff',
      -37,
      -46,
      -26,
      -56,
      -4,
      -91,
      14,
      -67,
      24,
      -40,
      9,
      -53,
      5,
      -41,
      -7,
      -61,
      -19,
      -43,
      -19,
      -54,
    );
    face('#a6c8ea', -4, -89, 14, -67, 23, -43, 8, -55, 5, -45);
    face('#a6b9d1', -53, -4, -27, -51, -20, -41, -30, -24, -34, -9);
    face('#556b8c', -28, -48, -19, -42, -16, -31, -32, -17, -24, -29);
    face('#364967', 3, -46, 24, -28, 30, -15, 43, -9, 12, -9);
    face('#bccfe0', -14, -32, -8, -51, -2, -44, -6, -37, -2, -19, -8, -22, -12, -12);
    face('#90afcc', 22, -37, 32, -32, 45, -14, 31, -24, 24, -22);
    face('#fffcdf', -26, -57, -4, -91, -9, -69, -12, -73, -17, -60, -20, -62, -25, -51);
    // Broken strata follow the slope. The shaded face carries the longest seams.
    for (let i = 0; i < 32; i++) {
      const side = i % 2 ? 1 : -1,
        level = 10 + ((i * 19) % 53);
      const a = -4 + side * (4 + ((i * 23) % Math.max(5, Math.floor(level * 0.34))));
      const b = -82 + level;
      const run = side * (2 + (i % 4));
      face(
        side > 0 ? '#22385867' : '#cee5fc62',
        a,
        b,
        a + run,
        b + 9,
        a + run * 0.45,
        b + 7,
        a - run * 0.35,
        b + 12,
      );
    }
    for (let i = 0; i < 12; i++) {
      const a = -48 + i * 8,
        b = -4 - ((i * 17) % 10);
      face('#374e6d', a, b, a + 5, b - 7, a + 10, b, a + 7, b + 4, a, b + 3);
      face('#9bb5cc', a, b, a + 5, b - 7, a + 4, b + 1);
    }
    face('#f4fbff', -57, 0, -41, -16, -32, -10, -19, -26, -13, -9, 3, -17, 15, -7, 42, -12, 59, 1);
    for (let j = 0; j < 11; j++) {
      const u = -39 + j * 7,
        v = -18 - 18 * Math.sin(j * 3.8) ** 2;
      face('#d2f2ff79', u, v, u + 4, v - 10, u + 5, v - 3);
    }
    for (let i = 0; i < 26; i++) {
      const u = -46 + i * 3.6;
      const v = -3 - Math.sin(i * 5 + x) * 3;
      face('#8db6ce77', u, v, u + 4, v - 1, u + 9, v + 0.5, u + 2, v + 0.5);
    }
    c.restore();
  }
}

export function flurries(c: Context, t: number) {
  c.fillStyle = '#ffffffdf';
  for (let i = 0; i < 184; i++) {
    const x = 1028 + ((i * 43) % 580) + 4 * Math.sin(t + i);
    const y = ((i * 31 + t * (8 + (i % 6))) % 296) - 177;
    c.fillRect(x, y, i % 3 ? 1 : 2, 1.4);
  }
}

function atSpring(c: Context) {
  c.save();
  c.translate(1288, 251);
  c.scale(0.58, 0.58);
  c.translate(-1300, -475);
}
// A sheltered spring between the forest footpath and the eastern ridge road.
export function spring(c: Context) {
  atSpring(c);
  const edge = new Path2D(
    'M1280 453 Q1308 439 1320 458 Q1341 483 1317 508 Q1289 532 1279 500 Q1271 477 1280 453Z',
  );
  for (const [width, color] of [
    [12, '#587742'],
    [8, '#b7ad83'],
    [5, '#98ecd2'],
  ] as const) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(edge);
  }
  // Mossy stones and reed beds follow both banks. Keep the stream open.
  for (const [x, y] of [
    [1276, 463],
    [1273, 477],
    [1276, 493],
    [1329, 480],
    [1324, 499],
    [1306, 516],
  ]) {
    for (let i = 0; i < 4; i++) {
      const u = x + i * 2 - 4,
        v = y + (i % 2) * 2;
      c.fillStyle = '#494857';
      c.fillRect(u - 1, v, 5, 4);
      c.fillStyle = '#998b78';
      c.fillRect(u, v - 1, 4, 4);
      c.fillStyle = '#c1ce78';
      c.fillRect(u, v - 1, 3, 1);
      const h = 5 + ((i * 3 + x) % 7);
      c.fillStyle = '#537443';
      c.fillRect(u, v - h, 1.8, h + 1);
      c.fillStyle = '#bdd755';
      c.fillRect(u, v - h, 0.8, h - 1);
      if (i % 2) {
        c.fillStyle = '#853d2d';
        c.fillRect(u, v - h - 3, 2, 4);
        c.fillStyle = '#ffd692';
        c.fillRect(u, v - h - 3, 1, 1);
      }
    }
  }
  const g = c.createLinearGradient(1280, 450, 1320, 513);
  g.addColorStop(0, '#32d0b9');
  g.addColorStop(1, '#146691');
  c.fillStyle = g;
  c.fill(edge);
  for (const [x, y] of [
    [1283, 481],
    [1287, 485],
    [1292, 506],
    [1300, 509],
    [1319, 472],
  ]) {
    c.beginPath();
    c.moveTo(x, y);
    c.ellipse(x, y, 4.2, 2.8, 0, 0.3, Math.PI * 1.9);
    c.fillStyle = '#255f58';
    c.fill();
    c.fillStyle = '#86c956';
    c.fillRect(x - 2, y - 2, 4, 3);
    c.fillStyle = '#ffafcc';
    c.fillRect(x - 2, y - 3, 3, 2);
    c.fillStyle = '#fff5ca';
    c.fillRect(x - 1, y - 4, 1, 2);
  }
  // The head pool sits in a cleft in the rock, above the waterline.
  // Cache the rock faces with the bank so only the water needs repainting.
  function stone(x: number, y: number, w: number, h: number) {
    for (let i = 0; i < h; i++) {
      const taper = Math.max(0, 3 - i, i - h + 3);
      const left = x + taper + Math.floor(Math.sin(i / 4));
      c.fillStyle = '#373346';
      c.fillRect(left, y + i, w - taper * 2, 1);
      if (i < 1 || i >= h - 2) continue;
      c.fillStyle = i < 4 ? '#b7ac8e' : '#746a66';
      c.fillRect(left + 1, y + i, w - taper * 2 - 2, 1);
      c.fillStyle = i < 4 ? '#dfcc95' : '#a69074';
      c.fillRect(left + 1, y + i, Math.floor(w * 0.35), 1);
      if (i < 5) continue;
      c.fillStyle = '#4d4756';
      c.fillRect(left + Math.round(w * 0.6 + Math.sin(i / 3)), y + i, 1, 1);
    }
    for (let i = 1; i < w - 1; i += 3) {
      c.fillStyle = '#496142';
      c.fillRect(x + i, y, 3, 3 + (i % 5));
      c.fillStyle = '#99c050';
      c.fillRect(x + i, y - 1, 3, 2);
    }
  }
  stone(1285, 414, 27, 24);
  stone(1279, 421, 12, 31);
  stone(1308, 419, 14, 33);
  stone(1273, 433, 14, 20);
  stone(1316, 436, 11, 18);
  stone(1281, 444, 12, 12);
  stone(1307, 443, 13, 14);
  for (const [radius, color] of [[11, '#292e41'], [9, '#1c6a80'], [7, '#63e5d7']] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(1300, 428, radius, radius * 0.5, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

export function cascade(c: Context, t: number) {
  atSpring(c);
  for (let j = 0; j < 34; j++) {
    const half = 6 + 3 * (j / 34) ** 2 + Math.cos(j * 0.3 + t * 2) * 0.65;
    c.fillStyle = j < 3 ? '#d2fffb' : '#237f9f';
    c.fillRect(1300 - half, 428 + j, half * 2, 1.1);
    c.fillStyle = j < 4 ? '#bafff8' : '#32c4cf';
    c.fillRect(1301 - half, 428 + j, half * 1.6, 1.1);
  }
  for (let j = 0; j < 25; j++) {
    const x = 1294 + ((j * 5) % 12),
      y = 429 + ((j * 13 + t * 38) % 29);
    c.fillStyle = j % 3 ? '#65dedf' : '#c4f8ff';
    c.fillRect(x, y, 1.8, 6);
    c.fillStyle = '#c9ffffb8';
    c.fillRect(1289 + j, 461 + Math.sin(j + 5 * t) * 1.8, 2, 2);
    c.fillRect(1284 + ((j * 11) % 31), 468 + ((j * 7) % 37) + Math.sin(t + j), 4, 0.8);
  }
  for (let j = 0; j < 3; j++) {
    const f = (j / 3 + t * 0.55) % 1;
    c.strokeStyle = '#d7ffff';
    c.globalAlpha = 1 - f;
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(1300, 462 + f * 3, 6 + f * 13, 1.8 + f * 4, 0, 0.1, Math.PI - 0.1);
    c.stroke();
    c.globalAlpha = 1;
    const x = 1300 + Math.sin(t * 0.65 + 2 * j) * 13;
    const y = 476 + 9 * j + Math.sin(t + j) * 4;
    c.fillStyle = '#ffc662';
    c.fillRect(x, y, 5, 2);
    c.fillRect(x + (Math.cos(t * 0.65 + 2 * j) > 0 ? -2 : 5), y + Math.sin(t * 6), 2, 2);
  }
  c.restore();
}

// A timber rest stop sits below the west scree, just off the ridge trail.
export function refuge(c: Context, x: number, y: number, t: number, night: number) {
  c.save();
  c.scale(2, 2);
  c.translate(x, y);
  const wood = '#593945';
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const path = (color: string, ...points: number[]) => {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
  };
  path('#8096bd88', -22, 0, -12, -12, 21, -10, 28, 2, 17, 5, -12, 4);
  r(10, -36, 5, 16, wood);
  r(11, -36, 2, 16, '#bf7055');
  r(9, -37, 7, 2, '#f4fcfe');
  r(-20, -20, 40, 22, wood);
  for (let i = 0; i < 7; i++) {
    r(-20, -20 + i * 3, 40, 2, '#ab6544');
    r(-20, -20 + i * 3, 36, 0.8, '#e99854');
    for (const a of [-20, 18]) r(a, -20 + i * 3, 2, 2, '#dfa965');
  }
  path('#2d3b59', -24, -16, -13, -33, 13, -33, 24, -16);
  path('#9bbad5', -23, -18, -13, -32, 13, -32, 22, -18);
  path('#ebfaff', -22, -19, -13, -32, 12, -32, 19, -22);
  path(wood, -15, -16, 0, -36, 15, -16);
  path('#bd754b', -10, -17, 0, -32, 10, -17);
  for (let i = 0; i < 16; i++) {
    for (const d of [-1, 1]) {
      r(d * i - 1, -37 + i * 1.25, 2.4, 4, '#325065');
      r(d * i - 1, -37 + i * 1.25, 2.4, 2.2, '#fffefa');
      if (i % 3 === 0) r(d * i, -35 + i * 1.25, 0.8, 4, '#a5e3ed');
    }
  }
  for (const a of [-12, 0, 12]) {
    const v = a === 0 ? -25 : -13;
    r(a - 4, v, 8, 10, '#235470');
    r(a - 5, v - 1, 10, 2, '#dafff4');
    r(a - 3, v + 1, 6, 7, '#753f42');
    r(a - 4, v + 9, 8, 1, '#d7fff8');
    for (const j of [0, 3])
      for (const k of [0, 4]) r(a - 2.5 + j, v + 1 + k, 2, 3, night > 0.3 ? '#ffe784' : '#ffc45c');
  }
  r(-5, -12, 10, 14, '#2f3448');
  r(-3, -11, 6, 12, '#834739');
  r(-5, -13, 10, 2, '#e0fffb');
  r(1, -5, 1.5, 1.5, '#ffd658');
  for (let i = 0; i < 3; i++) {
    r(-5 - i, 1 + i * 2, 10 + 2 * i, 2, wood);
    r(-5 - i, 1 + i * 2, 10 + 2 * i, 1, '#c9e6f4');
  }
  for (let i = 0; i < 6; i++) {
    const u = (t * 0.33 + i / 6) % 1;
    c.globalAlpha = 0.65 * (1 - u);
    c.fillStyle = '#fffbf2';
    c.beginPath();
    c.arc(12 + u * 9 + Math.sin(t * 1.4 - i) * u * 3, -37 - u * 23, 1.2 + 4 * u, 0, 2 * Math.PI);
    c.fill();
  }
  c.restore();
}
