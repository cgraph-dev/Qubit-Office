import { roadVehicle } from './vehicles';

const smooth = (value: number) => {
  const u = Math.min(1, Math.max(0, value));
  return u * u * (3 - 2 * u);
};

// Hospital apron drill, in half-size units relative to the recessed doors.
// Reverse east into the drop-off, keeping the public walk and bench clear.
export function ambulanceAt(clock: number) {
  const t = clock % 24;
  const docked = smooth(t / 3) - smooth((t - 17) / 3);
  const hatch = smooth((t - 3) / .7) - smooth((t - 16) / .7);
  const progress = smooth((t - 4) / 5) - smooth((t - 10) / 5);
  const door = smooth((t - 7) / 1.2) - smooth((t - 11) / 1.2);
  return {
    x: -45 + 16 * docked, y: 14, hatch, door,
    moving: docked > 0 && docked < 1,
    cartX: -17 + 17 * Math.min(1, progress * 1.6),
    cartY: 14 * (1 - smooth((progress - .5) * 2)),
    loaded: t < 9.5,
    visible: smooth((t - 4) / .6) - smooth((t - 8.6) / .4)
      + smooth((t - 10) / .4) - smooth((t - 14.4) / .6),
  };
}

export function ambulance(c: CanvasRenderingContext2D, clock: number, p: ReturnType<typeof ambulanceAt>) {
  const ink = '#182a42', ice = '#f2faff', coral = '#da4142';
  const box = (x: number, y: number, w: number, h: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  };
  c.save();
  c.scale(2, 2);
  box(-60, 7, 46, 14, '#8096ac');
  for(let x=-59;x<-16;x+=5){
    box(x,8,4.7,11.8,'#b3c2ca');
    box(x,8,4.7,.45,'#eef5ef');
  }
  for(const x of [-58,-54,-50]){
    box(x,11,1.6,6,'#557590');
    box(x+.4,12,.8,4,ice);
  }
  for (const y of [7, 20]) {
    box(-60, y, 46, 1, '#fcecbe');
    for (let x = -59; x < -16; x += 6) box(x, y, 3, 1, coral);
  }
  for (let i = 0; i < 4; i++) box(-18 + i, 10 + i, 1, 8 - i * 2, '#ffd580');
  c.save();
  c.translate(p.x, p.y);
  roadVehicle(c, 10, Math.PI, p.x, !p.moving);
  if (p.hatch) {
    box(11, -6, 1, 7, ink);
    box(11, -6, 6 * p.hatch, 1, ice);
    box(11, 1, 5 * p.hatch, 1, '#bec6d6');
  }
  if (p.moving) box(-6, -8, 2, 1.5, Math.sin(clock * 10) > 0 ? '#aef7ff' : '#ffc072');
  c.restore();

  if (p.visible) {
    c.globalAlpha *= p.visible;
    c.translate(p.cartX, p.cartY);
    box(-8, 0, 15, 2, '#1a1e354d');
    // Paramedic walks the gurney through the threshold, then brings it back empty.
    const stride = Math.sin(clock * 10);
    for (const side of [-1, 1]) box(-7 + side * stride, -3, 1.5, 4, ink);
    box(-9, -9, 5, 7, ink);
    box(-8, -8, 4, 5, '#218e94');
    box(-8, -5, 5, 1, '#ddf15c');
    box(-9, -13, 5, 5, ink);
    box(-8, -12, 4, 3, '#dca578');
    box(-9, -13, 6, 1, ice);
    box(-6, -6, 4, 1.5, '#dca578');
    for (const x of [-3, 3]) {
      box(x, -4, 1, 4, '#a2adc1');
      box(x - .5, -1, 2, 2, ink);
    }
    box(-5, -5, 11, 2, ink);
    box(-5, -6, 11, 1, ice);
    if (p.loaded) {
      box(-4, -9, 8, 3, '#4d92cb');
      box(-3, -9, 6, 1, '#a8e4ed');
      box(3, -10, 4, 4, ink);
      box(3, -9, 3, 3, '#f3bb84');
    }
  }
  c.restore();
}
