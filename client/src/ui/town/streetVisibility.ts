import type { StreetLayer } from './frontage';

// Extents are relative to the sorting anchor, before camera pitch. A
// silhouette used to reveal a walker is already projected on the y axis.
export interface StreetExtent {
  halfWidth:number;
  above:number;
  below:number;
}
const prop:StreetExtent={halfWidth:60,above:128,below:20};

export function visibleStreetLayer(layer:StreetLayer,ox:number,oy:number,
  scale:number,groundY:number,width:number,height:number){
  const bounds=layer.occluder;
  if(bounds&&!layer.extent){
    return ox+(bounds.left+bounds.width)*scale>=0 && ox+bounds.left*scale<=width &&
      oy+(bounds.top+bounds.height)*scale>=0 && oy+bounds.top*scale<=height;
  }
  if(layer.x===undefined)return true;
  const {halfWidth,above,below}=layer.extent??prop;
  return ox+(layer.x+halfWidth)*scale>=0 && ox+(layer.x-halfWidth)*scale<=width &&
    oy+(layer.y+below)*groundY>=0 && oy+(layer.y-above)*groundY<=height;
}

// Activity anchors sit on the south edge, unlike centre-based sprite bounds.
// Keep the simulation running when the artwork is outside the viewport.
export function visibleActivity([x,y,w,h]:readonly number[],ox:number,oy:number,
  scale:number,groundY:number,width:number,height:number){
  return ox+(x+w/2)*scale>=0 && ox+(x-w/2)*scale<=width &&
    oy+y*groundY>=0 && oy+(y-h)*groundY<=height;
}
