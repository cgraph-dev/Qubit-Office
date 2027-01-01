import { lamp } from '../../art/town/lamp';
import { surfaceLight } from '../../art/town/surfaceLight';
import { civicFootprint } from './blockDepth';
import { patrolPadRise } from './districtRoofs';
import { tools } from '../../world/render/drawingTools';
import { scenePerson } from './scenePeople';
import { downwash, noseSocket, searchLight, rotorShade } from './airEffects';
import { setback } from '../../art/town/forecourt';
import { frontageWidth, groundPitch } from '../../art/town/projection';

type C = CanvasRenderingContext2D;
type Sites = Record<string, readonly number[]>;
const ink = '#161e38',
  gold = '#ffcb59',
  sky = '#96e9ff';
const ease = (u: number) => {
  const x = Math.max(0, Math.min(1, u));
  return x * x * (3 - 2 * x);
};

// The lot is already in actor units. Project only the ground, then add
// the full front elevation and upper storeys at two pixels per plan unit.
export function policeFlight(clock: number, sites: Sites, roof: number) {
  const t = clock % 60;
  const [sx, sy, sw] = sites.police;
  const [bx, by, width] = sites.bank;
  const [px, py, pw] = sites.prison;
  const homeX = sx + 2*civicFootprint('police',frontageWidth('police',sw/2)).offset,
    homeY = (sy - 2 * setback('police')) * groundPitch - 2 * (roof + patrolPadRise);
  const bankX = bx + width * .56,
    bankY = (by + 10) * groundPitch;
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

function helicopter(c: C, f: ReturnType<typeof policeFlight>,night:number) {
  const { box } = tools(c);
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
  lamp(c,24,-12.5,12,night*.78,'ice');
  lamp(c,3,-34.5,11,night*f.rotor,f.t%1<.5?'rose':'ice');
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
  const { box } = tools(c);
  c.save();
  c.translate(x, y);
  c.globalAlpha *= alpha;
  oval(c, 0, 0, 9, 3, '#15183466');
  const fleeing = t < 19;
  const waiting = t >= 19 && t < 22 && !officer;
  const dir = t > 42 ? 'up' : t < 17 || (officer && t < 22) ? 'left' : 'right';
  scenePerson(c, officer ? 'patrol' : 'runner', fleeing ? 'run' : waiting ? 'raise_hand' : 'walk', dir, t);
  if (!officer && t < 22) {
    const u = dir === 'left' ? 8 : -8;
    oval(c, u, -10, 5, 6, ink);
    oval(c, u, -10, 4, 5, '#bc7a3a');
    box(u - 3, -16, 6, 2, gold);
  }
  c.restore();
}

export function policePatrol(c: C, clock: number, sites: Sites, roof: number, padHidden=false,night=0,sun=surfaceLight(12)) {
  const f = policeFlight(clock, sites, roof);
  const { t, x, y, altitude } = f;
  // A tracked walker can temporarily collapse the upper storeys.
  if (padHidden && (t<=2 || t>=59)) return;
  const run = ease((t - 15) / 4), board = ease((t - 22) / 3);
  const runnerX = f.bankX - ((f.bankX - sites.bank[0]) * (1 - run) + 46 * run) * (1 - board);
  const runnerY = f.bankY + 5 - 16 * (1 - run);
  const m = c.getTransform();
  const visible = (u: number, v: number) =>
    (u + 105) * m.a + m.e >= 0 &&
    (u - 105) * m.a + m.e <= c.canvas.width &&
    (v + 28) * m.a + m.f >= 0 &&
    (v - 155) * m.a + m.f <= c.canvas.height;
  c.save();
  c.scale(1, 1 / groundPitch);
  if (visible(x, y)) {
    rotorShade(c,x,y,altitude,f.spin*Math.PI*3,49,sun,.48-altitude*.002);
    downwash(c, x, y, t, ease(t - 18) * ease(27 - t), '#e4d7b1');
    if (t > 16 && t < 20) {
      const face=-Math.cos(f.turn*Math.PI);
      const socket=noseSocket(face<0?-1:1,f.bankAngle*face,24);
      searchLight(c,{x:x+socket.x,y:y-altitude+socket.y},runnerX,runnerY,night);
    }
    c.save();
    c.translate(x, y - altitude);
    helicopter(c, f,night);
    c.restore();
  }
  if (f.bank && visible(f.bankX, f.bankY)) {
    walker(c, runnerX, runnerY, false, t, ease(t - 15) * ease((25 - t) * 3));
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
