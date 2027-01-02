import { streetCover } from './trackedWalker';
import { shelterOptics } from './streetOptics';
import { gardenFence, hedge, grove } from './gardenStreets';
import { returnWall } from './blockDepth';
import { windowFrame } from './windowFrame';
import { glazing } from './facadeGlass';
import { waitingBays } from './railSchedule';
import { bicycle } from './cycling';
import { groundPitch } from '../../art/town/projection';
import { furnitureSprites } from '../../art';
import type { FurnitureKind } from '../../art/api';
import { tools } from '../../world/render/drawingTools';
import { lotFloor } from '../../art/town/surfaces';
import { lamp } from './lamplight';
import type { StreetLayer } from './frontage';
import { squareCentres,campusTables, readingSeats, studySeats, cafeSeats } from './expansion';
import { gable, ledge } from '../../art/town/roofForms';
import { basin } from './fountain';
import { sidewalkStone } from './streetMaterials';
import {chairSpacing,tableChairs} from './outdoorSeats';
import { fixture, streetBed, streetBench, streetTree } from './streetFurniture';

type C = CanvasRenderingContext2D;

// One HQ tile is eight ground units. Place sprites by their feet, after the
// pavement pass, so a path's soft edge never cuts through a chair or trunk.
export function furnish(c:C,kind:FurnitureKind,x:number,y:number,variant?:string,maxHeight=Infinity) {
  const {canvas}=furnitureSprites(kind,variant,0,{seed:227}).base;
  const scale=Math.min(.5,maxHeight/canvas.height);
  const w=canvas.width*scale,h=canvas.height*scale;
  c.drawImage(canvas,x-w/2,y-h,w,h);
}
type TableStyle='plain'|'coffee'|'red'|'blue';


function tableSprite(style:TableStyle){
  const image=document.createElement('canvas');
  image.width=36*3;
  image.height=28*3;
  const c=image.getContext('2d')!;
  c.scale(3,3);
  c.translate(18,24);
  furnish(c,'cafe_chair',-chairSpacing,0,'right');
  furnish(c,'cafe_chair',chairSpacing,0,'left');
  furnish(c,'cafe_table',0,1);
  const {box}=tools(c);
  if(style!=='plain'){
    box(-1,-6,2,1.6,'#fff3c6');
    box(-.7,-6,1.4,.6,'#704530');
  }
  if(style==='red'||style==='blue'){
    box(-.6,-14,1.2,9,'#69423a');
    const dye=style==='blue'?'#227b80':'#b95142';
    for(let i=0;i<6;i++){
      const u=-12+4*i;
      c.fillStyle=i%2?'#ffebbb':dye;
      c.beginPath();c.moveTo(0,-20);c.lineTo(u,-12);c.lineTo(u+4.2,-12);c.fill();
      box(u,-12,4,1.7,i%2?'#d8aa70':'#603748');
    }
    box(-1,-21,2,2,'#5e3a37');
  }
  return image;
}

// The southern table foot is one unit below the chair feet. Keep the
// projection, painted image and pedestrian mask on this same baseline.
export function courtyardLayers():StreetLayer[]{
  const sprites=new Map<TableStyle,HTMLCanvasElement>();
  const layers:StreetLayer[]=[];
  function table(mid:number,row:number,style:TableStyle){
    const x=2*mid,y=2*(row+1);
    const shell=()=>{
      if(!sprites.has(style))sprites.set(style,tableSprite(style));
      return sprites.get(style)!;
    };
    layers.push({x,y,seating:tableChairs(mid,row),...streetCover(x,y,72,50,6,shell),
      groundPass:shelterOptics(x,y,72,50,10,shell,6),
      paint(c){c.drawImage(shell(),x-36,y-50,72,56);},
    });
  }
  for(const [x,y] of campusTables)table(x,y,'plain');
  table(3092,607,'plain');
  for(const x of squareCentres)for(const dx of [-21,21]){
    table(x+dx,305,x===1518?'blue':'red');
    table(x+dx,323,'coffee');
  }
  return layers;
}
// Paint a still copy only for the projected silhouette. Live highlights,
// steam and lamps stay in the depth-sorted street layer.
function shelter(x:number,y:number,width:number,height:number,scale:number,
  draw:(c:C,t:number,n:number)=>void,lights:readonly number[],lampY:number):StreetLayer {
  let mask:HTMLCanvasElement|undefined;
  const shell=()=>{
    if(!mask){
      mask=document.createElement('canvas');
      mask.width=width*3;
      mask.height=height*3;
      const g=mask.getContext('2d')!;
      g.scale(3,3);
      g.translate(width/2,height);
      draw(g,0,0);
    }
    return mask;
  };
  return {x,y,...streetCover(x,y,width*scale,height*scale,0,shell),
    groundPass:shelterOptics(x,y,width*scale,height*scale,22,shell),
    paint(c,t,_doors,n=0){
      c.save();
      c.translate(x,y);
      c.scale(scale,scale);
      draw(c,t,n);
      c.restore();
    },
    glow(c,_t,n){
      for(const dx of lights)lamp(c,x+dx*scale,y+lampY*scale,scale*15,n*.65);
    }
  };
}

// Keep the awning, case and counter in one local elevation. Draw the
// glass before the bars and foreground props, including during nightfall.
function kiosk(cx:number,base:number,trim:string,scale=2):StreetLayer {
  const x=cx*2,y=base*2;
  return shelter(x,y,54,40,scale,(c,time,night)=>{
    const {box}=tools(c);
    const shade='#173953';
    const counter=-9, valance=-20;
    returnWall(c,22,-24,0,4,2.5,'#ffcc7b',0,[]);
    box(-22,-25,44,25,shade);
    box(-20,-22,40,18,'#743d36');
    for(const u of [-22,18]){
      box(u,valance,4,-valance,trim);
      box(u+.5,valance,1,18,'#ffc177');
    }
    const top=valance+.5;
    for(let i=0;i<5;i++){
      box(-18+i*3.5,top,3,counter-top,i%2?'#613d39':'#905945');
      box(-18+i*3.5,top,.4,counter-top,'#d39768');
    }
    for(const u of [-21,19]){
      box(u,-19,2,17,'#243351');
      box(u+.4,-19,.6,15,'#ffcc85');
      box(u-1,-3,4,2,'#946144');
    }
    windowFrame(c,'shop',-1,top,18,counter-top,(u,v,w,h)=>{
      box(u,v,w,h,'#224159');
      for(let i=0;i<6;i++){
        const left=u+w*(i+.5)/6;
        const height=h*(i%2?.62:.72);
        box(left-.45,v+h-height, .9,height,'#ffecb4');
        box(left-.86,v+h-height+1,1.72,height-1,['#77dfd2','#ffbd5a','#fb8066'][i%3]);
        box(left-.86,v+h-3,1.72,1,'#ffecb4');
      }
      glazing(c,u,v,w,h,time+cx,night*.55);
    });
    for(let j=0;j<10;j++)box(-19+j*3.8,-8,3.3,7,'#c1865b');
    for(const u of [-17,6]){
      box(u,-6,11,4,shade);
      box(u+.5,-5.5,10,3,trim);
      box(u+1,-5,9,.5,'#ffdb93');
    }
    box(-5,-6,10,4,shade);
    for(let j=0;j<3;j++)box(-3.5+j*3,-5,1.3,1.3,'#ffde87');
    ledge(c,-23,counter,46,2,shade,'#ffd181');
    furnish(c,'coffee_machine',-9,counter,undefined,counter-top);
    furnish(c,'plant_small',-16,counter,'flower');
    gable(c,-24,valance-17,48,13,trim,shade,'#c6774b','#ffdd96',8);
    for(let j=0;j<9;j++){
      const left=-22.5+j*5;
      box(left,valance-5,5,4,j%2?'#ffebc1':trim);
      box(left,valance-1,5,1,j%2?'#e4b979':'#334456');
    }
    // A glazed enamel cup sits on the ridge, above the serving hatch.
    const {oval}=tools(c);
    oval(0,-29,6,5,shade);
    oval(0,-29,5.3,4.4,'#ffcb71');
    oval(0,-29,4.6,3.8,trim);
    oval(2,-29,1.5,1.1,'#ffeecc');
    box(-2.5,-30,4.5,2.8,'#fff2cb');
    box(-3,-26.8,6,.45,'#fff2cb');
    for(let i=0;i<3;i++){
      const p=(time*.64+i/3)%1;
      oval(-9+Math.sin(time*2+p*4),-16-p*3,.5,.75,'rgba(255,244,218,'+(.82*(1-p))+')');
    }
    for(const dx of [-13,12]){
      box(dx-2,-20,4,1.3,shade);
      box(dx-1.6,-19.7,3.2,.7,night>.2?'#fff5b8':'#e6bb70');
    }
  },[-13,12],-19.35);
}
export function courtyardFurniture(c:C) {
  for(const [x] of studySeats)lotFloor(c,'grass',x-17,652,34,25,7);
  for(const [x] of cafeSeats){
    lotFloor(c,'grass',x-27,399,54,40,7);
    lotFloor(c,'grass',x-27,470,54,44,6);
  }
}

// Only the turf belongs to the ground cache. A visitor on the crosswalk
// behind a reading bay must pass behind its shelves and both supports.
export function gardenFurniture():StreetLayer[]{
  const layers:StreetLayer[]=[];
  for(const x of [3726,3786])layers.push(streetBed(x-20,496,40,x<3756?2:1));
  for(const [x,y] of cafeSeats){
    layers.push(streetTree(x,y-14,1,y),streetTree(x,493,.72,480),streetBed(x-10,511,20,1));
  }
  for(const [x,y] of studySeats){
    layers.push(streetTree(x,667,.52,652),
      streetBed(x-16,675,9,2),streetBed(x+7,675,9,2),
      fixture('shelved',x,y-6,16,30,g=>{
        const {box}=tools(g);
        for(const d of [-11,9]){
          box(d,-21,2,21,'#4e3241');
          box(d,-21,.7,20,'#e6a759');
        }
        furnish(g,'bookshelf',0,-3);
        ledge(g,-12,-20,26,6,'#176077','#ffd486');
      }));
    for(const dx of [-9,9])layers.push(fixture('bonsai',x+dx,595,12,30,
      g=>furnish(g,'plant_tall',0,0,'bonsai')));
  }
  for(const [x,y] of readingSeats){
    layers.push(fixture('books',x,y-14,16,30,g=>furnish(g,'bookshelf',0,0)),
      streetBed(x-14,y+30,28,1));
  }
  layers.push(streetBed(3062,603,12,2),streetBed(3110,602,14,1),
    streetBench(3140,615),streetBench(3179,615));
  for(const x of squareCentres){
    layers.push(streetBed(x-27,241,54,1));
    for(const dx of [-35,11])layers.push(streetBed(x+dx,344,24,1));
  }
  return layers;
}

// Quiet gardens on the old farm block. The central arcade and both ends
// remain open to pedestrians approaching the street crossing.
export function neighborhoodSquare(c:C) {
  for(const x of squareCentres){
    lotFloor(c,'grass',x-48,222,96,132,11);
    // One connected stone court from the counter to the public walk.
    c.fillStyle=sidewalkStone(c);
    c.beginPath();
    c.roundRect(x-38,245,76,86,9);
    c.rect(x-6,329,12,25);
    c.fill();
    if(x===1518) basin(c,x,272);
    grove(c,x-45,218,x+45,239);
    for(const dx of [-38,38]){
      hedge(c,x+dx,247,x+dx,278);
      grove(c,x+dx-9,239,x+dx+9,279);
    }
    for(const dx of [-43,11])gardenFence(c,x+dx,x+dx+32,350);
  }
}

// Use HQ sprite anchors and the same bulb rectangle as Lighting.lampHead.
// Street layers and HQ sprites are both measured in actor pixels.
export function readingLights(): StreetLayer[] {
  const sprite = furnitureSprites('floor_lamp',undefined,0,{seed:227}).base;
  const bulb = sprite.rects?.glow;
  const rows = [...readingSeats,...studySeats,...cafeSeats];
  return rows.map(([seat,y],i)=>{
    const offset=i>=readingSeats.length && i<readingSeats.length+studySeats.length?16:12;
    const x = 2*(seat+(i%2 ? offset : -offset)), feet = y*2;
    const left = x-sprite.ax, top = feet-sprite.ay;
    return {
      x, y:feet,
      ...streetCover(left+sprite.canvas.width/2,feet,sprite.canvas.width,sprite.ay,
        sprite.canvas.height-sprite.ay,()=>sprite.canvas),
      groundPass:shelterOptics(left+sprite.canvas.width/2,feet,sprite.canvas.width,
        sprite.ay,8,()=>sprite.canvas,sprite.canvas.height-sprite.ay),
      paint(c){ c.drawImage(sprite.canvas,left,top); },
      glow(c,_time,night){
        if(bulb) lamp(c,left+bulb.x+bulb.w/2,top+bulb.y+bulb.h/2,32,night);
      },
    };
  });
}

// Leave the theatre's east promenade and the police zebra landing unobstructed.
export function civicPockets(c:C):StreetLayer[] {
  const layers:StreetLayer[]=[];
  for(const centre of waitingBays){
    const x=centre*2;
    layers.push(shelter(x,566,104,44,1,waitingBay,[-20,20],-28));
  }
  lotFloor(c,'grass',366,156,37,33,6);
  hedge(c,400,171,400,187);
  gardenFence(c,368,401,160);
  layers.push(streetBed(375,186,22,1));
  // Keep the ticket counter on axis with the gate. The two paths past
  // the garden meet again on the north side of the tunnel mouth.
  for(const x of [365,395]){
    lotFloor(c,'grass',x,245,13,12,3);
    hedge(c,x+1,251,x+12,251);
    gardenFence(c,x+1,x+12,257);
  }
  layers.push(streetBench(386,170));
  layers.push(
    kiosk(387,214,'#a43548',1.24),
    kiosk(1410,277,'#386f79'),
    kiosk(3092,585,'#c45544'),
  );

  layers.push(streetBed(1050,239,9,2));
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
function waitingBay(c:C) {
  const {box}=tools(c);
  const ink='#19273f';
  box(-40,-31,80,26,ink);
  for(let i=0;i<6;i++){
    const u=-38+i*13;
    box(u,-29,11,21,'#48819b');
    box(u,-28,11,8,'#94d7df');
    box(u+1,-28,2,18,'#e1fbff80');
    box(u,-13,11,2,'#29526a');
  }
  for(const u of [-42,36]){
    box(u,-30,6,30,ink);
    box(u+1,-26,2,23,'#507a87');
    box(u-1,-5,8,5,ink);
    box(u,-5,6,1,'#ffcb71');
  }
  ledge(c,-46,-31,92,10,'#28657b','#ffca74');
  for(let i=-3;i<=3;i++){
    box(i*11,-39,2,7,'#162a46');
    box(i*11+2,-39,1,7,'#86cdce');
  }
  for(const dx of [-28,12])box(dx,-29,16,2,'#fff2b6');
}
