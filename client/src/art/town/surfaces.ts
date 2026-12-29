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
const textures=new Map<string,HTMLCanvasElement>();
export type GroundSpace = readonly [left:number,top:number,width:number,height:number];
const placements=new WeakMap<CanvasRenderingContext2D,ReturnType<typeof groundMatrix>>();
export function groundMatrix([left,top,w,h]:GroundSpace,width:number,height:number) {
  const x=width/w, y=height/h;
  return {a:grid.textureScale*x,d:grid.textureScale*y,e:-left*x,f:-top*y};
}

// Register once when a local artwork cache is created. The pattern maps
// world pixels back into that artwork, independent of camera or backing size.
export function registerGround(c:CanvasRenderingContext2D,space:GroundSpace,width:number,height:number) {
  placements.set(c,groundMatrix(space,width,height));
}

export function groundFinish(c: CanvasRenderingContext2D, style: Finish | 'grass' | 'promenade' | 'street') {
  const m=placements.get(c);
  const key=m ? [style,m.a,m.d,m.e,m.f].join('/') : style;
  const cached = materials.get(key);
  if (cached) return cached;
  let tile=textures.get(style);
  if(!tile){
    tile=buildTexture(style);
    textures.set(style,tile);
  }
  const pattern = c.createPattern(tile,'repeat')!;
  pattern.setTransform(m ?? new DOMMatrix().scale(paving[style].scale));
  materials.set(key,pattern);
  return pattern;
}

function buildTexture(style:keyof typeof paving) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = TILE * (style === 'grass' ? 64 : 16);
  const g = tile.getContext('2d', { willReadFrequently:true })!;
  if (style === 'grass') {
    g.fillStyle = terrainPattern(g, 'meadow', 1);
    g.fillRect(0,0,tile.width,tile.height);
  } else if (style === 'promenade' || style === 'civic') {
    // Match joint spacing at the plaza edge. Start alternate rows half a
    // slab offscreen so the running bond crosses the texture seam.
    const width=2*TILE;
    g.fillStyle='#b89d7b';
    g.fillRect(0,0,tile.width,tile.height);
    for(let row=0;row<tile.height/TILE;row++){
      const y=row*TILE;
      for(let x=-(row%2)*TILE;x<tile.width;x+=width){
        // The two visible halves of a wrapping slab share the same grain.
        const column=((x+tile.width)%tile.width)/TILE;
        const seed=(row*71+column*31+row*column*7)%97;
        g.fillStyle=library.plaza.base;
        g.fillRect(x,y,width-1,TILE-1);
        const sheen=g.createLinearGradient(x,y,x+12,y+TILE);
        sheen.addColorStop(0,'#fffbee48');
        sheen.addColorStop(.42,seed%3?'#fff5cd18':'#9862460c');
        sheen.addColorStop(1,'#91573816');
        g.fillStyle=sheen;g.fillRect(x,y,width-1,TILE-1);
        for(let i=0;i<4;i++){
          g.fillStyle=i%2?'#fffae941':'#9767401a';
          g.fillRect(x+2+(seed*13+i*11)%24,y+2+(seed+i*3)%10,1+(seed+i)%3,1);
        }
        g.fillStyle='#fff9e6cd';
        g.fillRect(x,y,width-1,1);g.fillRect(x,y+1,1,TILE-2);
        g.fillStyle='#93644545';
        g.fillRect(x+1,y+TILE-2,width-2,1);g.fillRect(x+width-2,y+1,1,TILE-3);
      }
    }
  } else if (style === 'street') {
    // Let HQ's seeded aggregate show through a common bitumen wash. Keep
    // contrast below the level of lane paint and remove random overlay dots.
    drawFloor(g,'street',0,0,tile.width,tile.height,{seed:227});
    g.fillStyle=library.asphalt.base+'e8';
    g.fillRect(0,0,tile.width,tile.height);
  } else {
    drawFloor(g, paving[style].texture, 0, 0, tile.width, tile.height, { seed: paving[style].seed });
    const [, light] = pavingStone[style];
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = paving[style].base;
    g.globalAlpha = .52;
    g.fillRect(0,0,tile.width,tile.height);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = light;
    g.globalAlpha = .19;
    g.fillRect(0,0,tile.width,tile.height);
    // Shared HQ palette wash keeps lot aprons, courtyards and connectors in
    // one material family while preserving each district's texture pattern.
    g.globalAlpha = .045;
    g.fillStyle = '#d7bd93';
    g.fillRect(0,0,tile.width,tile.height);
  }
  return tile;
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
    // Recess the planted edge inside the parcel. Tiny bedding strips
    // keep their full grass centre and never spill onto the sidewalk.
    c.beginPath(); c.roundRect(x, y, width, height, radius); c.fill();
    c.clip();
    const lip=Math.min(1,Math.min(width,height)/14);
    for(const [w,color] of [[5,'#29483244'],[3.2,'#b4ce6e'],[1.65,'#35543d']] as const){
      c.lineWidth=w*lip;c.strokeStyle=color;c.stroke();
    }
  } else {
    c.fillRect(x, y, width, height);
  }
  c.restore();
}
