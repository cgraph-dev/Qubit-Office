import { tools } from '../../world/render/drawingTools';

type C = CanvasRenderingContext2D;
const ink = '#37334b',
  foam = '#faffed',
  timber = '#8b5040',
  coral = '#e55144';

// Seven seconds between leaving the stool and returning for the incident.
// Cross both channels on the planks, pause by the falls and swim west.
const trail = [
  [0, 289, 97],
  [1, 304, 155],
  [2, 354, 155],
  [2.6, 354, 155],
  [3.4, 354, 201],
  [5.4, 255, 201],
  [6.3, 247, 151],
  [7, 289, 97],
];
export function wetlandAt(age: number) {
  let i = 1;
  while (i < trail.length - 1 && age > trail[i][0]) i++;
  const [start, x, y] = trail[i - 1],
    [end, u, v] = trail[i];
  const f = Math.max(0, Math.min(1, (age - start) / (end - start)));
  const dir = i === 2 ? 'right' : i === 5 ? 'left' : i >= 6 || i === 3 ? 'up' : 'down';
  return { x: x + (u - x) * f, y: y + (v - y) * f, dir, watching: i === 3 } as const;
}

export function wetlands(c: C, t: number) {
  const { box: r, oval } = tools(c);
  // Twin tidal outlets under the footbridge.
  for (const x of [318, 341]) {
    oval(x, 157, 11, 19, '#9b9558');
    r(x - 6, 138, 12, 42, '#269d99');
    r(x - 4, 145, 5, 39, '#69dfcb');
    oval(x, 161, 7, 6, '#846550');
    oval(x, 162, 5, 4, '#174655');
    for (let i = 0; i < 3; i++) r(x - 4, 165 + ((t * 12 + i * 6) % 18), 7, 1, foam);
    for (const d of [-1, 1]) {
      const u = x + d * 8;
      r(u, 132, 2, 14, '#54763c');
      r(u, 130, 2, 6, '#a24e27');
      r(u + 2, 138, 2, 8, '#92b345');
    }
  }
  for (const [x, y] of [
    [346, 137],
    [354, 132],
    [363, 130],
    [371, 138],
    [366, 145],
  ]) {
    oval(x, y, 9, 7, '#405465');
    oval(x - 1, y - 3, 7, 4, '#87969b');
    r(x - 5, y - 7, 7, 2, '#90ad55');
  }
  r(349, 129, 13, 16, '#48bdcd');
  for (let i = 0; i < 4; i++) r(350 + i * 3, 129 + ((t * 24 + i * 7) % 13), 2, 4, foam);
  oval(355, 145, 10 + Math.sin(t * 7), 3, '#bffff0');
  r(300, 152, 60, 10, timber);
  for (let x = 300; x < 360; x += 5) {
    r(x, 150, 4, 9, '#e8a962');
    r(x, 150, 4, 2, '#ffde90');
    r(x + 1, 157, 1, 1, timber);
  }
  for (const x of [300, 327, 357]) {
    r(x, 145, 3, 9, timber);
    r(x, 145, 3, 2, foam);
  }

  // High chair with a striped shade and a ladder beside the court.
  for (const x of [16, 28]) r(x, 116, 3, 29, timber);
  for (let i = 0; i < 4; i++) r(17, 121 + i * 6, 12, 2, foam);
  r(13, 114, 21, 5, coral);
  r(14, 101, 2, 14, ink);
  for (let i = 0; i < 5; i++) r(10 + i * 5, 98 + Math.abs(i - 2), 5, 6, i % 2 ? foam : coral);

  // The wash removes the outer towers before the next build.
  const build = Math.min(1, (t % 14) / 5, (14 - (t % 14)) / 2);
  oval(120, 165, 23, 4, '#c98949');
  for (const x of [107, 120, 133]) {
    const h = Math.round(build * (x === 120 ? 18 : 11));
    if (!h) continue;
    r(x - 6, 165 - h, 13, h, '#b97338');
    r(x - 6, 165 - h, 10, h, '#f3bc61');
    for (let j = -6; j <= 4; j += 5) r(x + j, 162 - h, 3, 4, '#ffe9a7');
    if (h > 9) oval(x, 163, 2, 4, '#8e4a31');
    if (h > 15) {
      r(x, 136, 1, 12, timber);
      r(x + 1, 136, 7, 4, coral);
    }
  }
  const bx = 73 + Math.round(6 * Math.sin(t * 0.8)),
    by = 201 + Math.round(2 * Math.cos(t * 2));
  oval(bx, by, 10, 2, '#b3f8e9');
  r(bx - 5, by - 9, 10, 9, coral);
  r(bx - 5, by - 6, 10, 3, foam);
  r(bx - 1, by - 14, 2, 5, ink);
  for (let j = 0; j < 3; j++) {
    const x = ((t * 19 + j * 19) % 430) - 22,
      y = 26 + (j % 2) * 8 + 4 * Math.sin(t + j);
    for (const d of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const v = y + Math.round(i * Math.sin(t * 5 + j) * 0.6 - Math.sin(i * 0.6) * 2);
        r(x + d * i, v, 2, 3, ink);
        r(x + d * i, v, 2, 2, foam);
      }
  }
}

// The same lit ferry passes the marina first and the beach one reach later.
export function ferryAt(hour: number, t: number, beach: boolean) {
  if (hour < 19 || hour >= 20) return;
  const x = (t % 60) * 20 - 35 - (beach ? 560 : 0);
  return x < -31 || x > 420 ? undefined : x;
}

export function lastFerry(c: C, hour: number, t: number, beach: boolean) {
  const x = ferryAt(hour, t, beach);
  if (x === undefined) return;
  const { box: r } = tools(c);
  const y = 216 + Math.round(Math.sin(t * 3));
  r(x - 35, y, 36, 2, '#bdffef');
  r(x, y - 12, 24, 12, ink);
  r(x + 3, y - 17, 4, 6, coral);
  r(x - 2, y - 13, 28, 2, foam);
  for (let i = 0; i < 4; i++) r(x + 2 + i * 6, y - 9, 3, 4, '#ffd85d');
  for (let i = 0; i < 5; i++) r(x - 2 + i, y - 3 + i, 34 - 2 * i, 1, i < 2 ? foam : coral);
}
