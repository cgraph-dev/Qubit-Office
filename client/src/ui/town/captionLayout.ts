export interface StreetCaption {
  x: number;
  y: number;
  width: number;
  text: string;
  speaking: boolean;
  alpha: number;
  lane?: {side:'above'|'below'|'left'|'right'; feet:number; size:number};
  pointer?: {x:number;y:number};
}

// Label coordinates are zoom-capped. Obstacles (including DOM pins) are in
// screen pixels. Resolve only after the last walker has supplied its bounds.
export function layoutCaptions(requests: StreetCaption[], obstacles: Pick<DOMRect, 'top'|'bottom'|'left'|'right'>[],
  ox: number, oy: number, unit: number, viewportWidth = Infinity, viewportHeight = Infinity) {
  const placed: StreetCaption[] = [];
  for (const request of requests) {
    if (request.alpha <= 0) continue;
    const {width, lane} = request;
    function fit(x:number,y:number,pointer?:StreetCaption['pointer']) {
      const left = ox + (x - width / 2) * unit - 1;
      const right = ox + (x + width / 2) * unit + 1;
      const top = oy + y * unit;
      if (right < 0 || left > viewportWidth || top > viewportHeight + 1) return false;
      if (top < 1 || (lane && (left < 0 || right > viewportWidth || top + 16 * unit > viewportHeight))) return false;
      if (obstacles.some(r => right > r.left && left < r.right &&
        top + 16 * unit > r.top && top - 1 < r.bottom)) return false;
      if (placed.some(b => Math.abs(b.x-x) < (b.width+width)/2+2 && Math.abs(b.y-y) < 16)) return false;
      placed.push({...request, x, y, pointer});
      return true;
    }
    if(lane){
      const {side,feet,size}=lane;
      if(side==='left'||side==='right'){
        const sign=side==='left'?-1:1;
        const x=request.x+sign*(width/2+11*size+6);
        const mid=feet-18*size;
        if(fit(x,mid-7.5,{x:-sign,y:0}))continue;
      }else{
        const sign=side==='above'?-1:1;
        const y=sign<0?feet-32*size-22:feet+3*size+6;
        // Allow a short sweep along the rail while keeping the pointer
        // inside its plate. Never draw leaders through another person.
        const reach=Math.max(0,width/2-9);
        if([0,-reach,reach].some(dx=>fit(request.x+dx,y,{x:dx,y:-sign})))continue;
        if(fit(request.x,y+sign*18))continue;
      }
    }
    for (let row = 0; row < 4; row++) {
      if(fit(request.x,request.y-row*16))break;
    }
  }
  return placed;
}
