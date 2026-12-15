import { setback } from './forecourt';
import { groundPitch } from './projection';

type C = CanvasRenderingContext2D;
type Sites = Record<string, readonly number[]>;
const ink = '#161e38',
  gold = '#ffcb59',
  sky = '#96e9ff';
const ease = (u: number) => {
  const x = Math.max(0, Math.min(1, u));
  return x * x * (3 - 2 * x);
};

// A local vignette, independent of sessions and dispatch. The station pad
// is at (52,20) in the 100-unit elevation, not on the ground behind it.
export function policeFlight(clock: number, sites: Sites, roof: number) {
  const t = clock % 60;
  const [sx, sy, sw] = sites.police;
  const [bx, by] = sites.bank;
  const [px, py, pw] = sites.prison;
  const homeX = sx + sw * 0.02,
    homeY = (sy - 2 * setback('police')) * groundPitch - roof * 1.6;
  const bankX = bx + 46,
    bankY = (by - 6) * groundPitch;
  const gateX = px + pw * 0.28,
    gateY = (py - 6) * groundPitch;
  const outbound = ease((t - 4) / 13),
    transfer = ease((t - 28) / 12),
    back = ease((t - 48) / 9);
  const west = Math.sin(Math.PI * outbound),
    south = Math.sin(Math.PI * transfer);
  const east = Math.sin(Math.PI * back);
  const x =
    homeX + (bankX - homeX) * outbound + (gateX - bankX) * transfer + (homeX - gateX) * back - 420 * west + 680 * east;
  const y =
    homeY + (bankY - homeY) * outbound + (gateY - bankY) * transfer + (homeY - gateY) * back + 228 * west + 140 * south;
  const lift =
    ease((t - 2) / 2) -
    ease((t - 18) / 2) +
    ease((t - 26) / 2) -
    ease((t - 40) / 2) +
    ease((t - 46) / 2) -
    ease((t - 57) / 2);
  const altitude = lift * (53 + 42 * (west + south + east) + Math.sin(t * 3) * 1.5);
  const door = ease((t - 20) * 2) - ease((t - 25) * 2) + ease((t - 41.8) * 2) - ease((t - 45.5) * 2);
  const turn = ease((t - 14) / 3) - ease((t - 51) / 3);
  const rotor = ease(t / 2) - ease((t - 58) / 2);
  const spin = t < 2 ? (t * t) / 4 : t <= 58 ? t - 1 : 57 + (t - 58) - (t - 58) ** 2 / 4;
  return {
    t,
    x,
    y,
    altitude,
    rotor,
    spin,
    door,
    turn,
    bankX,
    bankY,
    gateX,
    gateY,
    aboard: t >= 25 && t < 42.3,
    bank: t >= 15 && t < 25,
    escort: t >= 42.3 && t < 46,
    bankAngle: (south - west + Math.cos(back * Math.PI) * east) * 0.08,
  };
}

function oval(c: C, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}

function helicopter(c: C, f: ReturnType<typeof policeFlight>) {
  const box = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  const panel = (col: string, ...points: number[]) => {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 1.5;
    c.stroke();
  };
  const face = -Math.cos(f.turn * Math.PI);
  c.save();
  c.scale(face < 0 ? -1 : 1, 1);
  c.rotate(f.bankAngle * face);
  c.save();
  c.scale(Math.max(0.01, Math.abs(face)), 1);
  panel('#355481', -18, -12, -46, -22, -52, -37, -46, -37, -39, -27, -12, -24);
  box(-38, -24, 20, 2, sky);
  box(-35, -24, 3, 6, gold);
  box(-51, -37, 5, 3, '#ff616c');
  c.translate(-45, -26);
  c.rotate(f.spin * Math.PI * 7);
  for (let i = 0; i < 3; i++) {
    c.rotate((2 * Math.PI) / 3);
    box(-1, -9, 2, 9, ink);
    box(-1, -9, 2, 3, '#eef5ff');
  }
  oval(c, 0, 0, 2, 2, gold);
  c.restore();

  for (const x of [-12, 11]) box(x, -10, 3, 9, ink);
  box(-19, -3, 40, 3, ink);
  box(20, -5, 4, 3, ink);
  box(-17, -3, 36, 1, '#a5bacd');
  box(-2, -39, 4, 9, ink);
  panel('#718bab', -16, -27, -11, -34, 6, -34, 11, -27);
  for (let x = -10; x < 0; x += 3) box(x, -32, 1, 4, ink);
  panel('#25528c', -24, -18, -17, -28, 11, -28, 19, -24, 28, -14, 25, -10, 16, -7, -13, -7, -21, -11);
  box(-16, -28, 27, 2, '#d7f0ff');
  panel('#448ab6', 7, -26, 13, -26, 19, -22, 25, -15, 7, -15);
  box(9, -25, 4, 9, sky);
  box(13, -23, 4, 3, '#c7ffff');
  box(-20, -14, 44, 3, '#f3f5ef');
  box(-16, -11, 35, 1, gold);
  box(-18, -24, 5, 7, ink);
  box(-17, -23, 3, 4, sky);
  box(-11, -25, 16, 17, ink);
  box(-10, -24, 14, 9, '#437fa6');
  box(-10, -24, 14, 2, sky);
  if (f.aboard) {
    box(-7, -23, 8, 7, '#ffc091');
    box(-8, -24, 10, 3, ink);
    box(-7, -20, 8, 2, ink);
  }
  const u = -11 - f.door * 10;
  box(u, -16, 16, 8, '#26497b');
  panel(gold, u + 4, -17, u + 12, -17, u + 11, -11, u + 8, -9, u + 5, -11);
  box(22, -14, 4, 3, '#fff2a1');
  box(0, -36, 6, 3, f.rotor && f.t % 1 < 0.5 ? '#ff6369' : '#59cdff');
  oval(c, 0, -39, 50, 5, 'rgba(188,233,255,' + f.rotor * 0.3 + ')');
  for (const phase of [0, Math.PI / 2]) {
    const a = f.spin * Math.PI * 3 + phase;
    const dx = Math.cos(a) * 49,
      dy = Math.sin(a) * 5;
    panel('#6783a4', -dx, -40 - dy, dx, -40 + dy, dx, -38 + dy, -dx, -38 - dy);
    for (const d of [-1, 1]) box(dx * d - 2, -40 + dy * d, 4, 2, gold);
  }
  box(-3, -41, 6, 4, ink);
  c.restore();
}

// Both locals walk between real doorsteps and the sliding passenger door.
function walker(c: C, x: number, y: number, officer: boolean, t: number, alpha: number) {
  const box = (u: number, v: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(u, v, w, h);
  };
  c.save();
  c.translate(x, y);
  c.globalAlpha *= alpha;
  oval(c, 0, 0, 9, 3, '#15183466');
  const coat = officer ? '#36669e' : '#615276';
  for (const d of [-1, 1]) box(d * 3 - 2, -8, 4, 8 - Math.max(0, d * Math.sin(t * 12) * 3), ink);
  box(-6, -18, 12, 12, ink);
  box(-5, -17, 10, 9, coat);
  box(-6, -27, 12, 11, ink);
  box(-5, -24, 10, 7, '#ffc091');
  if (officer) {
    box(-7, -27, 14, 4, coat);
    box(-6, -24, 12, 2, ink);
    box(-1, -26, 2, 2, gold);
    box(1, -15, 3, 3, gold);
  } else {
    box(-6, -23, 12, 4, ink);
    for (const i of [-15, -11]) box(-5, i, 10, 2, '#efe0d5');
    oval(c, -8, -10, 5, 6, ink);
    oval(c, -8, -10, 4, 5, '#bc7a3a');
    box(-11, -16, 6, 2, gold);
  }
  for (const u of [-3, 2]) box(u, -22, 2, 2, officer ? ink : '#fff3da');
  c.restore();
}

export function policePatrol(c: C, clock: number, sites: Sites, roof: number) {
  const f = policeFlight(clock, sites, roof);
  const { t, x, y, altitude } = f;
  const m = c.getTransform();
  const visible = (u: number, v: number) =>
    (u + 105) * m.a + m.e >= 0 &&
    (u - 105) * m.a + m.e <= c.canvas.width &&
    (v + 28) * m.a + m.f >= 0 &&
    (v - 155) * m.a + m.f <= c.canvas.height;
  c.save();
  c.scale(1, 1 / groundPitch);
  if (visible(x, y)) {
    oval(c, x + altitude * 0.15, y, 29, 5, '#11203366');
    if (t > 16 && t < 20) {
      c.fillStyle = '#ffee9944';
      c.beginPath();
      c.moveTo(x + 19, y - altitude - 12);
      c.lineTo(f.bankX - 72, f.bankY);
      c.lineTo(f.bankX - 20, f.bankY);
      c.fill();
      oval(c, f.bankX - 46, f.bankY, 26, 5, '#fff29166');
    }
    c.save();
    c.translate(x, y - altitude);
    helicopter(c, f);
    c.restore();
  }
  if (f.bank && visible(f.bankX, f.bankY)) {
    const run = ease((t - 15) / 4),
      board = ease((t - 22) / 3);
    const stop = -46 - 29 * Math.sin(Math.PI * run);
    walker(c, f.bankX + stop * (1 - board), f.bankY + 5 - 16 * (1 - run), false, t, ease(t - 15) * ease((25 - t) * 3));
    if (t > 20.5)
      walker(
        c,
        f.bankX - 29 * (ease((t - 20.5) / 1.5) - board),
        f.bankY + 5,
        true,
        t,
        ease((t - 20.5) * 3) * ease((24.6 - t) * 2),
      );
  }
  if (f.escort && visible(f.gateX, f.gateY)) {
    for (const officer of [false, true]) {
      const dt = t - 42.3 - (officer ? 0.6 : 0);
      const u = ease(dt / 3);
      walker(
        c,
        f.gateX + (sites.prison[0] - f.gateX) * u,
        f.gateY + 4 - 20 * u,
        officer,
        t,
        ease(dt * 3) * ease((3 - dt) * 3),
      );
    }
  }
  c.restore();
}
