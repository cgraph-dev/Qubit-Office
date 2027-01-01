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

type Area = ReturnType<typeof terrainWindow>;

// Preserve pixel phase across the join. A fractional shift would sample the
// existing pixels again and move rounded tile boundaries in the fresh strips.
export function terrainShift(previous:Area|undefined, next:Area){
  if(!previous || previous.a!==next.a || previous.d!==next.d ||
    previous.width!==next.width || previous.height!==next.height)return;
  const dx=Math.round(next.e-previous.e),dy=Math.round(next.f-previous.f);
  const width=next.width-Math.abs(dx),height=next.height-Math.abs(dy);
  // A large jump isn't worth a bitmap copy and two extra clipping edges.
  if(width<=0 || height<=0 || width*height<next.width*next.height/2)return;
  return {
    area:{...next,e:previous.e+dx,f:previous.f+dy},
    dx,dy,x:Math.max(0,dx),y:Math.max(0,dy),width,height,
  };
}

// A surface with open water is not an opaque rectangle. Separate the
// decision to skip the backdrop from visibility of native coast pixels.
export function coastWindow({a,d,e,f}:Projection,w:number,h:number,planWidth:number,planHeight:number){
  const valid=a>0&&d>0;
  return {
    core:valid && e+48*a<0 && f+48*d<0 && e+4460*a>w && f+1190*d>h,
    visible:valid && e<w && f<h && e+planWidth*2*a>0 && f+planHeight*2*d>0,
  };
}
