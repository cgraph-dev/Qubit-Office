import { BLOCKED, FREE, type WalkGrid } from '../../world/path/grid';

// Landscape units. Keep the two abutments clear of the north/south footpaths.
export const pond = {x:1148,y:472,rx:72,ry:36,landing:76,rail:10} as const;
export function pondFootprint(x:number,y:number){
  return ((x-pond.x)/(pond.rx+2))**2+((y-pond.y)/(pond.ry+2))**2<=1;
}

export function connectPond(grid:WalkGrid){
  const {x,y,landing,ry}=pond;
  // After verge widening, before copying to the north-extended agent grid.
  // Route the former paths through the water around both banks.
  for(let u=x-landing;u<=x+landing;u+=4){
    for(let v=y-ry-8;v<=y+ry+8;v+=4){
      // Close single-cell slivers between the outer path and the pool.
      // Widening the map can change which side the approach finder takes.
      const inner=u+Math.sign(x-u)*4;
      if(pondFootprint(u,v) || (Math.abs(u-x)===landing-4 && pondFootprint(inner,v)))grid.set(u/4,v/4,BLOCKED);
      if(Math.abs(u-x)===landing || Math.abs(v-y)===ry+8 || Math.abs(v-y)<=4)
        grid.set(u/4,v/4,FREE);
    }
  }
}
