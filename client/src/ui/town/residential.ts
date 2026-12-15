import type { StreetLayer } from './frontage';
import { groundPitch } from './projection';

// Thresholds live on the same four-unit grid as the two district entrances.
// A broader cottage lane follows the ridge. Smaller terraces wrap the spring.
const cottages = [492, 532, 572, 612, 652, 712, 752, 792].map((x, i) => ({
  x,
  y: i % 3 === 2 ? -28 : -24,
  lane: -12,
  width: 38,
  district: 'suburb' as const,
}));
const terraces = [
  // Stagger the roofs and reserve a full path width beside the spring.
  [1240, 216, 220, 26],
  [1268, 216, 220, 26],
  [1296, 212, 220, 24],
  [1236, 264, 268, 32],
  [1236, 308, 316, 32],
  [1268, 312, 316, 23],
  [1292, 308, 316, 23],
].map(([x, y, lane, width]) => ({ x, y, lane, width, district: 'homes' as const }));
// Vertical extent is shared by the roof, pointer target and walk checks.
export const residences = [...cottages, ...terraces].map(house => ({
  ...house,
  height: Math.max(house.width, house.y > 300 ? 30 : 27),
}));
type House = (typeof residences)[number];

const spur = ({ x, y, lane }: Pick<House, 'x' | 'y' | 'lane'>) => [x, y, x, lane];
export const cottagePaths = [[492, -12, 792, -12], ...cottages.map(spur)];
export const terracePaths = [
  [1256, 220, 1296, 220],
  [1216, 268, 1256, 268],
  [1216, 316, 1296, 316],
  ...terraces.map(spur),
];

// Reserve enough space for both the building and a swaying tree crown.
export function residentialPlot(x: number, y: number) {
  return y < 0 ? x >= 456 && x <= 824 && y >= -74 : x >= 1208 && x <= 1316 && y >= 176 && y <= 342;
}

const schemes = [
  ['#ffd58d', '#bf5c3c', '#783635', '#337c7c'],
  ['#f7efe0', '#488398', '#31516f', '#b64b4c'],
  ['#a8cdac', '#65527f', '#393657', '#df854f'],
  ['#dc8972', '#394e71', '#222d52', '#177478'],
  ['#c5d6e0', '#478579', '#275764', '#b24b44'],
  ['#ffeeae', '#af5266', '#713754', '#4d668b'],
  ['#bbdfd2', '#bc7142', '#7a433b', '#385573'],
  ['#f5b69d', '#39788f', '#284467', '#793941'],
];
const ink = '#33283e',
  cream = '#fff2ca';
function elevation(house: House, variant: number) {
  const sprite = document.createElement('canvas');
  sprite.width = 120;
  sprite.height = 144;
  const c = sprite.getContext('2d')!;
  c.scale(3, 3);
  c.translate(20, 40);
  const [wall, tile, shade, door] = schemes[variant % schemes.length];
  const cottage = house.district === 'suburb';
  const style = variant % 4;
  const top = -24;
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const poly = (color: string, ...points: number[]) => {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
  };

  // Recessed windows with lintels, alternating shutters and planted sills.
  const windows: [number, number][] = [];
  function pane(x: number, y: number) {
    windows.push([x, y]);
    r(x - 1, y - 1, 8, 9, ink);
    r(x, y, 6, 6, '#58819d');
    r(x, y, 6, 1, '#a4d5dd');
    r(x + 2.5, y, 1, 6, cream);
    r(x, y + 3, 6, 0.7, cream);
    r(x - 1.5, y + 6, 9, 1, cream);
    if (style % 2) {
      for (const u of [x - 2, x + 6]) {
        r(u, y, 2, 6, door);
        for (let i = 0; i < 3; i++) r(u, y + i * 2, 2, 0.7, ink);
      }
    } else {
      r(x, y + 6, 6, 2, '#9b5039');
      for (let j = 0; j < 4; j++) {
        r(x + j * 1.5, y + 5, 1.5, 1.5, '#468041');
        r(x + j * 1.5, y + 4.4, 1, 1, j % 2 ? '#f67774' : cream);
      }
    }
  }

  poly('#34294044', -16, -2, 14, -9, 19, 1, 16, 3, -8, 2);
  r(-16, top, 32, -top, ink);
  r(-15, top, 30, -top - 2, wall);
  for (let y = top + 1; y < -3; y += 3) {
    r(-15, y, 30, 0.65, '#602f3c55');
    if (!cottage) for (let j = 0; j < 4; j++) r(-14 + j * 7 + (y % 2) * 3, y, 0.7, 3, '#893c4444');
  }
  r(12, top, 3, -top - 1, '#35234632');
  r(-15, -3, 30, 2, shade);
  for (const x of [-14, 12]) r(x, top, 2, -top - 2, cream);
  for (const x of [-12, 6]) pane(x, -12);
  if (top < -20) {
    pane(-12, -21);
    pane(6, -21);
    r(-15, -15, 30, 1, shade);
    r(-14, -14, 28, 1, cream);
  }
  r(-4, -13, 8, 13, ink);
  r(-3, -12, 6, 11, door);
  r(-2, -11, 4, 4, '#86b6c8');
  r(-2, -6, 4, 4, '#311d3644');
  r(1, -6, 1, 1, cream);
  r(-5, -1, 10, 2, ink);
  r(-4, -1, 8, 1, cream);
  poly(ink, -6, -12, -4, -15, 4, -15, 6, -12);
  r(-5, -13, 10, 1, tile);

  // Four distinct roof structures. Chimneys sit behind the nearer plane.
  const chimney = variant % 3 ? 9 : -12;
  r(chimney, top - 12, 4, 11, ink);
  r(chimney + 1, top - 11, 2, 9, '#b55942');
  r(chimney - 1, top - 13, 6, 2, cream);
  if (style === 0 || style === 2) {
    const peak = style === 0 ? -4 : 5;
    poly(ink, -18, top + 2, peak, top - 14, 18, top + 2);
    poly(tile, -15, top + 1, peak, top - 12, 15, top + 1);
    poly(shade, peak, top - 12, 15, top + 1, peak, top + 1);
    poly(wall, -11, top + 1, peak, top - 7, 11, top + 1);
    r(peak - 2, top - 5, 4, 5, ink);
    r(peak - 1, top - 4, 2, 3, '#f8cb73');
    if (style === 2) {
      poly(ink, -18, top + 2, -10, top - 7, -3, top + 2);
      poly(wall, -16, top + 1, -10, top - 5, -5, top + 1);
    }
  } else {
    const inset = style === 1 ? 6 : 1;
    poly(ink, -18, top + 1, -18 + inset, top - 10, 18 - inset, top - 10, 18, top + 1);
    poly(tile, -17, top, -17 + inset, top - 9, 17 - inset, top - 9, 17, top);
    for (let i = 0; i < 4; i++) {
      const w = 16 - ((4 - i) * inset) / 4;
      r(-w, top - 8 + i * 2, w * 2, 1, shade);
      r(-w, top - 8.5 + i * 2, w * 2, 0.5, '#fff0c966');
    }
    if (style === 1) {
      for (const x of [-6, 6]) {
        r(x - 3, top - 6, 6, 6, wall);
        r(x - 2, top - 5, 4, 4, ink);
        r(x - 1, top - 4, 2, 3, '#9cdce1');
        poly(ink, x - 5, top - 6, x, top - 11, x + 5, top - 6);
      }
    } else {
      r(-11, top - 8, 20, 7, '#233d60');
      for (let j = 0; j < 4; j++) r(-10 + j * 5, top - 7, 4, 5, '#4e79a1');
      r(-10, top - 5, 19, 0.6, '#bcdae4');
    }
  }
  r(-17, top + 1, 34, 2, ink);
  r(-17, top + 1, 34, 1, cream);
  if (cottage) {
    for (const d of [-1, 1]) {
      const u = d === 1 ? 6 : -17;
      r(u, 3, 11, 1, '#6a493c');
      for (let j = 0; j < 4; j++) {
        r(u + 3 * j, 0, 2, 5, '#cab18a');
        r(u + 3 * j, 0, 2, 1, cream);
      }
    }
  }
  // Raised beds and mailboxes sit inside the fence, out of the walking lane.
  if (cottage) {
    const bed = variant % 2 ? 6 : -16;
    r(bed, 1, 10, 3, '#653d37');
    for (let j = 0; j < 5; j++) {
      const px = bed + j * 2;
      r(px, 0, 2, 2, '#357054');
      r(px, -1, 1.5, 1.5, j % 2 ? '#fb795b' : '#f9d657');
    }
    const post = variant % 2 ? -8 : 8;
    r(post, -3, 1, 7, ink);
    r(post - 2, -4, 5, 4, ink);
    r(post - 1, -3, 3, 2, '#bf4439');
    r(post + 2, -5, 1, 3, '#ffd966');
  }
  return { sprite, windows, chimney, chimneyTop: top - 13 };
}

export function residentialLayers(): StreetLayer[] {
  return residences.map((house, i) => {
    const { x, y, width, height, district } = house;
    const { sprite, windows, chimney, chimneyTop } = elevation(house, i);
    return {
      x: x * 2,
      y: y * 2,
      paint(c, t, _openings, night = 0) {
        c.save();
        c.translate(x * 2, y * 2);
        c.scale(width / 18, height / (18 * groundPitch));
        c.drawImage(sprite, -20, -40, 40, 48);
        for (const [j, [u, v]] of windows.entries()) {
          if ((i + j) % 3 === 1) continue;
          c.globalAlpha = 0.25 + night * 0.72;
          c.fillStyle = '#ffcb6b';
          for (const a of [0, 3.5]) for (const b of [0, 3.5]) c.fillRect(u + a, v + b, 2.5, 2.5);
        }
        c.globalAlpha = 1;
        // A cat at the sill watches the lane, or a resident draws the shade.
        const phase = (t * 0.19 + i * 0.37) % 1;
        const [u, v] = windows[i % windows.length];
        if (i % 2 === 0) {
          const head = Math.sin(t * 0.7 + i) > 0 ? 1 : 0;
          c.fillStyle = ink;
          c.fillRect(u + 1 + head, v + 3, 3, 3);
          c.fillRect(u + 1 + head, v + 2, 1, 1);
          c.fillRect(u + 3 + head, v + 2, 1, 1);
          c.fillStyle = cream;
          c.fillRect(u + 3 + head, v + 4, 0.7, 0.7);
        } else {
          c.fillStyle = '#ab5645';
          c.fillRect(u, v, 6, 1 + Math.round(4 * Math.sin(Math.PI * phase) ** 8));
        }
        if (night > 0) {
          c.globalAlpha = night * 0.68;
          c.fillStyle = '#ffcc8055';
          c.fillRect(-5, -8, 10, 10);
          c.fillStyle = '#fff9ab';
          c.fillRect(-2, -11, 4, 4);
        }
        if (i % 3 !== 0) {
          c.fillStyle = '#ece8e080';
          for (let k = 0; k < 3; k++) {
            const p = (phase * 2 + k / 3) % 1;
            c.globalAlpha = 1 - p;
            c.fillRect(chimney + 1 + p * 5, chimneyTop - 1 - p * 8, 2 + p * 2, 1 + p * 2);
          }
        }
        c.restore();
      },
    };
  });
}
