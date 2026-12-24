// Centres and horizontal limits use the same half-scale chart as the piers.
export const sailings = [
  ['tug', 173, 95, 884, 0.091, 1, 1.18, '#bd3738'],
  ['sloop', 920, 294, 941, 0.062, 0, 1.38, '#f4b655'],
  ['ferry', 1212, 388, 901, 0.073, 2, 1.39, '#218b96'],
  ['tug', 596, 97, 751, 0.102, 0.6, 0.96, '#e95839'],
  ['sloop', 604, 91, 811, 0.077, 3.8, 0.96, '#135b79'],
  ['ferry', 1472, 65, 726, 0.083, -1, 1.14, '#218b96'],
  ['launch', 1425, 111, 800, 0.24, 1.8, 1.03, '#f1882b'],
  ['sloop', 1130, 100, 787, 0.095, 0.2, 0.68, '#a5364b'],
] as const;
type Route = (typeof sailings)[number];
type C = CanvasRenderingContext2D;
type Point = readonly [number, number];
const ink = '#182741',
  cream = '#fff3d4',
  gold = '#ffbe49';
export const outline = [
  [-24, -8],
  [9, -8],
  [19, -5],
  [27, 0],
  [19, 5],
  [9, 8],
  [-24, 8],
] as const;

// A straight channel joined by two half circles. Constant speed, continuous
// tangent and the original timetable, including at the wrap to the next lap.
export function sailingAt(route: Route, t: number) {
  const [, cx, reach, y, rate, phase] = route;
  const radius = 19,
    leg = 2 * (reach - radius);
  const half = leg + Math.PI * radius;
  const turn = (t * rate + phase) / Math.PI + 0.5;
  const lap = turn - 2 * Math.floor(turn / 2);
  const sign = lap < 1 ? 1 : -1;
  const d = (lap % 1) * half;
  const bend = Math.max(0, d - leg) / radius;
  return {
    x: cx + sign * (Math.min(d, leg) - leg / 2 + radius * Math.sin(bend)),
    y: y - sign * radius * Math.cos(bend) * 0.55,
    angle: bend + (sign < 0 ? Math.PI : 0),
    speed: (half * rate) / Math.PI,
  };
}

// Project the deck and height separately. Masts, smoke and window frames
// stay upright even when the bow points directly at the camera.
export function model(angle: number) {
  const dx = Math.cos(angle),
    dy = Math.sin(angle);
  return (u: number, v: number, z = 0): Point => [u * dx - v * dy, 0.55 * (u * dy + v * dx) - z];
}

function painter(c: C, angle: number) {
  const at = model(angle);
  const near = Math.cos(angle) >= 0 ? 1 : -1;
  const end = Math.sin(angle) >= 0 ? 1 : -1;
  function face(color: string, ...pts: Point[]) {
    c.beginPath();
    for (const pt of pts) c.lineTo(...pt);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  function block(
    x: number,
    y: number,
    w: number,
    b: number,
    z: number,
    h: number,
    side: string,
    top: string,
    cap = ink,
  ) {
    const v = y + near * b,
      u = x + (w * (end + 1)) / 2;
    face(side, at(x, v, z), at(x + w, v, z), at(x + w, v, z + h), at(x, v, z + h));
    face(cap, at(u, y - b, z), at(u, y + b, z), at(u, y + b, z + h), at(u, y - b, z + h));
    face(top, at(x, y - b, z + h), at(x + w, y - b, z + h), at(x + w, y + b, z + h), at(x, y + b, z + h));
  }
  function dot(color: string, u: number, v: number, z: number, size = 2) {
    const [x, y] = at(u, v, z);
    c.fillStyle = color;
    c.fillRect(x - size / 2, y - size / 2, size, size);
  }
  return { at, near, end, face, block, dot };
}

export function paradeDisplay(c: C, t: number) {
  c.save();
  c.translate(22, 111);
  c.scale(.88,.88);
  c.fillStyle = '#363748';
  c.beginPath();
  c.ellipse(0, 1, 16, 8.8, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#626771';
  c.beginPath();
  c.ellipse(0, 0, 15, 8.25, 0, 0, Math.PI * 2);
  c.fill();
  const { block, dot, near, end } = painter(c, t * 0.34);
  for (const sign of [-near, near]) {
    block(-12, sign * 5, 24, 1.9, 0, 4, ink, '#465263');
    if (sign === near) for (let x = -10; x <= 10; x += 4) dot('#b9af89', x, sign * 7, 2, 2.4);
  }
  block(-12, 0, 24, 7, 4, 3, '#67765b', '#b7c486', '#515744');
  block(-7, 0, 13, 5, 7, 5, '#575e45', '#95a06e', '#44514a');
  block(-5, 0, 8, 3, 12, 1, ink, '#d0cb99');
  for (const sign of [-1, 1]) {
    dot(end > 0 ? cream : '#fa755e', 12 * end, sign * 4, 5.5, 1.6);
    dot('#f6cb59', sign * 14, 0, 0.4, 1.5);
  }
  dot(gold, 0, near * 5, 9.5, 2.5);
  c.restore();
}

export function vessel(c: C, route: Route, angle: number, t: number) {
  const [kind, , , , , phase, , paint] = route;
  const { at, near, end, face, block, dot } = painter(c, angle);
  const surface = (color: string, z: number) => face(color, ...outline.map(([x, y]) => at(x, y, z)));
  surface('#07375888', -2);
  for (const [level, color] of [ink, ink, paint, paint, paint, paint, cream, ink, '#d59458'].entries())
    surface(color, level);
  // Raised bow rail and port/starboard lamps.
  c.strokeStyle = cream;
  c.lineWidth = 0.85;
  c.beginPath();
  for (const [x, y] of outline.slice(1, 6)) {
    c.lineTo(...at(x, y, 11));
    c.lineTo(...at(x, y, 8));
    c.lineTo(...at(x, y, 11));
  }
  c.stroke();
  function cabin(x: number, w: number, b: number, z: number) {
    block(x, 0, w, b, z, 8, cream, ink, '#dcdfd5');
    for (let i = 2; i < w - 3; i += 5) {
      const lit = Math.sin(t * 1.6 - i + phase) > 0.8;
      const v = near * b;
      face(ink, at(x + i, v, z + 2), at(x + i + 4, v, z + 2), at(x + i + 4, v, z + 7), at(x + i, v, z + 7));
      dot(lit ? cream : '#76c7db', x + i + 2, v, z + 5);
    }
    for (const v of [-b / 2, b / 2]) dot('#286084', x + (end > 0 ? w : 0), v, z + 4, 3);
    block(x - 1, 0, w + 2, b + 0.5, z + 8, 1, ink, '#fffbea');
  }
  if (kind === 'sloop') {
    block(-1, 0, 2, 0.8, 8, 31, ink, gold);
    const billow = 3 + Math.sin(t * 2 + phase);
    for (const sign of [-1, 1]) {
      const peak = at(0, 0, 38),
        foot = at(0, 0, 10),
        tip = at(sign * 19, sign * 3, 10);
      const seam = at(sign * 8, billow, 21);
      face(sign < 0 ? paint : cream, peak, seam, foot);
      face(sign < 0 ? '#7ccccf' : '#f2bb74', peak, tip, seam);
      face(sign < 0 ? '#287692' : '#ffebbe', foot, seam, tip);
    }
    face(gold, at(0, 0, 39), at(0, 0, 35), at(-9, 2, 37 + Math.sin(t * 4)));
  } else if (kind === 'launch') {
    block(-26, 0, 5, 3, 3, 9, ink, '#9bacc6');
    block(-13, 0, 9, 5, 8, 3, '#622936', '#ed824a');
    dot(ink, -5, 0, 14, 6);
    dot('#f3b582', -4, 0, 14, 4);
    face('#7bd6e3', at(5, -6, 9), at(5, 6, 9), at(1, 6, 15), at(1, -6, 15));
  } else {
    const tug = kind === 'tug';
    cabin(tug ? -7 : -19, tug ? 20 : 34, 6, 8);
    if (!tug) cabin(-8, 15, 4, 17);
    const height = tug ? 17 : 26;
    block(-1, 0, 2, 1, height, 6, ink, cream);
    dot(gold, 0, 0, height + 7);
    block(-18, 0, 6, 3, tug ? 8 : 17, 15, '#ad3546', ink);
    for (let i = 0; i < 5; i++) {
      const f = (t * 0.65 + i * 0.2) % 1;
      c.globalAlpha = (1 - f) * 0.45;
      dot('#edffff', -15 - f * 11, 0, height + 8 + f * 10, 3 + f * 3);
    }
    c.globalAlpha = 1;
    for (let x = -19; x < 15; x += tug ? 12 : 5) dot(ink, x, near * 8, 4, tug ? 4 : 2);
  }
  dot('#ff615a', 11, -7, 11);
  dot('#78ffce', 11, 7, 11);
}

export function harborFleet(c: C, t: number) {
  const view = c.getTransform();
  for (const route of sailings) {
    const { x, y, angle, speed } = sailingAt(route, t);
    if (
      (x + 115) * view.a + view.e < 0 ||
      (x - 115) * view.a + view.e > c.canvas.width ||
      (y + 100) * view.d + view.f < 0 ||
      (y - 100) * view.d + view.f > c.canvas.height
    )
      continue;
    const scale = route[6];
    // Foam follows the actual previous stern positions through each turn.
    for (let i = 0; i < 16; i++) {
      const age = ((t * speed) / (50 * scale) + i / 16) % 1;
      const old = sailingAt(route, t - (age * 50 * scale) / speed);
      const at = model(old.angle);
      c.globalAlpha = 1 - age;
      c.fillStyle = i % 3 ? '#80dded' : '#efffff';
      for (const sign of [-1, 1]) {
        const [u, v] = at(-24, sign * (5 + age * 10 + Math.sin(t * 4 + i)));
        c.fillRect(old.x + u * scale, old.y + v * scale, 4 * scale, 1.2 * scale);
      }
    }
    c.globalAlpha = 1;
    c.save();
    c.translate(x, y + Math.sin(t * 2.4 + route[5]) * 0.85);
    c.scale(scale, scale);
    vessel(c, route, angle, t);
    c.restore();
  }
}
