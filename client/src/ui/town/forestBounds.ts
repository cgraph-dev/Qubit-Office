// The forest is drawn upright. A crown rises by the horizontal scale even
// when the camera foreshortens the ground. Include wind at both extremes.
export function forestBounds(width:number,height:number,a:number,d:number,e:number,f:number){
  const reach=1.14; // largest ridge tree
  const side=Math.ceil((18+45*.044)*reach)+1;
  return {x0:-e/a-side,x1:(width-e)/a+side,
    y0:(-f-4*reach*a)/d,y1:(height-f+46*reach*a)/d};
}

// A pitched overview is baked in ground coordinates. Its top edge must
// include the upright height of the tallest crown, even beyond the land tile.
export function forestCacheBounds(
  trees:ReadonlyArray<{x:number;y:number;k:number;ax:number;ay:number;canvas:{width:number;height:number}}>,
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
