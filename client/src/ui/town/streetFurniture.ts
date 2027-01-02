import { bed, seat } from '../../art/town/horticulture';
import type { Finish } from '../../world/layout/roomStyle';
import type { StreetLayer } from './frontage';
import { settledPaint } from './settledPaint';
import { shelterOptics } from './streetOptics';
import { streetProp } from './streetProps';
import { streetCover } from './trackedWalker';

import {benchAsset} from './outdoorSeats';

type Brush=CanvasRenderingContext2D;
const tiles=new Map<string,HTMLCanvasElement>();

// Reserve pixels below the foot for the planter lip and contact shadow.
// Repeated objects share the high-resolution silhouette across the map.
export function fixture(key:string,mid:number,foot:number,half:number,rise:number,
  draw:(c:Brush)=>void,scale=2):StreetLayer {
  const x=mid*scale,y=foot*scale,width=half*2*scale,above=rise*scale,below=3*scale;
  const id=[key,half,rise].join('/');
  function source(){
    let tile=tiles.get(id);
    if(!tile){
      tile=document.createElement('canvas');
      tile.width=8*half;
      tile.height=4*(rise+3);
      const g=tile.getContext('2d')!;
      g.scale(4,4);
      g.translate(half,rise);
      draw(g);
      tiles.set(id,tile);
    }
    return tile;
  }
  return {x,y,...streetCover(x,y,width,above,below,source),
    groundPass:shelterOptics(x,y,width,above,10,source,below),
    paint(c){c.drawImage(source(),x-width/2,y-above,width,above+below);},
  };
}

// Interactive benches arrive in world units. Landscape benches use plan units.
export function streetBench(x:number,y:number,finish:Finish='grove',half=15,scale=2){
  const layer=fixture('seat/'+finish,x,y,half+1,17,c=>seat(c,0,0,finish,half),scale);
  layer.seating=[benchAsset(x*scale,y*scale,half*scale,17*scale)];
  if(scale===1){
    const stamp=settledPaint(x-half-1,y-17,2*half+3,20,c=>seat(c,x,y,finish,half));
    layer.paint=c=>stamp(c);
  }
  return layer;
}

export function streetBed(left:number,y:number,w:number,kind=0){
  return fixture('bed/'+kind,left+w/2,y,w/2+2,18,c=>bed(c,-w/2,0,w,kind));
}

export function streetTree(x:number,y:number,size=1,seedY=y):StreetLayer {
  const tree=streetProp('tree',x,seedY);
  const width=tree.width*2*size,above=tree.ay*2*size,below=(tree.height-tree.ay)*2*size;
  const source=()=>tree.canvas;
  return {x:x*2,y:y*2,...streetCover(x*2,y*2,width,above,below,source),
    groundPass:shelterOptics(x*2,y*2,width,above,12,source,below),
    paint(c){c.drawImage(tree.canvas,2*x-tree.ax*2*size,2*y-above,width,above+below);},
  };
}
