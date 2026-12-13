// Painted in the building's local 100 x 100 space, before its sign and door
// animations. Only the moving lanterns need another pass at street level.
type C = CanvasRenderingContext2D;

function eaves(c: C, x: number, y: number, width: number, height: number, lift: number) {
  const centre = x + width / 2;
  for (let row = 0; row <= height; row++) {
    const f = row / height;
    const half = width * (0.32 + 0.18 * f * f);
    for (let i = Math.ceil(-half); i <= half; i++) {
      const bend = lift * Math.pow(Math.abs(i / half), 4);
      const rib = Math.round((18 * i) / half);
      c.fillStyle =
        row === height
          ? '#312638'
          : row === height - 1
            ? '#eebe6b'
            : row === 0
              ? '#99b2ab'
              : rib % 3 === 0
                ? '#263044'
                : rib % 3 === 1 || rib % 3 === -2
                  ? '#627886'
                  : '#404f64';
      c.fillRect(centre + i, y + row - Math.round(bend), 1.1, 2);
    }
  }
}

export function timberStation(c: C) {
  const bar = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  for (const x of [6, 73]) {
    for (let i = 0; i < 5; i++) bar(x + 3 + i * 3.6, 51, 0.9, 37, '#573440');
    for (const y of [62, 78, 87]) bar(x, y, 21, 1, '#573440');
    for (let i = 0; i < 4; i++) {
      bar(x + i * 5 + 1, 49, 4.6, 10 + (i % 2), '#203556');
      bar(x + i * 5 + 1, 56, 4.5, 0.7, '#ebdec1');
    }
    for (const u of [x - 1, x + 18]) {
      bar(u, 46, 3, 47, '#673538');
      bar(u, 46, 1, 44, '#e78c54');
      bar(u - 0.5, 89, 4, 5, '#4e4753');
    }
  }
  bar(3, 43, 94, 5, '#703431');
  for (let i = 5; i < 98; i += 4) bar(i, 44, 2, 3, '#e2af6d');
  eaves(c, 1, 35, 98, 8, 2);
}

export function theatreWings(c: C) {
  for (const x of [1, 71]) {
    for (const u of [x + 3, x + 24]) {
      c.fillStyle = '#622639';
      c.fillRect(u, 36, 3, 54);
      c.fillStyle = '#d85239';
      c.fillRect(u, 36, 1.8, 53);
      c.fillStyle = '#f7c578';
      for (const y of [40, 64, 88]) c.fillRect(u - 0.4, y, 3.8, 1.5);
    }
    eaves(c, x, 20, 28, 16, 6);
    eaves(c, x + 2, 57, 24, 7, 3);
  }
}

export function lanterns(c: C, id: string, t: number, night: number, w: number, h: number) {
  const opera = id === 'theatre';
  c.save();
  c.scale(w / 50, h / 50);
  c.translate(-50, -100);
  for (const x of opera ? [11, 21, 79, 89] : [6, 94]) {
    c.save();
    c.translate(x, opera ? 37 : 46);
    c.rotate(0.1 * Math.sin(t * 1.6 + x * 0.18));
    c.fillStyle = '#402736';
    c.fillRect(-0.35, 0, 0.7, 17);
    c.fillStyle = '#e49a42';
    c.fillRect(-0.45, 14, 1, 4);
    if (night > 0) {
      c.save();
      c.globalAlpha = night * 0.4;
      const light = c.createRadialGradient(0, 9, 0, 0, 9, 11);
      light.addColorStop(0, '#ffb934');
      light.addColorStop(1, '#ff853500');
      c.fillStyle = light;
      c.fillRect(-11, -2, 22, 22);
      c.restore();
    }
    c.fillStyle = '#572133';
    c.fillRect(-2, 3, 4, 12);
    for (const [a, b, color] of [
      [0, 0, '#831c32'],
      [0.4, 0.8, '#e3442c'],
      [1.2, 1.3, '#ff9434'],
    ] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(-a * 0.4, 9, (opera ? 2.45 : 3.1) - a, 5 - b, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#ffe797';
    for (const y of [4, 13]) c.fillRect(-1.6, y, 3.2, 0.7);
    c.restore();
  }
  c.restore();
}

// Keep the terrain variation deterministic and independent of prop placement.
export function dryCoast(c: C, coast: Path2D) {
  c.save();
  c.clip(coast);
  const sand = c.createRadialGradient(2000, 720, 130, 2000, 720, 530);
  sand.addColorStop(0, '#e4b575');
  sand.addColorStop(0.47, '#e4bf81ee');
  sand.addColorStop(0.71, '#cbb071a0');
  sand.addColorStop(1, '#e8c38000');
  c.fillStyle = sand;
  c.fillRect(1470, 190, 1060, 670);
  for (let i = 0; i < 1750; i++) {
    const x = 1500 + ((i * 617) % 912),
      y = 220 + ((i * 71 + i * i * 3) % 491);
    const strength = 1 - Math.hypot(2000 - x, 720 - y) / 520;
    if (strength < 0.04) continue;
    c.globalAlpha = strength * 0.66;
    c.fillStyle = i % 4 ? '#935b42' : '#996748';
    c.fillRect(x, y, 2 + (i % 4), 0.65);
    c.fillStyle = '#ffedb9';
    c.fillRect(x, y + 0.7, 2 + (i % 4), 0.7);
    if (i % 11 === 0) {
      for (let j = -2; j <= 2; j++) {
        c.fillStyle = j % 2 ? '#827645' : '#b7aa52';
        c.fillRect(x + j, y - 3 + Math.abs(j), 1, 3 - Math.abs(j));
      }
    }
  }
  c.restore();
}

// Reuse the host tree's checked footprint, wind pivot and shadow position.
const palms = new Map<string, HTMLCanvasElement>();
export function datePalm(sprite: { canvas: HTMLCanvasElement; ax: number; ay: number }, lean: number) {
  const { width, height } = sprite.canvas;
  const key = [width, height, sprite.ax, sprite.ay, lean].join('/');
  let crown = palms.get(key);
  if (crown) return crown;
  crown = document.createElement('canvas');
  crown.width = width;
  crown.height = height;
  const g = crown.getContext('2d')!;
  g.translate(sprite.ax, sprite.ay);
  g.scale(Math.min(sprite.ax, width - sprite.ax) / 17, sprite.ay / 40);
  g.fillStyle = '#37233b50';
  g.beginPath();
  g.ellipse(0, -1, 7, 1.8, 0, 0, Math.PI * 2);
  g.fill();
  for (let i = 0; i < 27; i++) {
    const u = Math.round(lean * 2 * Math.sin(i / 17));
    g.fillStyle = '#553949';
    g.fillRect(u - 2, -i - 1, 4, 1);
    g.fillStyle = i % 4 ? '#b1663d' : '#eeb35f';
    g.fillRect(u - 1, -i - 1, 2, 1);
  }
  g.translate(2 * lean, -26);
  for (const d of [-1, 1]) {
    for (const [span, rise, drop, base, light] of [
      [10, 4, 10, '#245344', '#498549'],
      [14, 10, 3, '#1d5351', '#69a444'],
      [10, 17, -6, '#25695b', '#a1bd4e'],
      [4, 14, -10, '#327950', '#aeca59'],
    ] as const) {
      for (let j = span; j >= 0; j--) {
        const f = j / span;
        const x = d * j,
          y = Math.round(f * (drop * f - rise * (1 - f) * 2));
        g.fillStyle = base;
        g.fillRect(x, y, 1, 2 + Math.floor(4 * (1 - f)) + (j % 2));
        g.fillStyle = light;
        g.fillRect(x, y, 1, 1 + (j % 3 === 0 ? 1 : 0));
      }
    }
    g.fillStyle = '#80432a';
    g.fillRect(d * 2 - 1, 1, 3, 4);
    g.fillStyle = '#f29636';
    g.fillRect(d * 2 - 1, 1, 2, 2);
  }
  palms.set(key, crown);
  return crown;
}

// A small trail gate at the bend in the forest path. The path remains
// visible through the posts, with the lanterns mounted on their outer faces.
export function trailGate(c: C, t: number, night: number) {
  const block = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  c.save();
  c.scale(2, 2);
  c.translate(111, 179);
  for (const x of [-10, 10]) {
    block(x - 2, -18, 4, 19, '#452735');
    block(x - 1.5, -17, 2, 16, '#bd4935');
    block(x - 1.5, -15, 0.8, 13, '#ed8047');
    block(x - 3, -3, 6, 5, '#414057');
    block(x - 2, -3, 4, 3, '#999890');
    block(x - 2, -3, 4, 0.8, '#ebe1be');
  }
  block(-16, -19, 32, 3, '#542735');
  block(-16, -19, 32, 1, '#ed6244');
  block(-13, -14, 26, 2, '#aa4030');
  block(-2, -18, 4, 6, '#653334');
  block(-1, -18, 2, 5, '#ecb354');
  eaves(c, -19, -25, 38, 6, 3);
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(sign * 14, -18);
    c.rotate(0.13 * Math.sin(t * 1.6 + sign));
    block(-0.4, 0, 0.8, 11, '#4e2837');
    block(-2, 3, 4, 6, '#442838');
    block(-2.6, 4, 5.2, 4, '#c73b32');
    block(-1.5, 4, 3, 4, '#ffb043');
    block(-0.5, 4, 1, 4, '#ffec93');
    if (night > 0) {
      const light = c.createRadialGradient(0, 6, 1, 0, 6, 9);
      light.addColorStop(0, '#ffba47bb');
      light.addColorStop(1, '#ffb63200');
      c.globalAlpha = night;
      c.fillStyle = light;
      c.fillRect(-9, -3, 18, 18);
    }
    c.restore();
  }
  c.restore();
}

// Folded slate and glass clerestories above the repair bays.
export function coachHouse(c: C) {
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  for (const x of [6, 73]) {
    for (let j = 0; j < 20; j++) {
      const width = 3 + j * 0.49;
      r(x + 10.5 - width, j + 2, width * 2, 1.3, j % 4 === 0 ? '#263146' : '#53647b');
      r(x + 10.5 - width, j + 2, 1, 1.2, '#d7c6a9');
      r(x + 9.5 + width, j + 2, 1, 1.2, '#242a3c');
    }
    r(x + 4, 10, 13, 9, '#292e45');
    for (let i = 0; i < 4; i++) {
      r(x + 5 + i * 3, 11, 2, 7, '#79aec2');
      r(x + 5 + i * 3, 11, 2, 2, '#cae9dc');
    }
    r(x - 1, 21, 23, 2, '#362f41');
    r(x - 1, 21, 23, 0.8, '#d98d58');
    r(x - 1, 43, 23, 4, '#3b3040');
    for (let j = 0; j < 11; j++) {
      r(x - 0.5 + 2 * j, 43, 2, 3, j % 2 ? '#f2dfb6' : '#b54a3d');
      r(x - 0.5 + 2 * j, 46, 2, 1, j % 2 ? '#99836b' : '#73323a');
    }
    for (const u of [x - 2, x + 22]) {
      r(u - 1, 52, 2, 40, '#8c5440');
      for (let j = 0; j < 10; j++) r(u - 1, 52 + j * 4, 2, 1, '#d29163');
      r(u - 1.5, 54, 3, 7, '#293040');
      r(u - 1, 55, 2, 4, '#ffca65');
    }
  }
}
