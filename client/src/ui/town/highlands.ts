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
    // Each summit has its own skyline. The intermediate notches feed
    // continuous ribs of rock down to the snow apron, with colder east faces.
    let seed = 113 * x + 17 * y;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    random(); // Scramble neighbouring coordinates before choosing the silhouette.
    const summit = Math.round(random() * 34 - 17);
    const height = 72 + Math.round(random() * 21);
    const cold = ['#738fb1', '#57769b', '#405b82', '#354c70', '#293d61'];
    const warm = ['#becdd8', '#abbace', '#8ba5c1', '#718bae', '#52688f'];
    face('#48639544', -39, -6, 9, -33, 75, 2, 45, 8, -20, 6);
    for (const d of [-1, 1]) {
      const rock = d === 1 ? cold : warm;
      const rise = 0.58 + random() * 0.36;
      const crag = 0.24 + random() * 0.2;
      const shoulder = 0.72 + random() * 0.23;
      const ridge = [
        [0, 1],
        [crag * 0.48, shoulder],
        [crag * 0.74, rise - 0.12],
        [crag, rise],
        [crag + 0.16, rise - 0.25],
        [0.65, 0.37 + random() * 0.14],
        [0.76, 0.23],
        [0.85, 0.19 + random() * 0.11],
        [1, 0],
      ].map(([u, v]) => [Math.round(summit + (d * 60 - summit) * u), -Math.round(height * v)]);
      face('#253759', ...ridge.flat(), summit - d * 2, 0);
      // Broken buttresses. The lit flank has cooler blue slivers under each shelf.
      for (let k = ridge.length - 2; k >= 0; k--) {
        const [u, v] = ridge[k],
          [a, b] = ridge[k + 1];
        const foot = u + d * (4 + random() * 13);
        const mid = Math.round((v + b) * 0.34);
        const spur = u + d * (2 + random() * 5);
        face(rock[(k % 3) + 1], u, v + 1, a, b + 1, foot, 0, u - d * 4, 0, spur, mid + 4);
        face(rock[k % 2], u, v + 1, spur, mid, foot - d * 5, -3, u, mid + 6, u - d * 4, mid - 3);
        face(rock[4], spur, mid, foot, -3, foot - d * 4, -12, spur - d * 2, mid + 4);
        // Striations and isolated ribbons of old snow run with the rock.
        for (let n = 0; n < 7; n++) {
          const f = random() * 0.72 + 0.13;
          const px = Math.round(u + (foot - u) * f) + d * Math.round(random() * 5 - 2);
          const py = Math.round(v * (1 - f));
          const run = 3 + Math.round(random() * 7);
          face(n % 3 ? '#25385e55' : '#e5f7ff99', px, py, px + d * 2, py + 1, px + d * 3, py + run);
        }
        if (k >= 6) continue;
        const ice = k === 0 ? 21 : 4 + Math.round(random() * 14);
        const edge = u + d * (1 + Math.round(random() * 4));
        face(
          d < 0 ? '#f5fbff' : '#bedcf1',
          u,
          v + 1,
          a,
          b + 1,
          a,
          b + 5,
          u + d * 5,
          v + ice * 0.6,
          edge,
          v + ice,
          u - d * 2,
          v + 7,
        );
        face(d < 0 ? '#fff6db' : '#8db7df', u, v + 1, a, b + 1, u + d * 3, v + 6, edge, v + ice);
      }
    }
    // A serpentine central arête separates the sunlit snow from the lee.
    const tip = -height;
    face(
      '#d3eaff',
      summit,
      tip + 1,
      summit + 5,
      tip + 21,
      summit + 2,
      tip + 35,
      summit + 6,
      -23,
      summit - 2,
      -38,
      summit - 4,
      tip + 29,
      summit - 8,
      tip + 36,
    );
    face('#fffdf0', summit, tip + 1, summit - 2, tip + 16, summit - 10, tip + 28, summit - 7, tip + 14);
    face('#6d96be', summit, tip + 2, summit + 6, tip + 10, summit + 12, tip + 28, summit + 5, tip + 20);
    if ((x + y) % 3 === 0) {
      // Blue icefall under a hanging snowfield, broken by ledges of scree.
      face('#3f779e', 6, -39, 20, -44, 9, -30, 10, -23, -4, -12, -9, -4, -26, -3, 1, -26, -1, -29);
      face('#82cce2', 6, -38, 17, -43, 7, -30, 7, -23, -10, -10, -20, -6, 3, -26, 1, -29);
      for (let k = 0; k < 5; k++) {
        const u = 7 - k * 3,
          v = -35 + k * 5;
        face('#ddf9ff', u, v, u + 7, v - 2, u + 1, v + 2, u - 2, v + 5);
      }
    }
    face('#beddf1', -60, 0, -42, -9, -31, -7, -15, -16, 5, -9, 15, -16, 32, -8, 39, -11, 58, 0);
    face('#f4fbff', -59, 0, -40, -8, -32, -4, -15, -15, -19, -7, 3, -4, 17, -10, 25, -5, 53, 0);
    for (let i = 0; i < 38; i++) {
      const u = Math.round(random() * 96 - 48);
      const v = -Math.round(random() * 10);
      const size = 1 + Math.floor(random() * 4);
      face('#48658b', u, v, u + size, v - size, u + 2 * size, v, u + size, v + 1);
      face('#aac8dd', u, v, u + size, v - size, u + size, v);
      c.fillStyle = '#759dc880';
      c.fillRect(u + 2, v + 1, size * 2, 1);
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
  c.scale(1.38, 1.48);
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
  r(-20, -20, 40, 22, wood);
  for (let i = 0; i < 7; i++) {
    r(-20, -20 + i * 3, 40, 2, '#ab6544');
    r(-20, -20 + i * 3, 36, 0.8, '#e99854');
    for (const a of [-20, 18]) r(a, -20 + i * 3, 2, 2, '#dfa965');
  }
  // The snow follows two separate roof pitches. Expose a timber gable
  // under the front ridge and leave the lantern windows unobstructed.
  path(wood,-21,-17,0,-34,21,-17);
  for (let j=0;j<7;j++) r(-j*2.7,-31+j*2,j*5.4,1.5,'#c5814b');
  for (let j=-24;j<=24;j++) {
    const back = -44 + Math.abs(j)*.67;
    r(j,back,1.1,13,'#283953');
    r(j,back+1,1.1,9,j<0?'#e1f4ff':'#8ca9ce');
    r(j,back+1,1.1,3,'#ffffff');
    if (j % 5 === 0) r(j,back+2,.65,8,'#5c799d77');
    r(j,back+10,1.1,1.3,'#fdfdff');
    if (j%4 === 1 || j%5 === -1) r(j,back+11,1,3,'#b7eaff');
  }
  r(10,-41,5,12,wood);
  r(11,-40,2,10,'#c47150');
  r(9,-42,7,2,'#f4fcfe');
  r(-19,-16,38,2,'#73403e');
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
  // Snow-covered verandas and a warm lantern under each roof bracket.
  for (const d of [-1, 1]) {
    const u = d * 17;
    r(u - 1, -16, 2, 18, wood);
    r(u - .5, -12, 1, 7, '#c59066');
    r(u - 1.5, -14, 3, 4, '#32273b');
    r(u - 1, -13.5, 2, 2.5, Math.sin(t*4+d) > .6 ? '#fffde3' : '#ffba44');
    const left = d > 0 ? 7 : -22;
    r(left, 1, 15, 3, '#67464a');
    for (let j = 0; j < 5; j++) r(left + 3*j, -3, 1.5, 5, wood);
    r(left, -4, 15, 1.6, '#915039');
    r(left, -5, 15, 1.3, '#edffff');
    for (let j=0; j<4; j++) {
      const px = d*(8+j*3);
      r(px, -19, 1, 2 + j%2, '#c6e7ff');
    }
  }
  r(-2.5,-10,5,4,'#352438');
  r(-2,-9.5,4,3,'#ffb35d');
  r(-.5,-10,1,4,wood);
  r(-2,-8,4,.6,wood);
  for (let i = 0; i < 6; i++) {
    const u = (t * 0.33 + i / 6) % 1;
    c.globalAlpha = 0.65 * (1 - u);
    c.fillStyle = '#fffbf2';
    c.beginPath();
    c.arc(12 + u * 9 + Math.sin(t * 1.4 - i) * u * 3, -42 - u * 23, 1.2 + 4 * u, 0, 2 * Math.PI);
    c.fill();
  }
  c.restore();
}
