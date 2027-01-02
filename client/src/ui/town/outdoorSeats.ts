import {gardenSeats,benchRow,benchAisle} from '../../art/town/gardenPaths';
import {poolBanks,fieldWidth,fieldHeight,floodColumns,standRows} from './sportGeometry';

// Anchors use the same actor coordinates as the painted street layers.
// The walk grid remains on 8-unit cells. A chair can sit between them.
type Point = readonly [number,number];
export type FurnitureSeat = {
  bench: Point;
  publicSeat?:boolean;
  facing?: 'left'|'right'|'down'|'up';
  visitSite?:string;
  half:number;
  above:number;
  below:number;
  offset:number;
  depth:number;
  layer:number;
};

export function benchAsset(x:number,y:number,half:number,above:number,depth=y):FurnitureSeat {
  return {bench:[x,y],half,above,below:4,offset:Math.round(half*.52),depth,layer:2};
}
export function chairAsset(x:number,y:number,facing:NonNullable<FurnitureSeat['facing']>,depth=y):FurnitureSeat {
  return {...benchAsset(x,y,9,19,depth),facing,offset:0};
}

export const chairSpacing=10;
export function tableChairs(mid:number,row:number){
  return [chairAsset(2*(mid-chairSpacing),2*row,'right',2*(row+1)),
          chairAsset(2*(mid+chairSpacing),2*row,'left',2*(row+1))].map(seat=>({...seat,publicSeat:true,half:6}));
}

// Warm map returns rebuild layers. Resolve the saved coordinate to the
// current object so occupancy and the keyboard controls share its identity.
export function furnitureSeats(layers:readonly {seating?:readonly FurnitureSeat[]}[],existing:readonly Point[]){
  const seen=new Set(existing.map(p=>p.join('/')));
  const targets=new Map<Point,FurnitureSeat>();
  for(const layer of layers)for(const asset of layer.seating??[]){
    const key=asset.bench.join('/');
    if(seen.has(key))continue;
    seen.add(key);
    targets.set(asset.bench,asset);
  }
  return targets;
}

const snap=(x:number)=>Math.round(x/4)*4;
// The activity renderer projects local artwork into plan rectangles. Use
// those same projections for picking, reservations and the pedestrian grid.
export function activityFurniture(plots:Record<string,readonly number[]>){
  const sections=new Map<string,FurnitureSeat[]>();
  const paths:number[][]=[];
  for(const id of ['park','garden','farm']){
    const [x,y,w,h]=plots[id];
    const aisle=snap(y-h+h*benchAisle/224);
    const row=y-h+h*benchRow/224;
    sections.set(id,gardenSeats.map(u=>{
      const mid=x-w/2+w*u/384;
      paths.push([x,y,x,aisle,snap(mid),aisle,snap(mid),snap(row)]);
      return benchAsset(mid*2,row*2,30*w/384,34*h/224);
    }));
  }
  for(const id of ['court','football']){
    const [x,y,w,h]=plots[id];
    sections.set(id,standRows.flatMap(v=>[...floodColumns].reverse().map(u=>{
      const mid=x-w/2+w*u/fieldWidth, row=y-h+h*v/fieldHeight;
      const side=u<fieldWidth/2?1:-1;
      const aisle=snap(mid+side*18*w/fieldWidth),end=snap(y-h+287*h/fieldHeight);
      paths.push([x,y,x,end,aisle,end,aisle,snap(row),snap(mid),snap(row)]);
      return {...chairAsset(2*mid,2*row,side===1?'right':'left'),
        half:24*w/fieldWidth,above:52*h/fieldHeight,below:42*h/fieldHeight};
    })));
  }
  const [x,y,w,h]=plots.pool;
  // Approach from the promenade behind the seats, never through a lane.
  sections.set('pool',poolBanks.flatMap(({chairs,feet})=>chairs.map(u=>{
    const mid=x-w/2+w*u/384,row=y-h+h*feet/224;
    paths.push([x,y,snap(mid),y,snap(mid),snap(row)]);
    return {...chairAsset(2*mid,2*row,'up'),publicSeat:true,half:14*w/384,above:23*h/224,below:2};
  })));
  return {sections,paths,seating:[...sections.values()].flat()};
}

// A team uses adjacent planks on one side of the court. If the visitor
// has claimed either one, send the entire break to another free bay.
export function breakPlaces(section:readonly FurnitureSeat[],index:number){
  const i=index%section.length;
  if(section.length!==standRows.length*floodColumns.length)return [section[i].bench];
  const neighbour=i===2||i===3?i+2:2+i%2;
  return [section[i].bench,section[neighbour].bench];
}

export function breakSeat(section:readonly FurnitureSeat[],index:number,visitor:Point){
  for(let n=0;n<section.length;n++){
    if(!breakPlaces(section,index+n).includes(visitor))return index+n;
  }
  return index;
}
