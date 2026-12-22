import { mulberry32 } from '../../../../shared/hash';

type Kind = 'meadow' | 'forest' | 'sand' | 'rock';
type C = CanvasRenderingContext2D;
const tiles = new Map<Kind, HTMLCanvasElement>();
const patterns = new WeakMap<C, Map<Kind, CanvasPattern>>();

// Shared edge mask for autotile-style transitions. The mask is deterministic
// and world-relative so adjacent chunks produce the same blend at their seam.
export function terrainBlendMask(x: number, y: number, w: number, h: number, seed = 0) {
  const edge = Math.min(x - seed, y - seed, seed + w - x, seed + h - y);
  const wave = Math.sin((x + y + seed) * .17) * .08;
  return Math.max(0, Math.min(1, edge / 18 + wave));
}

function tile(kind: Kind) {
  const cached = tiles.get(kind);
  if (cached) return cached;
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  const rand = mulberry32(kind === 'meadow' ? 227 : kind === 'forest' ? 811 : kind === 'sand' ? 419 : 983);
  const base = kind === 'meadow' ? '#628b56' : kind === 'forest' ? '#3d694b' : kind === 'sand' ? '#d9b477' : '#69716f';
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  // Large low-frequency colour fields keep neighbouring terrain coherent while
  // avoiding the visible square repetition of small tile patches.
  for (let i = 0; i < 38; i++) {
    const x = rand() * size, y = rand() * size, r = 34 + rand() * 110;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    const dark = kind === 'sand' ? '#a9794b' : kind === 'rock' ? '#3d4549' : '#315844';
    const light = kind === 'sand' ? '#f2d39a' : kind === 'rock' ? '#b7b2a1' : '#a9bd6e';
    grad.addColorStop(0, (i % 3 ? dark : light) + '24');
    grad.addColorStop(1, 'transparent');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const count = kind === 'meadow' ? 2200 : kind === 'forest' ? 2800 : kind === 'sand' ? 1500 : 1300;
  for (let i = 0; i < count; i++) {
    const x = rand() * size, y = rand() * size, n = rand();
    if (kind === 'sand') {
      g.fillStyle = n < .5 ? '#f6d69a88' : '#a16e5280';
      g.fillRect(x, y, .7 + rand() * 2.8, .45 + rand() * .8);
      if (i % 47 === 0) { g.fillStyle = '#8b715d99'; g.fillRect(x, y - 2, 2.2, 1.4); }
      continue;
    }
    if (kind === 'rock') {
      g.fillStyle = n < .5 ? '#c1c0aeaa' : '#414b50aa';
      g.beginPath(); g.ellipse(x, y, 1.2 + rand() * 4, .6 + rand() * 2.2, rand() * 3, 0, Math.PI * 2); g.fill();
      continue;
    }
    const dark = kind === 'forest' ? '#1f4d3c' : '#2c633f';
    const green = kind === 'forest' ? '#5d9860' : '#7cac58';
    g.strokeStyle = n < .55 ? dark + 'b0' : green + 'bd';
    g.lineWidth = .55 + rand() * .8;
    g.beginPath();
    g.moveTo(x, y + 3 + rand() * 3);
    g.lineTo(x + (rand() - .5) * 2.2, y - 1 - rand() * 4);
    g.stroke();
    if (i % 31 === 0) {
      g.fillStyle = n < .5 ? '#f4d184cc' : '#f5e9c2bb';
      g.beginPath(); g.arc(x, y, 1.4 + rand() * 1.5, 0, Math.PI * 2); g.fill();
    }
    if (i % 83 === 0) {
      g.fillStyle = '#293d3455';
      g.beginPath(); g.ellipse(x + 2, y + 3, 4 + rand() * 4, 1.4, 0, 0, Math.PI * 2); g.fill();
    }
  }
  // Wrapped seams retain continuity when a camera crosses a terrain chunk.
  g.globalAlpha = .18;
  g.fillStyle = kind === 'sand' ? '#fff1be' : '#d6e5ad';
  for (let i = 0; i < 28; i++) {
    const x = i * 37 % size, y = i * 71 % size;
    g.fillRect(x, y, 3, 1);
    g.fillRect((x + size - 3) % size, y, 3, 1);
  }
  tiles.set(kind, canvas);
  return canvas;
}

export function terrainPattern(c: C, kind: Kind, scale = 1 / 3) {
  let cache = patterns.get(c);
  if (!cache) { cache = new Map(); patterns.set(c, cache); }
  const old = cache.get(kind);
  if (old) return old;
  const pattern = c.createPattern(tile(kind), 'repeat')!;
  pattern.setTransform(new DOMMatrix().scale(scale));
  cache.set(kind, pattern);
  return pattern;
}

export function paintOrganicGround(c: C, x: number, y: number, w: number, h: number, kind: Kind = 'meadow') {
  c.save();
  c.imageSmoothingEnabled = false;
  c.fillStyle = terrainPattern(c, kind);
  c.fillRect(x, y, w, h);
  const edge = c.createLinearGradient(x, y, x + w, y + h);
  edge.addColorStop(0, kind === 'sand' ? '#fff1be16' : '#d6e5ad12');
  edge.addColorStop(.5, 'transparent');
  edge.addColorStop(1, kind === 'rock' ? '#1b263616' : '#102d1612');
  c.fillStyle = edge;
  c.fillRect(x, y, w, h);
  c.restore();
}
