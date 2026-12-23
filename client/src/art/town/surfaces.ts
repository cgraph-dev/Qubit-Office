import { TILE } from '../api';
import { cityScale } from './cityScale';
import { drawFloor, type FloorKind } from '../index';
import type { Finish } from '../../world/layout/roomStyle';
import { pavingStone } from './exteriorPlans';
import { terrainPairPattern, terrainPattern, type TerrainKind } from './terrainComposition';

// One room tile spans eight landscape units (sixteen simulation pixels).
// Use a repeating chunk set instead of allocating a world-sized floor.
const materials = new Map<string, CanvasPattern>();
const transitions = new Map<string, CanvasPattern>();
const paving: Record<Finish, FloorKind> = {
  civic: 'marble', theatre: 'marble', crystal: 'marble', studio: 'tile_white',
  coast: 'wood', hearth: 'wood', grove: 'sidewalk', transit: 'concrete',
};

export function groundFinish(c: CanvasRenderingContext2D, style: Finish | 'grass' | 'promenade' | 'street') {
  const cached = materials.get(style);
  if (cached) return cached;
  const tile = document.createElement('canvas');
  tile.width = tile.height = TILE * (style === 'grass' ? 32 : 16);
  const g = tile.getContext('2d')!;
  if (style === 'grass') {
    g.fillStyle = terrainPattern(g, 'meadow');
    g.fillRect(0,0,tile.width,tile.height);
  } else if (style === 'street') {
    // Let HQ's seeded aggregate show through a common bitumen wash. Keep
    // contrast below the level of lane paint and remove random overlay dots.
    drawFloor(g,'street',0,0,tile.width,tile.height,{seed:227});
    g.fillStyle='#40445be8';
    g.fillRect(0,0,tile.width,tile.height);
  } else {
    drawFloor(g, style === 'promenade' ? 'sidewalk' : paving[style], 0, 0, tile.width, tile.height, { seed: 227 });
    const [stone, light] = pavingStone[style === 'promenade' ? 'civic' : style];
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = stone;
    g.globalAlpha = .52;
    g.fillRect(0,0,tile.width,tile.height);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = light;
    g.globalAlpha = .19;
    g.fillRect(0,0,tile.width,tile.height);
  }
  const pattern = c.createPattern(tile,'repeat')!;
  pattern.setTransform(new DOMMatrix().scale(style === 'promenade' ? 1 : 1/cityScale.plan));
  materials.set(style,pattern);
  return pattern;
}

/** Use the same pairwise material system at authored biome boundaries. */
export function groundTransition(c: CanvasRenderingContext2D, from: TerrainKind, to: TerrainKind, seed = 0) {
  const key = `${from}:${to}:${seed}`;
  const cached = transitions.get(key);
  if (cached) return cached;
  const pattern = terrainPairPattern(c, from, to, .5, seed);
  transitions.set(key, pattern);
  return pattern;
}

// Feather alpha only. HQ tile joints stay crisp, and the surface beneath
// a garden or court supplies the other colour at every edge. One reusable
// scratch buffer keeps the cost bounded even on the long resort boardwalk.
let scratch: HTMLCanvasElement | undefined;
export function lotFloor(c: CanvasRenderingContext2D, style: Parameters<typeof groundFinish>[1],
  x: number, y: number, width: number, height: number, feather = 7) {
  if (width <= 0 || height <= 0) return;
  const m=c.getTransform();
  if(!m.b && !m.c && m.a>0 && m.d>0 &&
    ((x+width)*m.a+m.e<0 || x*m.a+m.e>c.canvas.width ||
     (y+height)*m.d+m.f<0 || y*m.d+m.f>c.canvas.height)) return;
  const edge = Math.min(width/2,height/2,feather);
  const buffer = scratch ??= document.createElement('canvas');
  const scale = 2;
  const w = Math.ceil(width*scale), h = Math.ceil(height*scale);
  if (buffer.width < w) buffer.width = w;
  if (buffer.height < h) buffer.height = h;
  const g = buffer.getContext('2d')!;
  g.clearRect(0,0,w,h);
  g.save();
  g.setTransform(scale,0,0,scale,-x*scale,-y*scale);
  g.fillStyle = groundFinish(g,style);
  g.fillRect(x,y,width,height);
  g.globalCompositeOperation = 'destination-in';
  for (const [dx,dy] of [[width,0],[0,height]]) {
    const mask = g.createLinearGradient(x,y,x+dx,y+dy);
    const f = edge/(dx+dy);
    mask.addColorStop(0,'#0000');
    mask.addColorStop(f*.25,'#0002');
    mask.addColorStop(f*.75,'#000d');
    mask.addColorStop(f,'#000');
    mask.addColorStop(1-f,'#000');
    mask.addColorStop(1-f*.75,'#000d');
    mask.addColorStop(1-f*.25,'#0002');
    mask.addColorStop(1,'#0000');
    g.fillStyle = mask;
    g.fillRect(x,y,width,height);
  }
  g.restore();
  c.drawImage(buffer,0,0,width*scale,height*scale,x,y,width,height);
}
