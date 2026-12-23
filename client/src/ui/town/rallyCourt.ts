import { tools } from '../../world/render/drawingTools';

// The waterfront club's forecourt has a clear opening on the south side,
// aligned with the walk from the promenade. Cache masonry separately from wind.
const paving = new Map<string, HTMLCanvasElement>();
const ink = '#30283c';
function masonry(w: number, h: number) {
  const key = w + 'x' + h;
  const cached = paving.get(key);
  if (cached) return cached;
  const tile = document.createElement('canvas');
  tile.width = w;
  tile.height = h;
  const c = tile.getContext('2d')!;
  const { box, oval } = tools(c);
  box(0, 0, w, h, '#816052');
  const tones = ['#d49870', '#d9a77a', '#cd8968', '#e5b484', '#da9a71'];
  for (let y = 0; y < h; y += 6) {
    for (let x = -(y % 12); x < w; x += 12) {
      box(x, y, 11, 5, tones[(x + 12 + y * 3 + Math.floor(x / 24)) % 5]);
      box(x, y, 11, 1, '#ffdea199');
      box(x + 1, y + 4, 3, 1, '#723d3926');
    }
  }
  // Travertine coping, green glazed border and two inset brass lines.
  for (const [inset, color] of [
    [0, '#614442'],
    [1, '#ffe0ab'],
    [3, '#894b42'],
    [5, '#216364'],
    [8, '#f8c578'],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = inset === 5 ? 3 : 1;
    c.beginPath();
    c.roundRect(inset + 0.5, inset + 0.5, w - 2 * inset - 1, h - 2 * inset - 1, Math.max(1, 10 - inset));
    c.stroke();
  }
  for (const x of [w / 2 - 14, w / 2 + 12]) box(x, h - 9, 2, 9, '#ffdd9b');
  for (let i = 0; i < 3; i++) {
    box(w / 2 - 12, h - 9 + i * 3, 24, 3, '#935648');
    box(w / 2 - 12, h - 9 + i * 3, 24, 2, '#ffe3b4');
  }
  for (const side of [-1, 1]) {
    const x = w / 2 + side * (w / 2 - 18);
    // Limewashed planter with projecting cap and side returns.
    oval(x + 2, h / 2 + 10, 13, 4, '#3f2a4a55');
    box(x - 11, h / 2 - 9, 22, 19, ink);
    box(x - 10, h / 2, 20, 9, '#ac6150');
    box(x - 9, h / 2 + 2, 18, 2, '#efaa68');
    box(x - 12, h / 2 - 2, 24, 4, ink);
    box(x - 11, h / 2 - 2, 22, 3, '#f4cd8a');
    box(x - 9, h / 2 - 1, 18, 1, '#fff6bc');
    for (let i = 0; i < 5; i++) {
      const u = x - 8 + i * 4,
        v = h / 2 - 6 - (i % 2) * 2;
      oval(u, v, 4, 5, '#1b493d');
      oval(u - 1, v - 1, 3, 3, '#528947');
      box(u - 2, v - 3, 3, 1, '#b4ce57');
    }
    const pole = x - side * 10;
    box(pole - 1, 4, 3, h / 2 - 10, ink);
    box(pole, 5, 1, h / 2 - 12, '#ffc561');
    box(pole - 1, 3, 3, 3, '#ffdf84');
  }
  // Ambient occlusion under the table legs.
  oval(w / 2 + 1, h / 2 + 15, 29, 6, '#39243e42');
  paving.set(key, tile);
  return tile;
}

export function rallyCourt(c: CanvasRenderingContext2D, w: number, h: number, t: number) {
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(masonry(w, h), -w / 2, -h / 2);
  const { box } = tools(c);
  for (const side of [-1, 1]) {
    const x = side * (w / 2 - 18);
    for (let i = 0; i < 4; i++) {
      const u = x - 8 + i * 5 + Math.round(Math.sin(t * 2 + i)),
        v = -8 - (i % 2) * 2;
      box(u, v - 1, 2, 4, side < 0 ? '#ec4665' : '#ffd765');
      box(u - 1, v, 4, 2, side < 0 ? '#ff8b89' : '#efa947');
      box(u, v, 1, 1, '#fff4bf');
    }
    // Inward pennants cast a moving fold below the gold braid.
    for (let i = 0; i < 14; i++) {
      const u = x - side * (11 + i),
        v = -h / 2 + 7 + Math.round(Math.sin(i * 0.41 - t * 3 + side));
      const length = 8 - Math.floor(i / 2);
      box(u, v, 1, length + 1, ink);
      box(u, v, 1, length, side < 0 ? '#b43652' : '#126876');
      box(u, v, 1, 1, '#ffcf6d');
      if (i === 3 || i === 4) box(u, v + 1, 1, length - 1, '#fff0c3');
    }
  }
  c.restore();
}
