import { materials } from '../../art/town/worldStyle';
import { silhouette } from '../../art/town/silhouette';
import { mulberry32 } from '../../../../shared/hash';
import { datePalm } from './regional';
import { finishes } from '../../world/layout/roomStyle';

type C = CanvasRenderingContext2D;
type Sprite = { canvas: {width:number;height:number}; ax: number; ay: number };

// Use the same signed distances on both sides of the headland tile. The
// shoulders follow the valley west of the cave and the airport access road.
export function snowDepth(x: number, y: number) {
  const west = 418 + 26 * Math.sin(y / 51) + 10 * Math.cos(y / 13) + 0.035 * y;
  const east = 1972 + 0.03 * Math.min(y, 0) + 32 * Math.cos(y / 32);
  const foot = -1060 + 65 * Math.cos(x / 108) + 21 * Math.sin(x / 23);
  return Math.min(foot - y, x - west, east - x);
}

export function aridity(x: number, y: number) {
  const d = Math.hypot((x - 2090) * 0.79, 698 - y) + 18 * Math.sin(x / 47 + y / 30);
  const t = Math.min(1, Math.max(0, (535 - d) / 340));
  return t * t * (3 - 2 * t);
}

// Cover the full summit cache. The caller clips the snow to dry land.
// Leave a full transition band outside each of the oscillating shoulders.
export function snowfield(c: Pick<C,'fillStyle'|'fillRect'|'beginPath'|'ellipse'|'fill'>, first:number) {
  const end = -920, left=244, right=2080;
  const palette = ['#6f9c6955','#7aaf993b', '#93b4a857', '#98bfb898', '#b6d2d3cd', '#bedbe5', materials.snow.base];
  for (let y = first; y < end; y += 4) {
    let last = -1, start = left;
    for (let x = left; x <= right; x += 4) {
      const d = snowDepth(x, y);
      const band = Math.max(-1, Math.min(palette.length - 1, Math.floor((d + 50) / 12)));
      if (band === last) continue;
      if (last >= 0) {
        c.fillStyle = palette[last];
        c.fillRect(start, y, x - start, 4);
      }
      last = band;
      start = x;
    }
  }
  const rand = mulberry32(materials.snow.seed);
  for (let i = 0; i < Math.round((end-first)*9); i++) {
    const x = Math.floor(left + rand() * (right-left)), y = Math.floor(first + rand() * (end-first));
    const w = 2 + rand() * 11, h = 1 + rand() * 2.5;
    const d = snowDepth(x, y);
    if (d < -27) continue;
    if (d < 21) {
      c.fillStyle = i % 2 ? '#456c6866' : '#ffffde8c';
      c.fillRect(x - 1, y - 1, 4, 1);
      c.fillRect(x, y - 3, 1, 2);
      if (d < -10 || i % 3) continue;
    } else if (i % 3) continue;
    c.fillStyle = '#739cc43d';
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#faffffac';
    c.beginPath();
    c.ellipse(x - 1, y - 1, w, h * 0.85, 0, 0, Math.PI * 2);
    c.fill();
  }
}

const trees = new Map<string, HTMLCanvasElement>();
// Draw the canopy at three samples per sprite pixel. Its world footprint
// and foot anchor stay fixed for culling, wind and door clearance.
export function regionalTree(s: Sprite, pine: boolean, x: number, y: number, irrigated=false) {
  const n = Math.abs(Math.sin(x * 13.42 + y * 38.1) * 4331) % 1;
  const depth = snowDepth(x, y);
  if (!irrigated && aridity(x, y) > .12 + n * .7) return datePalm(s, n > .5 ? 1 : -1);
  const frost = depth > 4 + 16 * n;
  const variant = Math.floor(n * 7);
  const kind = pine ? (frost ? 'snow' : 'fir') :
    x < 480 && y < 285 && n < .28 ? 'maple' : n < (y< -120?.10:.31) && !frost ? 'cherry' : 'grove';
  const { width, height } = s.canvas;
  const key = [kind, variant, width, height, s.ax, s.ay].join('/');
  const cached = trees.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = width * 3;
  canvas.height = height * 3;
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  c.scale(3, 3);
  c.translate(s.ax, s.ay);
  // Reserve the outer leaf tips and the top antialiasing sample in the atlas.
  c.scale(Math.min(s.ax, width - s.ax) / 17, s.ay / 43);
  const rand = mulberry32(42 + variant);
  function oval(u: number, v: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(u, v, w, h, 0, 0, Math.PI * 2);
    c.fill();
  }
  oval(2, -1, 12, 1.8, '#17233d49');
  oval(0, -1, 6, 1.3, '#13224068');
  for (const d of [-1, 0, 1]) {
    c.beginPath();
    c.moveTo(d * 3, -1);
    c.lineTo(0, -5);
    c.lineTo(0, -12);
    c.lineTo(d * 9, -23);
    for (const [w, color] of [[4, '#362338'], [2.4, '#85503c'], [.7, '#ecad6b']] as const) {
      c.lineWidth = w;
      c.strokeStyle = color;
      c.stroke();
    }
  }
  if (pine) {
    const tiers = 3 + variant % 2;
    for (let row = 0; row < tiers; row++) {
      const t = row / (tiers - 1), base = -5 - t * 21;
      for (const d of [-1, 1]) {
        const w = 13 - t * 7 + rand() * 1.8;
        const tip = base - 15 - rand();
        const edge = Array.from({ length: 10 }, (_, j) =>
          base - j * .36 + (j % 2 ? -rand() * 3 : rand()));
        for (let layer = 0; layer < 3; layer++) {
          const lift = layer === 0 ? 0 : layer === 1 ? 1 : 2 + rand();
          c.fillStyle = layer === 0 ? '#183148' : layer === 1 ? (d < 0 ? '#27816a' : '#1f4c51') :
            frost ? (d < 0 ? '#fffaf0' : '#a1c8ea') : (d < 0 ? '#6bb77d' : '#379272');
          c.beginPath();
          c.moveTo(0, tip);
          c.quadraticCurveTo(d * w * .5, base - 5 - lift, d * w, base - 3 - lift);
          for (let j = 9; j >= 0; j--) c.lineTo(d * w * j / 10, edge[j] - lift);
          c.closePath();
          c.fill();
        }
        c.save();
        c.translate(0, tip);
        c.scale(d * w / 12, 1);
        silhouette(c, 'M0 4L5 10L2 8L4 12L0 8ZM5 9L10 12L7 11Z', frost ? '#678ac780' : '#10354588');
        c.restore();
      }
    }
  } else {
    const colors = kind === 'maple' ? ['#652e40', '#bf4436', '#f68435', '#ffda72'] :
      kind === 'cherry' ? ['#762e58', '#d65778', '#ff9fa9', '#ffedf0'] :
      [finishes.grove[0], '#28765a', '#69a952', finishes.grove[3]];
    for (let row = 0; row < 5; row++) {
      const count = (kind === 'maple' ? [2,4,4,3,1] :
        kind === 'cherry' ? [3,4,4,4,3] : [3,4,4,3,2])[row];
      for (let j = 0; j < count; j++) {
        const u = (j - (count - 1) / 2) * 6 + rand() - .5;
        const v = -15 - row * 4.65 + Math.abs(u) * .22 + rand();
        const r = (kind === 'maple' ? 4.4 : 4.7) + rand();
        c.save();
        c.translate(u, v);
        c.scale(j % 2 ? r : -r, r);
        if (kind === 'maple') {
          silhouette(c,'M0 1L-.37 .52L-1 .61L-.8 .16L-1 -.21L-.54 -.19L-.65 -.76L-.25 -.53L0 -1.12L.28 -.56L.81 -.77L.62 -.16L1 -.24L.77 .22L.94 .55L.31 .63Z',colors[1],colors[0],.15);
          silhouette(c,'M-.9 -.1L-.45 -.06L-.51 -.56L-.16 -.35L0 -.94L.22 -.31L.63 -.58L.44 -.04L.8 -.1L.12 .29L0 .78L-.08 .21Z',colors[2]);
        } else if (kind === 'cherry') {
          silhouette(c,'M-.89 .18Q-1.23 -.49 -.62 -.56Q-.38 -1.16 .05 -.77Q.67 -1.12 .68 -.49Q1.22 -.21 .88 .3Q.74 .92 .1 .74Q-.61 1.16 -.89 .18Z',colors[1],colors[0],.14);
          silhouette(c,'M-.88 -.08Q-.83 -.63 -.52 -.45Q-.31 -1 .07 -.62Q.62 -.89 .55 -.36Q.91 -.28 .82 .02Q.33 -.24 .17 .17Q-.11 -.13 -.37 .26Q-.5 -.23 -.88 -.08Z',colors[2]);
        } else {
        silhouette(c, 'M-1 .35L-.86 -.08L-1 -.18L-.62 -.7L-.46 -.67L-.22 -1L0 -.87L.35 -1L.56 -.68L.84 -.63L.8 -.43L1 -.18L.88 .05L1 .41L.7 .43L.64 .74L.34 .68L.13 .98L-.15 .82L-.49 .96L-.54 .63L-.87 .62L-.72 .39Z', colors[1], colors[0], .14);
        silhouette(c, 'M-.9 -.18L-.53 -.64L-.22 -.91L.05 -.74L.33 -.9L.79 -.37L.43 -.45L.6 -.08L.2 -.24L-.03 .21L-.24 -.12L-.72 .15L-.57 -.27Z', colors[2]);
        }
        c.restore();
        for (let k = 0; k < 18; k++) {
          const angle = rand() * Math.PI * 2, radius = Math.sqrt(rand()) * (r - .7);
          const a = Math.cos(angle) * radius, b = Math.sin(angle) * radius;
          const x = u + a, y = v + b, span = .7 + rand();
          c.fillStyle = colors[b + a * .38 < -2 ? 3 : b < 1 ? 2 : 1];
          c.beginPath();
          c.moveTo(x - span, y + .5);
          c.lineTo(x, y - .78);
          c.lineTo(x + span, y - .5);
          c.lineTo(x, y + .7);
          c.fill();
        }
      }
    }
  }
  trees.set(key, canvas);
  return canvas;
}

// Dry grass first, then windblown sand. The caller clips to its own land
// outline, so neither the dunes nor the shadows end at the tile boundary.
export function dryCoast(c: C) {
  c.save();
  const sand = c.createRadialGradient(2090, 698, 120, 2090, 698, 585);
  sand.addColorStop(0, '#f5bc83');
  sand.addColorStop(.4, '#fad293ed');
  sand.addColorStop(.74, '#dcbe7788');
  sand.addColorStop(1, '#dfba7100');
  c.fillStyle = sand;
  c.fillRect(1400, 110, 1250, 670);
  const rng = mulberry32(721);
  for (let i = 0; i < 7200; i++) {
    const x = 1410 + rng() * 1070, y = 160 + rng() * 560;
    const t = aridity(x, y);
    if (t < 0.05) continue;
    c.globalAlpha = t * 0.68;
    if (i % 29 === 0) {
      const w = 12 + rng() * 23;
      c.beginPath();
      c.moveTo(x - w, y);
      c.quadraticCurveTo(x, y - 9, x + w, y - 2);
      c.quadraticCurveTo(x, y - 4, x - w, y);
      c.fillStyle = '#bc724540';
      c.fill();
      c.strokeStyle = '#fff1be7a';
      c.lineWidth = .45;
      c.stroke();
    } else {
      c.fillStyle = i % 2 ? '#9d624976' : '#fff1ba';
      c.fillRect(x, y, .5 + rng(), .55);
    }
    if (i % 7 === 0 && t < 0.93) {
      c.globalAlpha = 0.84;
      for (let j = -2; j <= 2; j++) {
        c.fillStyle = j % 2 ? '#687540' : '#b5ab50';
        c.fillRect(x + j, y - 3 + Math.abs(j), 1, 3 - Math.abs(j));
      }
    }
  }
  c.restore();
}

export function paving(x: number, y: number) {
  const shade = Math.abs(Math.sin(x * 53 + y * 79) * 320) % 1;
  if (shade < aridity(x, y)) return shade < 0.3 ? '#c4784c95' : '#f2b567ab';
  if (snowDepth(x, y) > -60 * shade) return shade < 0.4 ? '#8090a38c' : '#abbdd287';
  if (x + 0.4 * y < 590 + 125 * shade && y < 235 + 65 * shade)
    return shade < 0.4 ? '#77697685' : '#99989a7a';
  if (x < 480 + 120 * shade && y > 320 + 110 * shade)
    return shade < 0.37 ? '#9b7e7399' : '#cbb49aad';
  return shade < 0.33 ? '#fff7dd3c' : '#c2987314';
}
