import { propSprite } from '../../world/render/props';
// Keep the little masonry courses and animal silhouettes aligned at every map zoom.
const plots = new Map<string, { canvas: HTMLCanvasElement; frame: number }>();

export function sanctuary(
  c: CanvasRenderingContext2D,
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
) {
  const zoo = id === 'zoo',
    width = zoo ? 106 : 81,
    height = zoo ? 66 : 80;
  let plot = plots.get(id);
  if (!plot) {
    const canvas = document.createElement('canvas');
    canvas.width = width * 3;
    canvas.height = height * 3;
    canvas.getContext('2d')!.scale(3, 3);
    plot = { canvas, frame: -1 };
    plots.set(id, plot);
  }
  const frame = Math.floor(t * 8);
  if (plot.frame !== frame) {
    paint(plot.canvas.getContext('2d')!, zoo, width, height, frame / 8);
    plot.frame = frame;
  }
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(plot.canvas, x - w / 2, y - h, w, h);
  c.restore();
}

function paint(c: CanvasRenderingContext2D, zoo: boolean, w: number, h: number, t: number) {
  const ink = '#29243b',
    sun = '#fff0bb',
    mid = Math.floor(w / 2);
  function r(x: number, y: number, a: number, b: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), a, b);
  }
  function oval(x: number, y: number, a: number, b: number, color: string) {
    for (let j = -b; j <= b; j++) {
      const dx = Math.round(a * Math.sqrt(1 - (j / (b + 0.4)) ** 2));
      r(x - dx, y + j, 2 * dx + 1, 1, color);
    }
  }
  function flowers(x: number, y: number) {
    oval(x, y, 3, 1, '#285148');
    for (const k of [-2, 0, 2]) {
      const top = y - (k ? 2 : 4);
      r(x + k, top, 1, y - top, '#97bc55');
      r(x + k, top, 2, 2, k === 0 ? '#ffee94' : zoo ? '#ed734b' : '#ce6897');
      r(x + k, top, 1, 1, '#fff0d6');
    }
  }
  c.clearRect(0, 0, w, h);
  const grass = zoo ? '#88b449' : '#48786a';
  c.fillStyle = grass;
  c.beginPath();
  c.roundRect(0, 0, w, h, 7);
  c.fill();
  for (let j = 0; j < 165; j++) {
    const x = (j * 73 + j * j * 7) % w,
      y = (j * 41 + Math.floor(j / 5)) % h;
    r(x, y, 2, 1, j % 3 ? '#12293624' : '#ffff942f');
  }
  // Stagger the joints of the branching walk.
  const cross = zoo ? 46 : 47;
  for (let j = 24; j < h; j += 3) {
    const half = Math.abs(j - cross) <= 4 ? mid - 7 : 5;
    r(mid - half, j, half * 2 + 1, 3, zoo ? '#bd895a' : '#756777');
    for (let i = mid - half - (j % 2) * 3; i <= mid + half; i += 7) {
      const start = Math.max(i, mid - half);
      const end = Math.min(i + 6, mid + half + 1);
      r(start, j, end - start, 2, (i + j) % 3 ? (zoo ? '#efc77d' : '#b4a195') : zoo ? '#ffda89' : '#cbb7a4');
    }
  }
  for (const side of [-1, 1]) {
    const left = side < 0 ? 0 : mid + 6;
    for (const y of [5, h - 3]) {
      r(left, y - 2, mid - 5, 4, ink);
      r(left, y - 1, mid - 5, 1, zoo ? '#cf8151' : '#81778a');
      for (let x = left + 1; x < left + mid - 5; x += zoo ? 7 : 3) {
        r(x, y - 4, zoo ? 4 : 1, 7, ink);
        if (zoo) {
          r(x + 1, y - 3, 2, 6, '#915039');
          r(x + 1, y - 3, 2, 1, '#ffdb8d');
        } else r(x, y - 5, 1, 1, '#e1ae62');
      }
    }
    for (const x of [mid + side * 13, mid + side * (mid - 7)]) {
      flowers(x, h - 7);
      flowers(x + 2, cross - 6);
    }
  }

  if (zoo) {
    function tree(x: number, y: number) {
      const tree = propSprite({ kind: 'tree', x, y, seed: x * 47 });
      c.save();
      c.translate(x, y);
      c.transform(0.55, 0, 0.026 * Math.sin(t * 1.6 + x), 0.55, 0, 0);
      c.drawImage(tree.canvas, -tree.ax, -tree.ay);
      c.restore();
    }
    for (let i = 0; i < 220; i++) {
      const x = 2 + ((i * 19.7) % 100),
        y = 8 + ((i * 13.8) % 50);
      if (Math.abs(x - mid) < 6 || Math.abs(y - cross) < 5) continue;
      c.fillStyle = i % 3 ? '#388242' : '#def274';
      c.fillRect(x, y, 0.5, 1.3);
      c.fillRect(x + 0.6, y + 0.5, 0.4, 0.7);
    }
    oval(24, 28, 21, 12, '#a67b45');
    oval(24, 27, 21, 12, '#ffcf77');
    oval(78, 28, 23, 12, '#427448');
    oval(78, 27, 22, 12, '#ffe49a');
    oval(78, 27, 21, 11, '#66decb');
    oval(78, 25, 20, 10, '#328aaa');
    oval(78, 26, 19, 9, '#4eb8cb');
    tree(10, 28);
    tree(52, 26);
    tree(97, 30);
    for (let i = 0; i < 10; i++)
      r(62 + ((i * 7) % 30) + Math.sin(t * 3 + i), 24 + ((i * 5) % 12), 3, 1, '#a8f6df');

    function duck(x: number, y: number, dir: number, color: string) {
      oval(x, y + 1, 6, 1, '#297b9d');
      r(x - 3, y + 2, 6, 1, '#cefff3');
      oval(x, y - 1, 4, 2, color);
      r(x - dir * 4, y - 3, 2, 2, color);
      oval(x + dir * 3, y - 4, 2, 2, color);
      r(x + dir * 3, y - 5, 1, 1, ink);
      r(x + dir * 5 - 1, y - 4, 3, 1, '#fc853a');
      r(x - 2, y - 1, 4, 1, '#e2af62');
    }
    duck(77 + Math.sin(t) * 9, 25 + Math.cos(t) * 2, Math.cos(t) > 0 ? 1 : -1, '#fff6db');
    duck(80 + Math.sin(t - 0.8) * 9, 32 + Math.cos(t - 0.8), Math.cos(t - 0.8) > 0 ? 1 : -1, '#ffd04e');

    // Giraffe browses the canopy. Its neck bends with the head.
    oval(25, 31, 9, 2, '#cc8b4e');
    const gold = '#ffa735',
      spot = '#914230';
    for (const x of [20, 23, 28, 31]) {
      r(x, 23, 2, 8, spot);
      r(x, 24, 1, 5, gold);
      r(x, 30, 2, 2, ink);
    }
    oval(26, 21, 7, 4, spot);
    oval(26, 20, 7, 4, gold);
    const bend = Math.round(2 * Math.sin(t * 1.6));
    for (let i = 0; i < 14; i++) {
      const x = 28 + ((3 + bend) * i) / 13;
      r(x, 20 - i, 5, 1, spot);
      r(x + 1, 20 - i, i % 4 < 2 ? 2 : 4, 1, gold);
    }
    for (const x of [21, 25, 28]) r(x, 18 + (x % 3) * 2, 2, 2, spot);
    const head = 33 + bend;
    for (const k of [-2, 1]) r(head + k, 2, 1, 5, spot);
    r(head - 5, 5, 4, 2, spot);
    oval(head, 7, 3, 3, gold);
    oval(head + 3, 9, 3, 2, '#ffde8e');
    r(head + 1, 6, 1, 2, ink);
    r(head + 5, 8, 1, 1, spot);
    r(19, 20, 1, 5, spot);
    r(18 + Math.sin(t * 5), 24, 2, 3, ink);

    for (const x of [3, 58]) {
      r(x, 37, 45, 3, '#60373a');
      r(x, 37, 45, 1, '#fec474');
      for (let i = 0; i <= 40; i += 10) {
        r(x + i, 34, 4, 8, '#67393a');
        r(x + i + 1, 35, 2, 6, '#bf7041');
        r(x + i, 34, 4, 1, '#ffe6ad');
      }
    }
    for (const x of [19, 86]) {
      oval(x, 57, 10, 2, '#658939');
      for (let i = -7; i <= 7; i += 4) flowers(x + i, 57 + (i % 3));
    }
    // A tortoise patrols the feeding fence, with a second at the pond.
    for (const [x, y] of [
      [24 + Math.sin(t * 0.72) * 7, 34],
      [73 + Math.cos(t * 0.56) * 8, 37],
    ]) {
      const facing = y === 34 ? Math.cos(t * 0.72) : -Math.sin(t * 0.56);
      oval(x, y, 6, 1, '#405534');
      for (const d of [-1, 1]) r(x + d * 3, y - 1 + Math.sin(t * 5) * d, 2, 2, ink);
      oval(x + Math.sign(facing) * 5, y - 2, 2, 2, '#accc5b');
      oval(x, y - 2, 5, 3, '#334431');
      oval(x, y - 3, 4, 2, '#79983e');
      r(x - 2, y - 4, 2, 1, '#e1c363');
      r(x + 1, y - 3, 2, 1, '#c7c75d');
    }
    // Hopping rabbits stay on the lawn below the visitors' crosswalk.
    for (const side of [-1, 1]) {
      const phase = t * 2 + side;
      const x = 53 + side * (26 + 8 * Math.sin(phase * 0.4));
      const y = 56 - Math.max(0, Math.sin(phase * 3)) * 3;
      oval(x, 57, 5, 1, '#35432785');
      oval(x, y - 1, 4, 2, ink);
      oval(x, y - 2, 4, 2, side > 0 ? '#ead4ad' : '#f3f5dc');
      oval(x + side * 3, y - 3, 3, 2, '#fff8e2');
      r(x + side * 4, y - 4, 1, 1, ink);
      for (const ear of [1, 4]) r(x + side * ear, y - 8, 1, 4, '#ffe9db');
      r(x - side * 5, y - 3, 2, 2, '#fff9de');
    }
    for (let i = 0; i < 5; i++) {
      const x = (i % 2 ? 15 : 86) + 7 * Math.sin(t + i * 4),
        y = 49 + 4 * Math.cos(t * 1.3 + i);
      c.fillStyle = i % 2 ? '#ff8b38' : '#9af2ff';
      for (const d of [-1, 1]) c.fillRect(x + d * (0.9 + 0.5 * Math.sin(t * 9)), y, 1, 1.6);
      c.fillStyle = ink;
      c.fillRect(x + 0.3, y + 0.5, 0.6, 1.5);
    }
    // Painted timber gate with a paw crest.
    for (const x of [42, 60]) {
      r(x, 50, 5, 15, ink);
      r(x + 1, 51, 3, 13, '#ac5c38');
      r(x + 1, 52, 1, 10, '#ffba5d');
    }
    r(39, 48, 29, 6, ink);
    r(40, 48, 27, 4, '#b75332');
    r(41, 47, 25, 2, '#ff9d38');
    oval(53, 49, 6, 5, '#6c3435');
    oval(53, 51, 2, 1, sun);
    for (const x of [50, 53, 56]) r(x - 1, x === 53 ? 45 : 47, 2, 2, sun);
    return;
  }

  const slate = '#51476b',
    stone = '#918998',
    trim = '#d5c7bb';
  function crossAt(x: number, y: number, color: string) {
    r(x, y, 1, 6, color);
    r(x - 2, y + 2, 5, 1, color);
  }
  function cypress(x: number, y: number, size: number) {
    oval(x, y, 5, 2, '#305250');
    r(x - 1, y - size, 3, size, '#493441');
    c.save();
    c.translate(x, y);
    c.transform(1, 0, Math.sin(t * 1.65 + x * 0.4) * 0.068, 1, 0, 0);
    c.translate(-x, -y);
    oval(x, y - size - 2, 5, size, '#203749');
    oval(x - 1, y - size - 4, 4, size - 1, '#295858');
    oval(x - 2, y - size - 6, 2, size - 3, '#4e8980');
    r(x - 2, y - size - 9, 1, 4, '#93ac7b');
    c.restore();
  }
  for (const s of [-1, 1]) {
    cypress(mid + s * 33, 32, 13);
    cypress(mid + s * 24, 26, 10);
    for (const y of [40, 67]) {
      for (const i of [0, 1]) {
        const x = mid + s * (14 + i * (y === 40 ? 14 : 11));
        oval(x, y, 6, 2, '#2e514d');
        r(x - 5, y - 2, 11, 3, ink);
        r(x - 4, y - 2, 9, 2, stone);
        if (i) {
          oval(x, y - 9, 4, 4, slate);
          r(x - 4, y - 9, 9, 7, slate);
          oval(x - 1, y - 9, 3, 3, trim);
          r(x - 4, y - 9, 7, 6, trim);
          crossAt(x - 1, y - 10, slate);
        } else {
          r(x - 2, y - 14, 5, 12, slate);
          r(x - 5, y - 11, 11, 4, slate);
          r(x - 2, y - 14, 3, 11, trim);
          r(x - 5, y - 11, 10, 2, trim);
        }
        flowers(x + s * 4, y + 1);
      }
    }
    cypress(mid + s * 36, 72, 10);
    const x = mid + s * 7;
    r(x - 2, 68, 5, 11, ink);
    r(x - 1, 70, 3, 7, stone);
    r(x - 2, 69, 5, 1, trim);
    oval(x, 66, 2, 3, ink);
    oval(x, 66, 1, 2, '#ffb444');
    r(x, 65, 1, 2, sun);
  }

  function spire(x: number, base: number, size: number) {
    for (let i = 0; i <= size; i++) {
      const y = base - 2 * (size - i);
      r(x - i - 1, y, 2 * i + 3, 3, ink);
      r(x - i, y, 2 * i + 1, 2, slate);
      r(x - i, y, i, 2, '#716294');
      r(x - i, y, 1, 1, '#b8a8ca');
    }
    crossAt(x, base - size * 2 - 5, '#ffcd72');
  }

  oval(40, 39, 20, 3, '#29494c');
  for (const x of [26, 54]) {
    r(x - 4, 19, 9, 21, ink);
    r(x - 3, 20, 7, 18, stone);
    r(x - 3, 21, 1, 17, trim);
    r(x - 1, 23, 3, 9, slate);
    r(x, 24, 1, 6, '#ffd092');
    spire(x, 18, 5);
  }
  r(30, 21, 21, 19, ink);
  r(31, 22, 19, 16, stone);
  for (let j = 0; j < 5; j++) {
    r(31, 23 + 3 * j, 19, 1, '#7b7489');
    r(32 + 3 * (j % 2), 24 + 3 * j, 3, 1, trim);
  }
  spire(40, 23, 9);
  for (let i = 0; i < 8; i++) {
    r(39 - i, 17 + i, 2 * i + 3, 2, trim);
    r(40 - i, 18 + i, 2 * i + 1, 2, '#827790');
  }
  oval(40, 23, 4, 4, ink);
  oval(40, 23, 3, 3, '#ce799b');
  r(40, 20, 1, 7, slate);
  r(37, 23, 7, 1, slate);
  oval(40, 23, 1, 1, sun);
  for (let j = 0; j <= 4; j++) {
    r(39 - j, 28 + j, 2 * j + 3, 7, trim);
    r(40 - j, 29 + j, 2 * j + 1, 8, ink);
  }
  for (const x of [37, 41]) {
    r(x, 33, 3, 6, '#804455');
    r(x + 1, 35, 1, 1, '#ffc66a');
  }
  for (let i = 0; i < 3; i++) {
    r(34 - i, 39 + 2 * i, 13 + 2 * i, 2, slate);
    r(34 - i, 39 + 2 * i, 13 + 2 * i, 1, trim);
  }
  for (const side of [-1, 1]) {
    const x = mid + side * 25 + Math.sin(t * 0.92) * 5,
      y = 49 + Math.sin(t * 2 + side) * 2;
    oval(x, y + 3, 6, 2, '#34334b88');
    oval(x, y - 5, 4, 5, '#d7fafdce');
    r(x - 4, y - 5, 8, 6, '#d7fafdbe');
    for (const u of [-2, 1]) r(x + u, y - 6, 1, 2, ink);
    for (const u of [-4, -1, 2]) r(x + u, y + 1, 2, 1 + Math.sin(t * 3 + u), '#b2ddec');
  }
  for (let i = 0; i < 13; i++) {
    const x = 6 + ((i * 23) % 69) + Math.sin(i + t) * 3,
      y = 16 + ((i * 19) % 57) + Math.cos(i + t * 1.5) * 3;
    if (Math.sin(t * 2 + i * 7) > 0) {
      oval(x, y, 2, 2, '#ffec8628');
      r(x, y, 1, 1, '#fff797');
    }
  }
}
