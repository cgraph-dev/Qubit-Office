/** Deterministic terrain materials used by the exterior renderer.
 *  The texture is built once per district and repeated on tile boundaries.
 *  It keeps the pixel grid while adding material-specific structure instead of
 *  the single generic noise wash used by the first terrain pass.
 */
export type TerrainKind = 'sand'|'pier'|'pool'|'green'|'suburb'|'base'|'plaza'|'show'|'neon'|'brick'|'blue'|'ice'|'crystal'|'gothic';
import { groundTransition } from '../../art/town/surfaces';
import type { TerrainKind as PairTerrainKind } from '../../art/town/terrainComposition';

type Palette = readonly [string,string,string,string];
const palettes: Record<TerrainKind,Palette> = {
  green:['#587b52','#86ac61','#314d43','#c2d879'], suburb:['#668958','#a8bf70','#3d5a45','#e4df94'],
  sand:['#d9aa6d','#f1d59a','#a97154','#fff0bb'], pier:['#286c7a','#4fa5a5','#174454','#a8eeee'],
  pool:['#3e788f','#64b6bf','#205269','#c2ffff'], base:['#4b5659','#747d70','#2d3940','#e4b958'],
  plaza:['#897a73','#b6a394','#554e56','#ffe0a2'], show:['#5c3e4c','#815668','#302840','#ffd475'],
  neon:['#30213d','#513858','#1b1930','#ff5eae'], brick:['#754c4c','#a26a5b','#432f3c','#ffd58a'],
  blue:['#48677a','#648fa0','#293f5d','#8de9ff'], ice:['#aec9d2','#e1f4ec','#6b8fa8','#ffffff'],
  crystal:['#202743','#39446b','#15182f','#8cf1ff'], gothic:['#342f45','#51476b','#211d35','#d1a2ff'],
};
const cache = new Map<TerrainKind, HTMLCanvasElement>();
const mod=(n:number,m:number)=>((n%m)+m)%m;

function material(kind:TerrainKind):HTMLCanvasElement {
  const old=cache.get(kind); if(old)return old;
  const [base,light,shadow,accent]=palettes[kind];
  const c=document.createElement('canvas'); c.width=c.height=96;
  const g=c.getContext('2d')!; g.imageSmoothingEnabled=false;
  g.fillStyle=base;g.fillRect(0,0,96,96);
  const r=(x:number,y:number,w:number,h:number,color:string)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  if(kind==='green'||kind==='suburb'){
    for(let i=0;i<42;i++){
      const x=mod(i*37+i*i*11,94), y=mod(i*53+i*i*7,94), h=2+(i%4);
      r(x,y,1,h,shadow); r(x+1,y-1,1,h,light); if(i%9===0)r(x-1,y,3,1,accent);
      if(i%13===0){r(x+3,y+1,2,1,'#e6a965');r(x+4,y-1,1,2,accent);}
    }
    for(let i=0;i<5;i++){const x=8+i*21,y=12+(i*17)%64;r(x,y,12,1,light+'45');r(x+4,y+1,6,1,shadow+'55');}
  } else if(kind==='sand'){
    for(let i=0;i<28;i++){const x=mod(i*29+i*i*3,94),y=mod(i*41+i*i*5,94);r(x,y,4+i%5,1,light+'55');r(x+2,y+2,2,1,shadow+'55');}
    for(let y=10;y<96;y+=24){r(0,y,96,1,light+'35');r(14,y+3,28,1,shadow+'28');}
  } else if(kind==='pier'){
    for(let y=0;y<96;y+=16){r(0,y,96,2,shadow+'90');r(0,y+2,96,1,light+'65');for(let x=(y/16%2)*24;x<96;x+=48){r(x+2,y+4,1,7,shadow);r(x+1,y+5,1,1,accent);}}
  } else if(kind==='pool'){
    for(let y=7;y<96;y+=14){const shift=(y*7)%21;for(let x=-shift;x<96;x+=31){r(x,y,12,1,light+'a0');r(x+5,y+2,8,1,accent+'65');r(x+18,y+4,5,1,shadow+'70');}}
    for(let i=0;i<8;i++){const x=mod(i*23,92),y=mod(i*47,90);r(x,y,2,2,light+'90');}
  } else if(kind==='ice'){
    for(let i=0;i<18;i++){const x=mod(i*31,90),y=mod(i*47,90);r(x,y,14,1,light+'b0');r(x+4,y+1,1,8,shadow+'70');r(x+5,y+8,8,1,accent+'80');}
  } else if(kind==='crystal'||kind==='gothic'){
    for(let i=0;i<18;i++){const x=mod(i*29,92),y=mod(i*43,92),w=4+i%8;r(x,y,w,1,light+'50');r(x+2,y+1,1,4,shadow);if(i%3===0)r(x+w-1,y-1,2,2,accent+'90');}
  } else {
    for(let y=0;y<96;y+=16){r(0,y,96,1,shadow+'90');for(let x=(y/16%2)*8;x<96;x+=24){r(x,y+1,1,14,light+'45');r(x+3,y+4,4,1,accent+'35');}}
    for(let i=0;i<10;i++){const x=mod(i*43,94),y=mod(i*19,94);r(x,y,3,1,light+'45');}
  }
  cache.set(kind,c);return c;
}

const pairKind: Partial<Record<TerrainKind, PairTerrainKind>> = {
  green: 'meadow', suburb: 'meadow', sand: 'sand', pier: 'sand', pool: 'meadow',
  ice: 'rock', crystal: 'rock', gothic: 'rock', base: 'rock', plaza: 'rock',
};

/** Paint a material and, when supplied, its deterministic pairwise edge blend. */
export function paintTerrain(
  c:CanvasRenderingContext2D, kind:TerrainKind, x:number, y:number, w:number, h:number,
  transitionTo?: TerrainKind, seed = 0,
):void {
  c.save(); c.imageSmoothingEnabled=false;
  c.fillStyle=c.createPattern(material(kind),'repeat')!; c.fillRect(x,y,w,h);
  const from = pairKind[kind], to = transitionTo && pairKind[transitionTo];
  if (from && to && from !== to) {
    c.globalAlpha = .34;
    c.fillStyle = groundTransition(c, from, to, seed);
    c.fillRect(x,y,w,h);
  }
  c.restore();
}

export function paintRoad(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,kind:TerrainKind):void {
  const [base,light,shadow,accent]=palettes[kind];
  c.save();c.fillStyle=shadow;c.fillRect(x,y,w,h);c.fillStyle=base;c.fillRect(x+2,y+2,w-4,h-4);
  for(let yy=y+10;yy<y+h-4;yy+=14){c.fillStyle=light+'34';c.fillRect(x+3,yy,w-6,1);}
  c.fillStyle=accent+'a0';c.fillRect(x+3,y+3,w-6,2);c.fillStyle=shadow+'d0';c.fillRect(x+3,y+h-4,w-6,2);c.restore();
}
