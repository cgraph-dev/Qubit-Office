import { carSprite } from '../../world/render/props';

// Local depot customers, independent of the visitors working the service line.
const routes = {
  fix: { vehicle: 'taxi', jacket: '#ed7c44', bays: ['tow', 'repair', 'fuel'] },
  wash: { vehicle: 'hatch', jacket: '#60d4c2', bays: ['charge', 'wash', 'park'] },
} as const;
type Route = keyof typeof routes;
const centers = [68, 192, 316];
const unit = (v: number) => Math.min(1, Math.max(0, v));
function ease(v: number) {
  const u = unit(v);
  return u * u * (3 - 2 * u);
}

// Three arrivals and departures in one eight-second activity. Each fixture
// disconnects before the wheels turn. The same driver collects the car.
export function serviceRun(route: Route, seconds: number) {
  const pair = routes[route];
  const t = Math.max(0, seconds);
  let x = -56;
  for (let i = 0; i < 4; i++) x += 124 * ease((t - i * 2.4) / .8);
  const bay = Math.min(2, Math.floor(t / 2.4));
  const dwell = t - bay * 2.4 - .8;
  const stopped = dwell >= 0 && dwell < 1.6;
  const stop = stopped ? pair.bays[bay] : undefined;
  const progress = unit((dwell - .3) / 1);
  const pulse = ease(dwell / .3) - ease((dwell - 1.3) / .3);
  const outside = stop === 'park' || stop === 'repair' ? pulse : 0;
  return {
    x, pair, stop, progress, pulse, outside,
    driverX: x + 7 + outside * 38,
    driverY: 83 + outside * 28,
    wheel: Math.floor((x + 56) / 5),
    energy: .2 + .8 * unit(t - (route === 'fix' ? 5.9 : 1.1)),
    dirt: route === 'wash' ? 1 - unit(t - 3.5) : 0,
    repaired: route === 'fix' && t >= 4.5,
  };
}

export function motorPool(c: CanvasRenderingContext2D, route: Route, seconds: number) {
  const { x, pair, stop, progress, pulse, outside, driverX, driverY, wheel, energy, dirt, repaired } =
    serviceRun(route, seconds);
  const ink = '#18243c', steel = '#9bafbf', gold = '#ffbd4f', mint = '#5bf3b2', white = '#fffae5';
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const frame = (x: number, y: number, w: number, h: number, color: string) => {
    r(x, y, w, h, ink);
    r(x + 2, y + 2, w - 4, h - 4, color);
    r(x + 2, y + 2, w - 4, 2, '#ffffff55');
  };
  c.save();
  c.beginPath();
  c.rect(0, 0, 384, 118);
  c.clip();
  r(0, 0, 384, 118, '#435069');
  for (const [i, fixture] of pair.bays.entries()) {
    const u = centers[i];
    frame(u - 61, 0, 122, 74, '#667891');
    for (let y = 12; y <= 66; y += 7) r(u - 58, y, 116, 2, '#334060');
    frame(u - 32, 4, 64, 9, stop === fixture ? mint : '#b4d7ed');
    for (const d of [-1, 1]) {
      r(u + d * 53, 78, 3, 34, white);
      r(u + d * 53 - (d > 0 ? 13 : 0), 110, 16, 2, white);
    }
    if (fixture === 'charge' || fixture === 'fuel') {
      const electric = fixture === 'charge';
      frame(u - 48, 23, 35, 57, electric ? '#24948e' : '#dc534c');
      frame(u - 44, 29, 27, 15, ink);
      for (let j = 0; j < 5; j++) r(u - 41 + j * 4, 33, 3, 7, energy >= (j + 1) / 5 ? mint : '#486486');
      if (electric) {
        for (const d of [-4, 3]) r(u - 31 + d, 46, 3, 7, white);
        r(u - 37, 51, 14, 6, white);
        r(u - 32, 57, 4, 6, white);
      } else {
        r(u - 13, 30, 8, 4, ink);
        r(u - 8, 32, 4, 14, gold);
      }
    } else if (fixture === 'tow' || fixture === 'repair') {
      for (const d of [-1, 1]) frame(u + d * 44 - 5, 14, 10, 86, gold);
      frame(u - 51, 14, 102, 10, gold);
      for (let j = 0; j < 12; j++) r(u - 47 + j * 8, 17, 4, 4, ink);
      if (fixture === 'tow') {
        const hook = 35 + (stop === 'tow' ? pulse * 47 : 0);
        frame(u - 40, 13, 22, 16, '#db633b');
        r(u - 30, 29, 3, hook - 29, ink);
        r(u - 30, hook, 8, 4, gold);
        r(u - 25, hook - 4, 3, 4, gold);
      } else {
        frame(u - 14, 27, 28, 12, repaired ? mint : '#ed7151');
        const lift = stop === 'repair' ? Math.sin(progress * Math.PI) * 18 : 0;
        r(u - 37, 100 - lift, 74, 4, steel);
        r(u - 5, 104 - lift, 10, lift, ink);
      }
    } else if (fixture === 'wash') {
      frame(u - 50, 16, 100, 14, '#298baa');
      for (let i = 0; i < 8; i++) r(u - 43 + i * 12, 30, 4, 6, steel);
    } else {
      frame(u - 20, 17, 40, 36, '#39749e');
      r(u - 9, 24, 5, 24, white);
      r(u - 8, 24, 15, 5, white);
      r(u + 4, 26, 5, 11, white);
      r(u - 8, 35, 15, 4, white);
      frame(u + 36, 34, 15, 50, '#617393');
      r(u + 40, 40, 7, 9, stop === 'park' && progress > .5 ? mint : gold);
    }
  }

  const lift = stop === 'repair' ? Math.sin(progress * Math.PI) * 18 : 0;
  const base = 100 - lift - (stop === 'tow' ? Math.sin(progress * Math.PI) * 6 : 0);
  const car = carSprite(pair.vehicle, route === 'fix' ? 0 : 1, false, wheel);
  c.drawImage(car.canvas, Math.round(x - 40), Math.round(base - 41), 80, 48);
  for (let j = 0; j < Math.floor(dirt * 11); j++)
    r(x - 32 + j * 6, base - 14 + (j * 7) % 6, 5, 3, '#885338');

  // Driver exits beside the lift and parking meter. Keep the jacket visible
  // through the driver's window during the rest of the trip.
  if (outside) {
    for (const d of [-1, 1]) r(driverX + d * 3, driverY - 7, 3, 7, ink);
    frame(driverX - 5, driverY - 14, 11, 10, pair.jacket);
  }
  const head = driverY - 19 * outside;
  r(driverX - 5, head - 8, 11, 10, ink);
  r(driverX - 3, head - 6, 8, 7, '#ecb584');
  r(driverX - 6, head - 9, 13, 4, pair.jacket);
  r(driverX + 2, head - 4, 2, 2, ink);
  if (stop === 'fuel' || stop === 'charge') {
    for (let j = 0; j <= 18; j++) {
      const f = j / 18;
      r(x - 13 - 16 * f * pulse, 43 + 43 * f * pulse + Math.sin(f * Math.PI) * 13, 4, 4, ink);
    }
    r(x - 15 - 16 * pulse, 41 + 43 * pulse, 8, 5, gold);
  }
  if (stop === 'wash') {
    for (const d of [-1, 1]) {
      const brush = x + d * (46 - 35 * Math.sin(progress * Math.PI));
      for (let j = 0; j < 13; j++)
        r(brush - 7 + Math.sin(progress * 25 + j) * 2, 31 + j * 5, 15, 5, j % 2 ? '#40b7cf' : '#e4ffff');
    }
    for (let j = 0; j < 16; j++) r(x - 40 + j * 5, 35 + (progress * 140 + j * 17) % 62, 2, 5, '#abf7ff');
  }
  c.restore();
}
