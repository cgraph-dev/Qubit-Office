import { TILE } from '../api';
import { grid, materials as library } from './worldStyle';
import { drawFloor } from '../index';
import type { Finish } from '../../world/layout/roomStyle';
import { pavingStone } from './exteriorPlans';
import { terrainPairPattern, terrainPattern, type TerrainKind } from './terrainComposition';

// One room tile spans eight landscape units (sixteen simulation pixels).
// Use a repeating chunk set instead of allocating a world-sized floor.
const materials = new Map<string, CanvasPattern>();
const transitions = new Map<string, CanvasPattern>();
const paving = {
  civic: library.plaza, theatre: library.theatre, crystal: library.crystal, studio: library.commercial,
  coast: library.waterfront, hearth: library.residential, grove: library.garden, transit: library.industrial,
  promenade: library.sidewalk, grass: library.grass, street: library.asphalt,
};
export function groundFinish(c: CanvasRenderingContext2D, style: Finish | 'grass' | 'promenade' | 'street') {
  const cached = materials.get(style);
  if (cached) return cached;
  const tile = document.createElement('canvas');
  tile.width = tile.height = TILE * (style === 'grass' ? 64 : 16);
  const g = tile.getContext('2d')!;
  if (style === 'grass') {
    g.fillStyle = terrainPattern(g, 'meadow', 1);
    g.fillRect(0,0,tile.width,tile.height);
  } else if (style === 'street') {
    // Let HQ's seeded aggregate show through a common bitumen wash. Keep
    // contrast below the level of lane paint and remove random overlay dots.
    drawFloor(g,'street',0,0,tile.width,tile.height,{seed:227});
    g.fillStyle=library.asphalt.base+'e8';
    g.fillRect(0,0,tile.width,tile.height);
  } else {
    drawFloor(g, paving[style].texture, 0, 0, tile.width, tile.height, { seed: paving[style].seed });
    const [, light] = pavingStone[style === 'promenade' ? 'civic' : style];
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = paving[style].base;
    g.globalAlpha = .52;
    g.fillRect(0,0,tile.width,tile.height);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = light;
    g.globalAlpha = .19;
    g.fillRect(0,0,tile.width,tile.height);
  }
  const pattern = c.createPattern(tile,'repeat')!;
  pattern.setTransform(new DOMMatrix().scale(paving[style].scale));
  materials.set(style,pattern);
  return pattern;
}

/** Use the same pairwise material system at authored biome boundaries. */
export function groundTransition(c: CanvasRenderingContext2D, from: TerrainKind, to: TerrainKind, seed = 0) {
  const key = `${from}:${to}:${seed}`;
  const cached = transitions.get(key);
  if (cached) return cached;
  const pattern = terrainPairPattern(c, from, to, grid.textureScale, seed);
  transitions.set(key, pattern);
  return pattern;
}

// Render directly in world space so adjacent lots share the same tile phase.
// Only planted beds have rounded corners. Hard surfaces meet flush.
export function lotFloor(c: CanvasRenderingContext2D, style: Parameters<typeof groundFinish>[1],
  x: number, y: number, width: number, height: number, corner = 3) {
  if (width <= 0 || height <= 0) return;
  const m=c.getTransform();
  if(!m.b && !m.c && m.a>0 && m.d>0 &&
    ((x+width)*m.a+m.e<0 || x*m.a+m.e>c.canvas.width ||
     (y+height)*m.d+m.f<0 || y*m.d+m.f>c.canvas.height)) return;
  c.save();
  c.fillStyle = groundFinish(c, style);
  if (style === 'grass') {
    const radius = Math.min(3, corner, width/2, height/2);
    // Keep the blend inside the parcel bounds so the neighboring sidewalk
    // remains authoritative at the seam. The shared meadow pattern and a
    // translucent inner rim remove the hard green rectangle without overflow.
    c.beginPath(); c.roundRect(x, y, width, height, radius); c.fill();
    c.clip();
    c.strokeStyle = '#6f986b55'; c.lineWidth = 4; c.stroke();
    c.strokeStyle = '#294f4090'; c.lineWidth = 1.5; c.stroke();
  } else {
    c.fillRect(x, y, width, height);
  }
  c.restore();
}
