import { waitingBays } from './railSchedule';
import { bicycle } from './cycling';
import { groundPitch } from '../../art/town/projection';
import { furnitureSprites } from '../../art';
import type { FurnitureKind } from '../../art/api';
import { tools } from '../../world/render/drawingTools';
import { bed, seat } from '../../art/town/horticulture';
import { lotFloor } from '../../art/town/surfaces';
import { lamp } from './lamplight';
import type { StreetLayer } from './frontage';
import { readingSeats, studySeats, cafeSeats } from './expansion';
import { gable, ledge } from '../../art/town/roofForms';
import { basin } from './fountain';
import { streetProp } from './streetProps';

type C = CanvasRenderingContext2D;

// One HQ tile is eight ground units. Place sprites by their feet, after the
// pavement pass, so a path's soft edge never cuts through a chair or trunk.
export function furnish(c:C,kind:FurnitureKind,x:number,y:number,variant?:string) {
  const {canvas}=furnitureSprites(kind,variant,0,{seed:227}).base;
  c.drawImage(canvas,x-canvas.width/4,y-canvas.height/2,canvas.width/2,canvas.height/2);
}
function cafe(c:C,x:number,y:number) {
  furnish(c,'cafe_chair',x-10,y,'right');
  furnish(c,'cafe_chair',x+10,y,'left');
  furnish(c,'cafe_table',x,y+1);
}
function kiosk(c:C,x:number,y:number,trim:string) {
  const {box}=tools(c);
  const shade='#173953';
  box(x-21,y-20,47,23,'#21214147');
  box(x-22,y-25,44,25,shade);
  box(x-20,y-22,40,18,'#743d36');
  for(const u of [x-22,x+18]){
    box(u,y-20,4,20,trim);
    box(u+.5,y-20,1,18,'#ffc177');
  }
  for(const v of [y-16,y-11]){
    for(let i=0;i<6;i++){
      const u=x-1+i*3;
      box(u,v-4,2,4,['#77dfd2','#ffbd5a','#fb8066'][i%3]);
      box(u,v-4,2,1,'#ffecb4');
    }
    box(x-1,v,18,1,'#ffc584');
  }
  for(let j=0;j<10;j++) box(x-20+j*4,y-8,3,7,'#c1865b');
  ledge(c,x-23,y-9,46,2,shade,'#ffd181');
  gable(c,x-24,y-34,48,13,trim,shade,'#c6774b','#ffdd96',8);
  for(let j=0;j<9;j++){
    const u=x-22.5+j*5;
    box(u,y-22,5,4,j%2?'#ffebc1':trim);
    box(u,y-18,5,1,j%2?'#e4b979':'#334456');
  }
  furnish(c,'coffee_machine',x-10,y-9);
  furnish(c,'plant_small',x+12,y-9,'flower');
}
export function courtyardFurniture(c:C) {
  // Planted quadrangles stop six units short of the through walks.
  // The school steps and the reading seats share one central promenade.
  for(const [x] of studySeats) {
    const y=652,h=25;
    lotFloor(c,'grass',x-17,y,34,h,7);
    const tree=streetProp('tree',x,y);
    const foot=y+h-7;
    const size=Math.min(1,(foot-646)/tree.height);
    c.drawImage(tree.canvas,x-tree.ax*size,foot-tree.ay*size,tree.width*size,tree.height*size);
    lotFloor(c,'grove',x-17,583,34,14,5);
  }
  for(const [x] of cafeSeats){
    // Each café lot has two seating bays. The shared HQ-scale tables keep a
    // readable walking aisle while removing the previous one-table void.
    lotFloor(c,'grass',x-27,399,54,40,7);
    lotFloor(c,'grass',x-27,470,54,44,6);
    const tree=streetProp('tree',x,480);
    c.drawImage(tree.canvas,x-tree.ax,482-tree.ay,tree.width,tree.height);
  }
  // Keep the 3756 approach clear between the outdoor tables. Two tables per
  // lot give each café a lived-in terrace without narrowing the footpath.
  for(const x of [3731,3781]) {
    for(const dx of [-13,13]) cafe(c,x+dx,479);
    for(const dx of [-13,13]) cafe(c,x+dx,511);
    bed(c,x-22,496,44,x<3756?2:1);
  }
  for(const [x,y] of cafeSeats){
    const tree=streetProp('tree',x,y);
    c.drawImage(tree.canvas,x-tree.ax,y-14-tree.ay,tree.width,tree.height);
    bed(c,x-10,490,20,1);
  }
  for(const [x,y] of studySeats){
    // Separate the shelves, seated visitors and planters from all three aisles.
    // Weatherproof reading bays. The seat and lamp remain on the
    // south edge and the clear aisle at y=604 runs behind the shelves.
    lotFloor(c,'hearth',x-15,y-16,30,22,2);
    for(const d of [-11,9]){
      const {box}=tools(c);
      box(x+d,y-24,2,18,'#4e3241');
      box(x+d,y-24,.7,17,'#e6a759');
    }
    furnish(c,'bookshelf',x,y-9);
    ledge(c,x-12,y-22,24,6,'#176077','#ffd486');
    bed(c,x-14,672,28,2);
    for(const dx of [-9,9]) furnish(c,'plant_tall',x+dx,595,'bonsai');
  }
  kiosk(c,3092,585,'#c45544');
  cafe(c,3092,607);
  bed(c,3062,603,12,2);
  bed(c,3110,602,14,1);
  for(const x of [3140,3179])seat(c,x,615,'grove');
}

// Quiet gardens on the old farm block. The central arcade and both ends
// remain open to pedestrians approaching the street crossing.
export function neighborhoodSquare(c:C) {
  for(const x of [1410,1518]){
    lotFloor(c,'grass',x-48,222,96,132,11);
    lotFloor(c,'grove',x-38,245,76,86,9);
    for(const y of [241,344])bed(c,x-27,y,54,1);
    if(x===1410) kiosk(c,x,277,'#386f79');
    else basin(c,x,272);
    for(const dx of [-19,19])cafe(c,x+dx,307);
    for(const dx of [-32,32])furnish(c,'plant_tall',x+dx,274,'ficus');
  }
}

// Use HQ sprite anchors and the same bulb rectangle as Lighting.lampHead.
// Street layers and HQ sprites are both measured in actor pixels.
export function readingLights(): StreetLayer[] {
  const sprite = furnitureSprites('floor_lamp',undefined,0,{seed:227}).base;
  const bulb = sprite.rects?.glow;
  const rows = [...readingSeats,...studySeats,...cafeSeats];
  return rows.map(([seat,y],i)=>{
    const x = 2*(seat+(i%2 ? 12 : -12)), feet = y*2;
    const left = x-sprite.ax, top = feet-sprite.ay;
    return {
      x, y:feet,
      paint(c){ c.drawImage(sprite.canvas,left,top); },
      glow(c,_time,night){
        if(bulb) lamp(c,left+bulb.x+bulb.w/2,top+bulb.y+bulb.h/2,32,night);
      },
    };
  });
}

export function readingTerrace(c:C) {
  for(const [x,y] of readingSeats){
    furnish(c,'bookshelf',x,y-14);
    bed(c,x-14,y+30,28,1);
  }
}

// Leave the theatre's east promenade and the police zebra landing unobstructed.
export function civicPockets(c:C):StreetLayer[] {
  const layers:StreetLayer[]=[];
  for(const centre of waitingBays){
    const x=centre*2;
    layers.push({x,y:566,paint(g){waitingBay(g,x);},
      glow(g,_t,n){for(const offset of [-20,20])lamp(g,x+offset,539,17,n*.65);}});
  }
  lotFloor(c,'grass',366,156,37,33,6);
  bed(c,375,186,22,1);
  seat(c,386,170);
  layers.push({
    x:774,y:428,
    paint(g){
      g.save();
      g.translate(774,428);
      g.scale(1.24,1.24);
      kiosk(g,0,0,'#a43548');
      g.restore();
    },
    glow(g,_t,n){lamp(g,774,412,27,n*.75);}
  });

  bed(c,1050,239,9,2);
  const {box,oval}=tools(c);
  for(const y of [261,272]){
    oval(1054,y,4,1.6,'#28263555');
    box(1051,y-3,6,3,'#33445a');
    box(1052,y-2,4,2,'#b0c2c7');
    layers.push({x:2108,y:2*y,paint(g,_t,_doors,n=0){
      g.save();
      g.translate(2108,2*y);
      g.scale(1,1/groundPitch);
      bicycle(g,true,n);
      g.restore();
    }});
  }
  return layers;
}

// Paint behind the usable bench sprites. The columns stand outside both
// seats and the canopy drains towards the back, away from the train.
function waitingBay(c:C,x:number) {
  const {box}=tools(c);
  const ink='#19273f';
  box(x-41,558,92,11,'#23233e47');
  box(x-40,535,80,26,ink);
  for(let i=0;i<6;i++){
    const u=x-38+i*13;
    box(u,537,11,21,'#48819b');
    box(u,538,11,8,'#94d7df');
    box(u+1,538,2,18,'#e1fbff80');
    box(u,553,11,2,'#29526a');
  }
  for(const u of [x-42,x+36]){
    box(u,536,6,30,ink);
    box(u+1,540,2,23,'#507a87');
    box(u-1,561,8,5,ink);
    box(u,561,6,1,'#ffcb71');
  }
  ledge(c,x-46,535,92,10,'#28657b','#ffca74');
  for(let i=-3;i<=3;i++){
    box(x+i*11,527,2,7,'#162a46');
    box(x+i*11+2,527,1,7,'#86cdce');
  }
  for(const dx of [-28,12])box(x+dx,537,16,2,'#fff2b6');
}
