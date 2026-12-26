import { TILE, type FurnitureKind } from '../../art/api';
import { drawWallFace, drawFloor, furnitureSprites, type FloorKind } from '../../art';
import { CORE_WALLS } from '../../world/layout/core';
import { WALL_FACE_H } from '../../art/surfaces/walls';
import { pendant } from '../../world/render/architectureDetails';
import { districtStyle, finishes } from '../../world/layout/roomStyle';

// Outer bays flank the entry runner. Only the wider display rooms have
// centre furniture. Coordinates and furniture sprites are in HQ pixels.
type Plan = readonly [wall:keyof typeof CORE_WALLS, floor:FloorKind,
  left:FurnitureKind, centre:FurnitureKind, right:FurnitureKind];
export const streetPlans: Readonly<Record<string, Plan>> = {
  tower: ['glass','marble','plant_tall','desk','printer'],
  market: ['cafeSplash','tile_check','fridge','counter','vending_machine'],
  hall: ['reception','marble','binder_shelf','reception_desk','plant_tall'],
  hotel: ['lounge','marble','plant_tall','sofa','floor_lamp'],
  police: ['glass','concrete','filing_cabinet','desk_back','binder_shelf'],
  hospital: ['restroom','tile_white','water_cooler','bench','sink'],
  theatre: ['lounge','carpet','floor_lamp','sofa','armchair'],
  station: ['reception','concrete','vending_machine','bench','water_cooler'],
  cafe: ['cafe','wood','coffee_machine','cafe_table','cafe_chair'],
  school: ['reception','wood','water_cooler','bookshelf','binder_shelf'],
  cinema: ['lounge','carpet','vending_machine','reception_desk','arcade'],
  vice: ['cafeSplash','concrete','counter','desk','filing_cabinet'],
  island: ['glass','marble','armchair','sofa','plant_tall'],
  airport: ['glass','marble','water_cooler','reception_desk','vending_machine'],
  base: ['restroom','concrete','binder_shelf','meeting_table','filing_cabinet'],
  trailers: ['cafe','wood','fridge','cafe_table','microwave'],
  borough: ['lounge','wood','plant_small','bookshelf','armchair'],
  redstreet: ['lounge','carpet','armchair','coffee_table','floor_lamp'],
  cabaret: ['cafe','carpet','stool','counter','floor_lamp'],
  arcade: ['glass','carpet','arcade','beanbag','vending_machine'],
  alley: ['lounge','tile_check','arcade','sofa','coffee_machine'],
  exchange: ['glass','marble','printer','meeting_table','binder_shelf'],
  brokerage: ['glass','carpet','binder_shelf','desk','water_cooler'],
  bank: ['reception','marble','filing_cabinet','reception_desk','printer'],
  tech: ['glass','tile_white','counter_sink','desk','counter'],
  studio: ['lounge','carpet','floor_lamp','desk_back','office_chair'],
  restaurant: ['cafeSplash','tile_check','counter_sink','cafe_table','coffee_machine'],
  suburb: ['lounge','wood','floor_lamp','bookshelf','plant_small'],
  homes: ['cafe','tile_check','coffee_machine','counter_sink','fridge'],
  castle: ['lounge','marble','floor_lamp','bookshelf','floor_lamp'],
  port: ['cafeSplash','concrete','filing_cabinet','desk','water_cooler'],
  depot: ['restroom','concrete','counter','desk_back','printer'],
  prison: ['restroom','concrete','sink','bench','binder_shelf'],
  fire: ['reception','concrete','water_cooler','meeting_table','counter_sink'],
  palms: ['glass','marble','plant_tall','bench','plant_tall'],
  orchids: ['lounge','wood','plant_small','counter','plant_small'],
  ferns: ['cafeSplash','tile_white','plant_small','counter_sink','water_cooler'],
  nursery: ['glass','concrete','plant_tall','bookshelf','plant_small'],
  garden: ['glass','tile_white','plant_tall','plant_small','counter_sink'],
  farm: ['lounge','wood','binder_shelf','counter','plant_tall'],
  beach: ['glass','wood','plant_tall','bench','water_cooler'],
};

const views = new Map<string,HTMLCanvasElement>();
export function streetRoom(id:string, opening:'door'|'window', variant=0) {
  // A bounded set per address. Keep the entrance runner and door art fixed.
  const layout=opening==='door' ? 0 : variant%5;
  const key=id+'/'+opening+'/'+layout;
  const cached=views.get(key);
  if(cached)return cached;
  const [wall,floor,left,centre,right]=streetPlans[id] ?? streetPlans.tower;
  const style=districtStyle(id);
  const [ink,trim,gold]=finishes[style];
  const view=document.createElement('canvas');
  const w=view.width=TILE*(opening==='door'?3:5);
  const h=view.height=WALL_FACE_H+TILE;
  const g=view.getContext('2d')!;
  drawWallFace(g,0,0,w,{...CORE_WALLS[wall],trim});
  drawFloor(g,floor,0,WALL_FACE_H,w,TILE,{seed:227});
  g.fillStyle=ink+'33';
  g.fillRect(0,0,w,h);
  if(opening==='door'){
    g.fillStyle=trim;
    g.fillRect(TILE,WALL_FACE_H,TILE,TILE);
    g.fillStyle=gold;
    for(const x of [TILE+1,2*TILE-2])g.fillRect(x,WALL_FACE_H,1,TILE);
  }
  if(layout!==3)pendant(g,style,w*(layout===1?.32:layout===2?.7:.5),4,true);
  if(layout===4){
    g.fillStyle=trim;
    g.fillRect(TILE,6,w-2*TILE,3);
    for(let i=0;i<5;i++){
      g.fillStyle=i%2?gold:ink;
      g.fillRect(TILE+3+i*8,10,5,7+i%3);
    }
  }
  function place(kind:FurnitureKind,x:number,y:number) {
    const variant=kind==='plant_tall'?(id==='nursery'?'monstera':style==='coast'||id==='palms'?'palm':'ficus'):
      kind==='plant_small'?(id==='orchids'?'flower':'fern'):
      kind==='armchair'||kind==='cafe_chair'?(x<TILE?'right':'left'):undefined;
    const {canvas}=furnitureSprites(kind,variant,0,{seed:227}).base;
    g.fillStyle='#160f253d';
    g.fillRect(x-canvas.width/2,y-2,canvas.width,3);
    g.drawImage(canvas,Math.round(x-canvas.width/2),y-canvas.height);
  }
  const arrangements: FurnitureKind[][]=[
    [left,centre,right], [centre,right,left], [right,left,centre],
    [left,'plant_tall',right], [right,'armchair',left]
  ];
  const [a,b,d]=arrangements[layout];
  place(a,TILE/2,h-9);
  place(d,w-TILE/2,h-9);
  if(opening==='window')place(b,w/2,h-4);
  const recess=g.createLinearGradient(0,0,w,0);
  for(const [k,a] of [[0,'99'],[.24,'11'],[.76,'11'],[1,'99']] as const)
    recess.addColorStop(k,'#151326'+a);
  g.fillStyle=recess;
  g.fillRect(0,0,w,h);
  views.set(key,view);
  return view;
}
