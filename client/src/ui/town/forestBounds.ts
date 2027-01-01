import { maximumWind } from '../../art/town/wind';

// Shear is applied to upright artwork before the ground projection.
// The strip below the anchor still casts a shadow on the next plot.
export function forestFootprint(width:number,height:number,anchor:number,k:number,pitch:number){
  return {
    width:(width+2*maximumWind*Math.max(anchor,height-anchor))*k,
    rise:anchor*k/pitch,
    drop:(height-anchor)*k/pitch,
  };
}

export type ForestStamp={x:number;y:number;k:number;ax:number;ay:number;canvas:{width:number;height:number}};

// Use the actual backing size and anchor, including asymmetric crowns.
// SurfaceLight reaches .70 horizontally and .392 vertically at the horizon.
export function forestReach(trees:readonly ForestStamp[]){
  let side=0,rise=0,drop=0;
  for(const {k,ax,ay,canvas:{width,height}} of trees){
    const sway=maximumWind*Math.max(ay,height-ay);
    side=Math.max(side,k*(Math.max(ax,width-ax)+sway),k*(ay*.70*.74+sway+Math.max(ax,width-ax)));
    rise=Math.max(rise,k*ay);
    drop=Math.max(drop,k*(height-ay),k*ay*.392*.84);
  }
  return {side,rise,drop};
}

export function forestBounds(width:number,height:number,a:number,d:number,e:number,f:number,
  {side,rise,drop}:ReturnType<typeof forestReach>){
  return {x0:(-e-1)/a-side,x1:(width-e+1)/a+side,
    y0:(-f-1-drop*a)/d,y1:(height-f+1+rise*a)/d};
}

// A pitched overview is baked in ground coordinates. Its top edge must
// include the upright height of the tallest crown, even beyond the land tile.
export function forestCacheBounds(
  trees:readonly ForestStamp[],
  pitch:number,
){
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  for(const {x,y,k,ax,ay,canvas} of trees){
    left=Math.min(left,x-ax*k);
    top=Math.min(top,y-ay*k/pitch);
    right=Math.max(right,x+(canvas.width-ax)*k);
    bottom=Math.max(bottom,y+(canvas.height-ay)*k/pitch);
  }
  if(!trees.length)return {x:0,y:0,width:1,height:1};
  const x=Math.floor(left)-1,y=Math.floor(top)-1;
  return {x,y,width:Math.ceil(right)-x+1,height:Math.ceil(bottom)-y+1};
}
