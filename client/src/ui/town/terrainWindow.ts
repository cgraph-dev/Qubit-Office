// Cache only static terrain. Margin is in display pixels, so panning at
// street scale doesn't allocate an island-sized bitmap.
type Projection = Pick<DOMMatrix,'a'|'d'|'e'|'f'>;
export function terrainWindow(view:Projection,w:number,h:number, padded=true){
  if(!padded)return {a:view.a,d:view.d,e:view.e,f:view.f,width:w,height:h};
  const x=Math.min(256,Math.ceil(w/4)),y=Math.min(160,Math.ceil(h/4));
  return {a:view.a,d:view.d,e:view.e+x,f:view.f+y,width:w+2*x,height:h+2*y};
}

export function terrainCrop(cache:ReturnType<typeof terrainWindow>|undefined,view:Projection,w:number,h:number){
  if(!cache || cache.a!==view.a || cache.d!==view.d)return;
  // Match groundTiles' shared pixel boundaries. Never interpolate a
  // second time or sample outside the cache at the end of a drag.
  const x=Math.round(cache.e-view.e),y=Math.round(cache.f-view.f);
  if(x>=0 && y>=0 && x+w<=cache.width && y+h<=cache.height)return {x,y};
}
