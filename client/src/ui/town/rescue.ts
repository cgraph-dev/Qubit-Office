import { groundPitch } from './projection';

type Sites = { hospital: readonly number[]; beach: readonly number[] };
type C = CanvasRenderingContext2D;
const ink = '#20223e';
const red = '#d63642';
const white = '#fff7df';
const smooth = (v: number) => {
  const u = Math.min(1, Math.max(0, v));
  return u * u * (3 - 2 * u);
};

// Use upright sprite coordinates, with only the ground plane foreshortened.
// The helipad is centred at (56,15) on the hospital's 100-unit elevation.
export function rescueFlight(clock: number, sites: Sites) {
  const [hx, hy, hw, hh] = sites.hospital;
  const [bx, by, bw, bh] = sites.beach;
  const padX = hx + hw * 0.06,
    padY = hy * groundPitch - hh * 0.85;
  const beach = clock % 64 >= 32;
  // Sand between the parasols, or the snowy switchback below the refuge.
  const targetX = beach ? bx + (94 * bw) / 384 : 2060;
  const targetY = (beach ? by - (75 * bh) / 224 : 172) * groundPitch;
  const t = clock % 32;
  const travel = smooth((t - 4) / 7) - smooth((t - 18) / 7);
  const lift = smooth((t - 2) / 2) - smooth((t - 25) / 2);
  const cruise = Math.sin(travel * Math.PI);
  const altitude = lift * (60 + cruise * 56 + Math.sin(t * 3) * 1.4);
  // Arc around the civic towers on the outward leg and bank back to the pad.
  const x = padX + travel * (targetX - padX) + cruise * (t < 18 ? 142 : -98);
  const y = padY + travel * (targetY - padY);
  const cable = smooth((t - 12) / 2) - smooth((t - 15) / 2);
  const unloading = smooth((t - 27) / 3);
  const rotor = smooth(t / 2) - smooth((t - 27) / 4);
  // Integrate the speed ramps so the blades coast to a stop without reversing.
  const spin =
    t < 2 ? (t * t) / 4 : t <= 27 ? t - 1 : 26 + Math.min(4, t - 27) - Math.min(4, t - 27) ** 2 / 8;
  // The shadow stays on the projected surface as the skids lift away.
  const shadow = { x: x + altitude * 0.15, y, alpha: 0.52 - 0.28 * smooth(altitude / 70) };
  return { t, beach, x, y, targetX, targetY, altitude, cable, unloading, rotor, cruise, spin, shadow };
}

function oval(c: C, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}

function person(c: C, jacket: string, wave: number, step = 0) {
  c.fillStyle = ink;
  c.fillRect(-6, -18, 12, 12);
  for (const d of [-1, 1]) c.fillRect(d * 3 - 2, -8, 4, 8 - Math.max(0, d * step));
  c.fillStyle = jacket;
  c.fillRect(-5, -17, 10, 9);
  c.fillRect(5, -16 - wave, 3, 5 + wave);
  c.fillStyle = white;
  c.fillRect(-5, -12, 10, 2);
  c.fillStyle = ink;
  c.fillRect(-6, -26, 12, 10);
  c.fillStyle = '#ffbd86';
  c.fillRect(-5, -23, 10, 6);
  c.fillRect(5, -19 - wave, 3, 3);
  c.fillStyle = ink;
  for (const x of [-3, 2]) c.fillRect(x, -22, 1.5, 2);
  c.fillStyle = jacket;
  c.fillRect(-5, -27, 10, 4);
  c.fillRect(-6, -25, 12, 2);
}

function airframe(c: C, flight: ReturnType<typeof rescueFlight>) {
  const { t, rotor, cruise, spin, unloading, beach } = flight;
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const panel = (color: string, ...pts: number[]) => {
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 1.6;
    c.stroke();
  };
  c.save();
  const turn = smooth((t - 17) / 1) - smooth((t - 30) / 1.5);
  const facing = Math.cos(turn * Math.PI);
  c.scale(facing < 0 ? -1 : 1, 1);
  c.rotate(cruise * 0.075);
  // Tail boom foreshortens through a front view when turning in the hover.
  c.save();
  c.scale(Math.max(0.01, Math.abs(facing)), 1);
  panel(red, -13, -13, -43, -22, -49, -36, -44, -36, -37, -27, -10, -22);
  box(-34, -25, 3, 6, white);
  box(-30, -24, 2, 6, white);
  c.translate(-43, -26);
  c.rotate(spin * Math.PI * 8);
  for (let i = 0; i < 3; i++) {
    c.rotate((2 * Math.PI) / 3);
    box(-1, -8, 2, 8, ink);
    box(-1, -8, 2, 3, '#ffc45b');
  }
  c.restore();

  for (const x of [-10, 8]) box(x, -9, 3, 8, ink);
  box(-16, -3, 34, 3, ink);
  box(17, -5, 4, 3, ink);
  box(-2, -38, 4, 10, ink);
  panel('#939dad', -14, -25, -10, -33, 6, -33, 11, -24);
  for (let x = -9; x <= 2; x += 3) box(x, -32, 1, 5, ink);
  panel(white, -20, -18, -15, -27, 9, -27, 15, -25, 24, -16, 24, -11, 18, -7, -11, -7, -19, -12);
  panel('#306088', 8, -25, 14, -24, 22, -16, 9, -16);
  box(11, -23, 3, 6, '#74cbe1');
  box(-14, -14, 35, 5, red);
  box(-9, -25, 15, 17, ink);
  box(-8, -24, 13, 15, '#486f90');
  box(-8, -24, 13, 2, '#83deec');
  if (t >= 17 && t < 27) {
    box(-5, -21, 8, 7, '#ffc594');
    box(-6, -23, 10, 4, beach ? '#17beba' : '#ff8728');
    box(-2, -18, 2, 2, ink);
  }
  const door = smooth((t - 11) / 1.5) - smooth(t - 17) + smooth(t - 26) - unloading;
  box(-9 - 10 * door, -16, 15, 8, white);
  box(-3 - 10 * door, -16, 3, 8, red);
  box(-6 - 10 * door, -13, 9, 3, red);
  box(20, -14, 4, 3, '#fff269');
  box(-13, -35, 4, 3, rotor && t % 1 < 0.2 ? '#ffeb91' : red);

  // The spinning disc stays level across the turn. Keep a crisp yellow tip.
  oval(c, 0, -38, 45, 5, 'rgba(207,239,254,' + rotor * 0.27 + ')');
  const angle = spin * Math.PI * 4;
  for (const phase of [angle, angle + Math.PI / 2]) {
    const dx = Math.cos(phase) * 44,
      dy = Math.sin(phase) * 4;
    panel('#415068', -dx, -39 - dy, dx, -39 + dy, dx, -38 + dy, -dx, -38 - dy);
    for (const d of [-1, 1]) box(dx * d - 2, -40 + dy * d, 4, 2, '#ffc854');
  }
  box(-3, -40, 6, 4, ink);
  c.restore();
}

export function rescue(c: C, clock: number, sites: Sites) {
  const flight = rescueFlight(clock, sites);
  const { t, x, y, targetX, targetY, altitude, cable, unloading, beach } = flight;
  const jacket = beach ? '#17beba' : '#ff8728';
  const m = c.getTransform();
  const visible = (x: number, y: number) =>
    (x + 90) * m.a + m.e >= 0 &&
    (x - 90) * m.a + m.e <= c.canvas.width &&
    (y + 22) * m.a + m.f >= 0 &&
    (y - 180) * m.a + m.f <= c.canvas.height;
  c.save();
  c.scale(1, 1 / groundPitch);
  if (t > 0 && t < 15 && visible(targetX, targetY)) {
    c.save();
    c.translate(targetX, targetY);
    c.globalAlpha *= smooth(t);
    oval(c, 0, 0, 10, 3, '#15254866');
    person(c, jacket, 5 + 3 * Math.sin(t * 6));
    c.restore();
  }
  if (visible(x, y)) {
    const { shadow } = flight;
    oval(c, shadow.x, shadow.y, 23, 6, 'rgba(17,35,69,' + shadow.alpha + ')');
    c.translate(x, y - altitude);
    if (t >= 11 && t < 18) {
      c.beginPath();
      c.moveTo(20, -12);
      c.lineTo(-22, altitude);
      c.lineTo(24, altitude);
      c.fillStyle = '#fff4aa36';
      c.fill();
      oval(c, 1, altitude, 23, 5, '#ffefac50');
      const feet = -6 + (altitude + 6) * cable;
      c.fillStyle = ink;
      c.fillRect(-1, -20, 2, Math.max(0, feet + 5));
      c.fillStyle = '#ff9d2c';
      c.fillRect(-3, feet - 16, 6, 4);
      if (t >= 15 && t < 17) {
        c.save();
        c.translate(0, feet);
        c.globalAlpha *= smooth((feet - 2) / 20);
        person(c, jacket, 3);
        c.restore();
      }
    }
    airframe(c, flight);
    if (t >= 27 && t < 31) {
      c.globalAlpha *= smooth((t - 27) * 3) * smooth(31 - t);
      c.translate(-55 * unloading, 5);
      person(c, jacket, 0, 3 * Math.sin(t * 12));
      c.translate(-16, 0);
      person(c, '#f9f8ee', 0, 3 * Math.cos(t * 12));
      c.fillStyle = red;
      c.fillRect(-1, -16, 2, 6);
      c.fillRect(-3, -14, 6, 2);
    }
  }
  c.restore();
}
