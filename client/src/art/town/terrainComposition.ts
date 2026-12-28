import { grid, terrainMaterials } from './worldStyle';
import { mulberry32 } from '../../../../shared/hash';

export type TerrainKind = 'meadow' | 'forest' | 'sand' | 'rock';
type Kind = TerrainKind;
type C = CanvasRenderingContext2D;
const tiles = new Map<Kind, HTMLCanvasElement>();
const patterns = new WeakMap<C, Map<string, CanvasPattern>>();

// Shared edge mask for autotile-style transitions. The mask is deterministic
// and world-relative so adjacent chunks produce the same blend at their seam.
export function terrainBlendMask(x: number, y: number, w: number, h: number, seed = 0) {
  const edge = Math.min(x - seed, y - seed, seed + w - x, seed + h - y);
  const wave = Math.sin((x + y + seed) * .17) * .08;
  return Math.max(0, Math.min(1, edge / 18 + wave));
}

/**
 * Pairwise autotile mask. The same world coordinate always gets the same
 * result, so a transition remains continuous when neighbouring chunks are
 * painted independently. Direction is encoded by the edge that receives the
 * destination material.
 */
export function terrainPairMask(x: number, y: number, w: number, h: number, from: TerrainKind, to: TerrainKind, seed = 0) {
  if (from === to) return 1;
  const pairSeed = seed + from.length * 17 + to.length * 31;
  // Keep the edge fixed in world space. A seed shifts the grain only.
  const distance = Math.min(x,y,w-x,h-y);
  const t = Math.max(0, Math.min(1,distance/18));
  const grain = Math.sin((x*.071 + y*.043 + pairSeed)*1.7);
  return t*t*(3-2*t) * (.86 + grain*.14);

}

export function terrainPairPattern(c: C, from: TerrainKind, to: TerrainKind, scale: number = grid.textureScale, seed = 0) {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  g.fillStyle = terrainPattern(g, from, 1);
  g.fillRect(0, 0, size, size);
  const image = g.createImageData(size, size);
  for (let y = 0; y < size; y += 2) for (let x = 0; x < size; x += 2) {
    const alpha = Math.round(terrainPairMask(x, y, size, size, from, to, seed) * 255);
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
      const i = ((y + dy) * size + x + dx) * 4;
      image.data[i] = 255; image.data[i + 1] = 255; image.data[i + 2] = 255; image.data[i + 3] = alpha;
    }
  }
  const mask = document.createElement('canvas');
  mask.width = mask.height = size;
  mask.getContext('2d')!.putImageData(image, 0, 0);
  const overlay = document.createElement('canvas');
  overlay.width = overlay.height = size;
  const o = overlay.getContext('2d')!;
  o.fillStyle = terrainPattern(o, to, 1);
  o.fillRect(0, 0, size, size);
  o.globalCompositeOperation = 'destination-in';
  o.drawImage(mask, 0, 0);
  g.drawImage(overlay, 0, 0);
  const pattern = c.createPattern(canvas, 'repeat')!;
  pattern.setTransform(new DOMMatrix().scale(scale));
  return pattern;
}

// Paint a feature at all periodic copies intersecting the tile. Sample its
// dimensions once so opposite edges (including corners) have identical ink.
export function wrapTerrainFeature(size:number,x:number,y:number,r:number,
  draw:(u:number,v:number)=>void){
  const dx=x<r?size:x+r>size?-size:0;
  const dy=y<r?size:y+r>size?-size:0;
  draw(x,y);
  if(dx)draw(x+dx,y);
  if(dy)draw(x,y+dy);
  if(dx&&dy)draw(x+dx,y+dy);
}

function tile(kind: Kind) {
  const cached = tiles.get(kind);
  if (cached) return cached;
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d', { willReadFrequently: true })!;
  const {base, seed} = terrainMaterials[kind];
  const rand = mulberry32(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  // Large low-frequency colour fields keep neighbouring terrain coherent while
  // avoiding the visible square repetition of small tile patches.
  for (let i = 0; i < 38; i++) {
    const x = rand() * size, y = rand() * size, r = 34 + rand() * 110;
    wrapTerrainFeature(size,x,y,r,(x,y)=>{
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      const dark = kind === 'sand' ? '#a9794b' : kind === 'rock' ? '#3d4549' : '#315844';
      const light = kind === 'sand' ? '#f2d39a' : kind === 'rock' ? '#b7b2a1' : '#a9bd6e';
      grad.addColorStop(0, (i % 3 ? dark : light) + '24');
      grad.addColorStop(1, 'transparent');
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    });
  }
  const count = kind === 'meadow' ? 2200 : kind === 'forest' ? 2800 : kind === 'sand' ? 1500 : 1300;
  for (let i = 0; i < count; i++) {
    const x = rand() * size, y = rand() * size, n = rand();
    if (kind === 'sand') {
      const w = .7 + rand() * 2.8, h = .45 + rand() * .8;
      wrapTerrainFeature(size,x,y,4,(u,v)=>{
        g.fillStyle = n < .5 ? '#f6d69a88' : '#a16e5280';
        g.fillRect(u, v, w, h);
        if (i % 47 === 0) { g.fillStyle = '#8b715d99'; g.fillRect(u, v - 2, 2.2, 1.4); }
      });
      continue;
    }
    if (kind === 'rock') {
      const w = 1.2 + rand() * 4, h = .6 + rand() * 2.2, angle = rand() * 3;
      g.fillStyle = n < .5 ? '#c1c0aeaa' : '#414b50aa';
      wrapTerrainFeature(size,x,y,6,(u,v)=>{
        g.beginPath(); g.ellipse(u, v, w, h, angle, 0, Math.PI * 2); g.fill();
      });
      continue;
    }
    const shadow = i % 83 === 0 ? 4 + rand() * 4 : 0;
    wrapTerrainFeature(size,x,y,10,(x,y)=>{
      const forest = kind === 'forest';
      const u = Math.floor(x), v = Math.floor(y);
      g.fillStyle = forest ? '#13384494' : '#37693883';
      g.fillRect(u-2,v,6,1);
      g.fillRect(u-1,v-2,2,2);
      g.fillRect(u+2,v-3,1,3);
      g.fillStyle = forest ? '#92bf69aa' : '#d7ec75bb';
      g.fillRect(u-2,v-3,2,1);
      g.fillRect(u+2,v-4,2,1);
      if (i % (forest ? 45 : 17) === 0) {
        g.fillStyle = n < .33 ? '#ff8b9b' : '#fffbe2';
        g.fillRect(u-2,v-5,6,2);
        g.fillRect(u,v-7,2,6);
        g.fillStyle='#ffae35';
        g.fillRect(u,v-5,2,2);
      }
      if (shadow) {
        g.fillStyle = '#293d3455';
        g.beginPath(); g.ellipse(x + 2, y + 3, shadow, 1.4, 0, 0, Math.PI * 2); g.fill();
      }
    });
  }
  // Wrapped seams retain continuity when a camera crosses a terrain chunk.
  g.globalAlpha = .18;
  g.fillStyle = kind === 'sand' ? '#fff1be' : '#d6e5ad';
  for (let i = 0; i < 28; i++) {
    const x = i * 37 % size, y = i * 71 % size;
    wrapTerrainFeature(size,x,y,3,(u,v)=>g.fillRect(u-3,v,6,1));
  }
  tiles.set(kind, canvas);
  return canvas;
}

export function terrainPattern(c: C, kind: Kind, scale: number = grid.textureScale) {
  let cache = patterns.get(c);
  if (!cache) { cache = new Map(); patterns.set(c, cache); }
  const key = kind + ":" + scale;
  const old = cache.get(key);
  if (old) return old;
  const pattern = c.createPattern(tile(kind), 'repeat')!;
  pattern.setTransform(new DOMMatrix().scale(scale));
  cache.set(key, pattern);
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
