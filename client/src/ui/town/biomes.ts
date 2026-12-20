import { mulberry32 } from '../../../../shared/hash';
import { datePalm } from './regional';
import { foliage } from '../../art/town/horticulture';

type C = CanvasRenderingContext2D;
type Sprite = { canvas: HTMLCanvasElement; ax: number; ay: number };

// Use the same signed distances on both sides of the headland tile. The
// shoulders follow the valley west of the cave and the airport access road.
export function snowDepth(x: number, y: number) {
  const west = 811 + 26 * Math.sin(y / 51) + 10 * Math.cos(y / 13) + 0.13 * y;
  const east = 1972 + 0.83 * Math.min(y, 0) + 32 * Math.cos(y / 32);
  const foot = 142 + 12 * Math.cos(x / 39) + 5 * Math.sin(x / 9);
  return Math.min(foot - y, x - west, east - x);
}

export function aridity(x: number, y: number) {
  const d = Math.hypot((x - 2090) * 0.79, 698 - y) + 18 * Math.sin(x / 47 + y / 30);
  const t = Math.min(1, Math.max(0, (535 - d) / 340));
  return t * t * (3 - 2 * t);
}

// A small field of stepped colour and ice shelves, rendered once below
// paving. World-space sample points keep the ridgeline continuous at y=0.
export function snowfield(c: C, north: boolean) {
  const first = north ? -308 : 0;
  const end = north ? 4 : 184;
  const palette = ['#7aaf993b', '#93b4a857', '#98bfb898', '#b6d2d3cd', '#bedbe5', '#c8e4f5'];
  for (let y = first; y < end; y += 4) {
    let last = -1, start = 740;
    for (let x = 740; x <= 2080; x += 4) {
      const d = snowDepth(x, y);
      const band = Math.max(-1, Math.min(5, Math.floor((d + 28) / 9)));
      if (band === last) continue;
      if (last >= 0) {
        c.fillStyle = palette[last];
        c.fillRect(start, y, x - start, 4);
      }
      last = band;
      start = x;
    }
  }
  const rand = mulberry32(1962);
  for (let i = 0; i < 4600; i++) {
    const x = Math.floor(755 + rand() * 1300), y = Math.floor(rand() * 498 - 306);
    const w = 2 + rand() * 11, h = 1 + rand() * 2.5;
    if (y < first - 6 || y > end + 6) continue;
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
const volumetricTrees = new Map<string, HTMLCanvasElement>();

// Preserve the existing sprite footprint while adding a high-resolution
// volumetric treatment. The original bitmap remains the silhouette and these
// passes add contact shadow, rounded light, rim light and depth bands.
function volumetricTree(base: HTMLCanvasElement, s: Sprite, pine: boolean, variant: number) {
  const key = [base, s.ax, s.ay, pine, variant].join(':');
  const cached = volumetricTrees.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = base.width; canvas.height = base.height;
  const c = canvas.getContext('2d')!;
  c.imageSmoothingEnabled = true;
  c.drawImage(base, 0, 0);
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = '#09152555';
  c.beginPath(); c.ellipse(s.ax + 2, s.ay - 1, Math.max(6, s.ax * .68), Math.max(1.7, s.ay * .075), 0, 0, Math.PI * 2); c.fill();
  c.restore();
  const top = Math.max(2, s.ay * .12), center = s.ax;
  c.save();
  c.globalCompositeOperation = 'screen';
  if (pine) {
    for (let layer = 0; layer < 4; layer++) {
      const y = top + layer * (s.ay * .15);
      const w = Math.max(4, s.ax * (.22 + layer * .13));
      const g = c.createLinearGradient(center - w, y, center + w, y + s.ay * .28);
      g.addColorStop(0, '#d7ffd02d'); g.addColorStop(.46, '#b7f5a00d'); g.addColorStop(1, '#071f2d3d');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(center, y - 3); c.lineTo(center - w, y + s.ay * .27); c.lineTo(center + w, y + s.ay * .27); c.closePath(); c.fill();
    }
  } else {
    const g = c.createRadialGradient(center - s.ax * .3, top + s.ay * .2, 0, center, top + s.ay * .3, s.ax * .9);
    g.addColorStop(0, variant % 2 ? '#fff5bd62' : '#f9ffd05b');
    g.addColorStop(.42, '#c7ff9a20'); g.addColorStop(1, '#12282d00');
    c.fillStyle = g; c.beginPath(); c.ellipse(center, top + s.ay * .24, s.ax * .82, s.ay * .38, 0, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; c.strokeStyle = '#f9ffd03d'; c.lineWidth = .7;
  c.beginPath(); c.moveTo(center - s.ax * .45, top + 2); c.quadraticCurveTo(center - s.ax * .18, top - 1, center + s.ax * .18, top + 1); c.stroke(); c.restore();
  volumetricTrees.set(key, canvas);
  return canvas;
}
function deciduous(s: Sprite, birch: boolean, variant: number) {
  const { width, height } = s.canvas;
  const key = [width, height, s.ax, s.ay, birch, variant].join('/');
  const cached = trees.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext('2d')!;
  c.translate(s.ax, s.ay);
  c.scale(Math.min(s.ax, width - s.ax) / 16, s.ay / 42);
  c.fillStyle = '#1c203846';
  c.beginPath();
  c.ellipse(0, -1, 10, 2.2, 0, 0, Math.PI * 2);
  c.fill();
  const palette = birch
    ? ['#214855', '#35635d', '#548365', '#9cba65', '#e1dc8a']
    : ['#562c47', '#932f41', '#c7472f', '#ed7e2a', '#ffbc51'];
  const rand = mulberry32(42 + variant);
  for (let i = 0; i < 30; i++) {
    const x = Math.round(Math.sin(i / 7) * (variant - 1));
    c.fillStyle = '#422f3c';
    c.fillRect(x - 2, -i - 1, 5, 1);
    c.fillStyle = birch ? '#bbbfd0' : '#815040';
    c.fillRect(x - 1, -i - 1, 3, 1);
    c.fillStyle = birch ? '#fff7df' : '#c4824e';
    c.fillRect(x - 1, -i - 1, 1, 1);
    if (i % 4 === 1) {
      c.fillStyle = '#473441';
      c.fillRect(x - (i % 8 === 1 ? 2 : 0), -i - 1, 2, 1);
    }
    if (i >= 7 && i < 17) {
      c.fillStyle = birch ? '#eee5c6' : '#694041';
      c.fillRect(Math.floor((i - 7) * 0.75) - 1, -i - 1, 2, 1);
      c.fillRect(-Math.floor((i - 7) * 0.75), -i - 4, 2, 1);
    }
  }
  for (let row = 0; row < 5; row++) {
    const span = (birch ? 6 : 9) * (1 - row / 5);
    for (let j = -2; j <= 2; j++) {
      const x = Math.round((j / 2) * span + rand() * 2 - 1);
      const y = Math.round(-17 - row * 4.5 + Math.abs(j) + rand() * 2);
      const r = (birch ? 4 : 5) + Math.floor(rand() * 2);
      for (let k = -r; k <= r; k++) {
        const half = Math.floor(Math.sqrt(r * r - k * k) + rand());
        c.fillStyle = palette[k > r - 2 ? 0 : k > 1 ? 1 : k > -2 ? 2 : 3];
        c.fillRect(x - half, y + k, half * 2 + 1, 1);
        c.fillStyle = palette[k < -1 ? 4 : 2];
        c.fillRect(x - half, y + k, 1 + Math.floor(rand() * 2), 1);
      }
    }
  }
  trees.set(key, canvas);
  return canvas;
}

// Keep each original tree's foot, wind animation, bounds and clearance checks.
export function regionalTree(s: Sprite, pine: boolean, x: number, y: number) {
  const n = Math.abs(Math.sin(x * 13.42 + y * 38.1) * 4331) % 1;
  const depth = snowDepth(x, y);
  let base: HTMLCanvasElement;
  if (depth > 4 + 16 * n && pine) base = foliage(s.canvas, 'snow');
  else if (depth > -110 * n && depth < 22) base = deciduous(s, true, Math.floor(3 * n));
  else if (aridity(x, y) > 0.12 + n * 0.7) base = datePalm(s, n > 0.5 ? 1 : -1);
  else if (x < 480 && y < 285 && n < 0.28) base = deciduous(s, false, Math.floor(10 * n));
  else if (pine) base = s.canvas;
  else base = foliage(s.canvas, x > 1280 && y > 170 ? 'orchard' : n < 0.31 ? 'blossom' : 'leaf');
  return volumetricTree(base, s, pine, Math.floor(n * 7));
}

// Dry grass first, then windblown sand. The caller clips to its own land
// outline, so neither the dunes nor the shadows end at the tile boundary.
export function dryCoast(c: C) {
  c.save();
  for (let y = 132; y < 760; y += 8) {
    for (let x = 1384; x < 2496; x += 8) {
      const t = aridity(x, y);
      if (!t) continue;
      c.globalAlpha = t;
      c.fillStyle = '#d7bd73';
      c.fillRect(x, y, 8, 8);
      c.globalAlpha = t * t * 0.86;
      c.fillStyle = '#edb777';
      c.fillRect(x, y, 8, 8);
    }
  }
  const rng = mulberry32(721);
  for (let i = 0; i < 7200; i++) {
    const x = 1410 + rng() * 1070, y = 160 + rng() * 560;
    const t = aridity(x, y);
    if (t < 0.05) continue;
    c.globalAlpha = t * 0.68;
    const length = i % 23 === 0 ? 12 : 2 + i % 4;
    c.fillStyle = '#ab6c44';
    c.fillRect(x, y, length, 0.65);
    c.fillStyle = '#ffe4a0';
    c.fillRect(x - 1, y + 0.7, length + 1, 0.7);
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
