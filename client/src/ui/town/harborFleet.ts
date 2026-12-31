import {fairway} from './harborChannel';
import { windowFrame } from './windowFrame';

// Centres and horizontal limits use the same half-scale chart as the piers.
export const sailings = [
  ['tug', 45, 219, 864, 0.054, 1, 1.18, '#bd3738'],
  ['sloop', 1296, 208, 956, 0.062, 0, 1.38, '#f4b655'],
  ['ferry', 746, 912, fairway.axis, 0.032, 2, 1.39, '#218b96'],
  ['tug', 596, 97, 751, 0.102, 0.6, 0.96, '#e95839'],
  ['sloop', 54, 180, 959, 0.047, 3.8, 0.96, '#135b79'],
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

// Each wall has its own horizontal axis. Leave a full corner post on
// both ends, including the short return on the ferry's upper bridge.
export function cabinGrid(span: number) {
  const count = Math.max(1, Math.round((span - 2) / 5));
  const pitch = (span - 2) / count;
  return Array.from({ length: count }, (_, i) => ({ left: 1.4 + i * pitch, width: pitch - .8 }));
}

const cabinGrids = new Map([8, 12, 15, 20, 34].map(span => [span, cabinGrid(span)]));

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

export function vessel(c: C, route: Route, angle: number, t: number) {
  const [kind, , , , , phase, , paint] = route;
  const { at, near, end, face, block, dot } = painter(c, angle);
  const surface = (color: string, z: number) => face(color, ...outline.map(([x, y]) => at(x, y, z)));
  surface('#07375888', -2);
  for (const [level, color] of [ink, ink, paint, paint, paint, paint, cream, ink, '#d59458'].entries())
    surface(color, level);
  // Split the rail from the house at the narrowing bow. Its lamps
  // follow the two corner posts, behind the glazing when seen aft.
  function bowRail() {
    c.strokeStyle = cream;
    c.lineWidth = .85;
    c.beginPath();
    for (const [x, y] of outline.slice(2, 5)) {
      c.lineTo(...at(x, y, 11));
      c.lineTo(...at(x, y, 8));
      c.lineTo(...at(x, y, 11));
    }
    c.stroke();
    dot('#ff615a', 19, -5, 11);
    dot('#78ffce', 19, 5, 11);
  }
  if (end < 0) bowRail();
  function cabin(x: number, w: number, b: number, z: number) {
    block(x, 0, w, b, z, 8, cream, ink, '#dcdfd5');
    function windows(start: Point, finish: Point, span: number) {
      const dx = (finish[0] - start[0]) / span;
      if (Math.abs(dx) < 1e-6) return;
      c.save();
      c.transform(dx, (finish[1] - start[1]) / span, 0, 1, start[0], start[1]);
      const bays = cabinGrids.get(span) ?? cabinGrid(span);
      for (const { left, width } of bays) {
        windowFrame(c, 'port', left, 1, width, 5, (u, v, gw, gh) => {
          const warm = Math.cos(phase + left + z) > .6;
          c.fillStyle = warm ? '#ffce80' : '#67bfce';
          c.fillRect(u, v, gw, gh);
          c.fillStyle = warm ? '#b76541' : '#246487';
          c.fillRect(u, v + gh * .55, gw, gh * .45);
          c.fillStyle = '#fff8de99';
          c.fillRect(u + gw * .14, v, gw * .17, gh * .55);
        });
      }
      c.restore();
    }
    const u = x + (end > 0 ? w : 0);
    windows(at(x, near*b, z+8), at(x+w, near*b, z+8), w);
    windows(at(u, -b, z+8), at(u, b, z+8), 2*b);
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
    // Seen from the bow, the stack is behind both levels of glazing.
    const funnel = () => block(-18, 0, 6, 3, tug ? 8 : 17, 15, '#ad3546', ink);
    if (tug && end > 0) funnel();
    cabin(tug ? -7 : -19, tug ? 20 : 34, 6, 8);
    if (!tug && end > 0) funnel();
    if (!tug) cabin(-8, 15, 4, 17);
    const height = tug ? 17 : 26;
    block(-1, 0, 2, 1, height, 6, ink, cream);
    dot(gold, 0, 0, height + 7);
    if (end < 0) funnel();
    for (let i = 0; i < 5; i++) {
      const f = (t * 0.65 + i * 0.2) % 1;
      c.globalAlpha = (1 - f) * 0.45;
      dot('#edffff', -15 - f * 11, 0, height + 8 + f * 10, 3 + f * 3);
    }
    c.globalAlpha = 1;
    // Keep the fenders on the flat part of the hull. Project their
    // faces with the side so they vanish edge-on instead of stacking.
    const v = near * 8, half = tug ? 2 : 1;
    for (let x = -19; x + half <= 9; x += tug ? 12 : 5) {
      face(ink, at(x-half,v,4-half), at(x+half,v,4-half),
        at(x+half,v,4+half), at(x-half,v,4+half));
    }
  }
  if (end > 0) bowRail();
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
