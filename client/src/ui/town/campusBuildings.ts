import { streetCover } from './trackedWalker';
import { elevationCrop, streetOptics } from './streetOptics';
import { streetDoor } from './automaticDoor';
import { cityScale } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';
import { gable, ledge } from '../../art/town/roofForms';
import { tools } from '../../world/render/drawingTools';
import { finishes, districtStyle } from '../../world/layout/roomStyle';
import { campusFronts } from './expansion';
import type { StreetLayer } from './frontage';
import { drawElevation, beginWindows, cutPane, paintWindows } from './windows';
import { streetRoom } from './streetRooms';
import { windowFrame } from './windowFrame';
import { enamel, glazing, sconce } from './facadeGlass';
import { lamp } from './lamplight';
import { masonry } from './materials';
import { furnish } from './courtyardFurniture';

type Site = typeof campusFronts[number];
const pad=4;
const displayTop=-13, counter=-5, displayHeight=counter-displayTop;
const lampY=(displayTop+counter)/2;

const ivory='#fff0c7';
const counterHalf=(room:Site['room'])=>room==='cafe'?19:13;

// The cached mask contains the trim and real Office fittings. Leave the
// openings transparent for the same room lighting pass used by the school.
function elevation({room,half,height}:Site){
  const sprite=document.createElement('canvas');
  sprite.width=4*(half+pad)*2;
  sprite.height=4*(height+pad*2);
  beginWindows(sprite,room);
  const c=sprite.getContext('2d')!;
  c.scale(4,4);
  c.translate(half+pad,height+pad);
  const {box}=tools(c);
  const [ink,trim,brass]=finishes[districtStyle(room)];
  const garden=room==='nursery', dining=room==='cafe';
  const face=garden?'#276462':dining?'#b56548':'#cfa56b';
  function wall(left:number,w:number,rise:number){
    box(left,-rise,w,rise,ink);
    box(left+1,-rise+1,w-2,rise-3,face);
    if(!garden)masonry(c,left+1,-rise+1,w-2,rise-3,3);
    box(left,-3,w,2,trim);
    box(left,-3,w,.65,brass);
  }
  function windowBay(x:number,y:number,w:number,h:number,warm:boolean){
    box(x-1,y-1,w+2,h+2,ink);
    cutPane(c,x,y,w,h,warm,true);
    box(x-1,y+h,w+2,1,brass);
    box(x-1,y-1.6,w+2,.65,ivory);
  }
  wall(-half,half*2,26);
  if(dining){
    for(const d of [-1,1]){
      const x=d*35;
      ledge(c,x-14,-25,28,10,'#245069',brass);
      windowBay(x-10,-19,20,13,true);
      for(let j=0;j<8;j++)box(x-12+3*j,-24,3,4,j%2?'#26685e':ivory);
    }
    wall(-23,46,41);
    for(let i=0;i<4;i++)windowBay(-20+i*10.5,-39,8.5,9,i%3===0);
    for(let u=-21;u<22;u+=2)box(u,-30,.65,5,ink);
    box(-22,-30,44,1,brass);
    ledge(c,-24,-25,48,3,trim,brass);
    const eave=24, ridge=-height, foot=-41;
    gable(c,-eave,ridge,eave*2,foot-ridge,'#327c81','#183953',face,ivory,9);
    // Folded copper ridge and a row of inset lights follow the café's four bays.
    box(-4,ridge-.6,8,1.1,ink);
    box(-3,ridge-1.6,6,1.5,trim);
    box(-3,ridge-1.6,6,.45,brass);
    for(const side of [-1,1]){
      const u=side*17;
      box(u-1,ridge+1,2.4,3.8,ink);
      box(u-.65,ridge+1.5,1.45,2.8,'#98725c');
      box(u-1.4,ridge+1,3.2,.7,brass);
    }
    box(-23,foot-.65,46,1.1,ink);
    for(let i=0;i<4;i++){
      const centre=-20+i*10.5+4.25;
      box(centre-2,foot-.6,4,.65,brass);
      box(centre-1,foot-.6,2,.4,ivory);
    }
  }else if(garden){
    // Sloping glazed roof with a bright ridge and narrow copper ribs.
    gable(c,-18,-height,36,height-23,'#94d4ca','#428697',trim,ivory,8);
    for(const x of [-15,-7,1,9])windowBay(x,-22,6,5,false);
  }else{
    gable(c,-18,-height,36,13,'#586a87','#293b56',face,brass,7);
    for(const x of [-14,-4,6])windowBay(x,-24,8,7,true);
  }
  if(!dining){
    // Full-height entrance between two display recesses. Keep the sill,
    // transom and the live door leaves in separate vertical bands.
    for(const left of [-13,6]){
      windowBay(left,-14,7,10,false);
      box(left,-4,7,1,brass);
      box(left,-3,7,2,trim);
    }
    box(-6,-16,12,16,ink);
    box(-5.4,-15.8,10.8,1,brass);
    ledge(c,-6.5,-16.5,13,2,trim,ivory);
    box(-6,0,12,1,brass);
    box(-7,1,14,1,ivory);
    box(-7,2,14,.7,ink);
    return sprite;
  }
  const span=counterHalf(room);
  box(-span-1,-16,2*span+2,14,ink);
  // The awning ends at -13 and the counter begins at -5. Keep the
  // shared live display entirely between those courses.
  windowFrame(c,room,-span,displayTop,2*span,displayHeight);
  for(const d of [-1,1]){
    const x=(span+2)*d;
    box(x-1,-24,2,23,trim);
    box(x-1,-5,2,2,brass);
    box(x-1,-23,2,1,ivory);
  }
  ledge(c,-span-2,-15,2*span+4,2,trim,brass);
  if(dining){
    furnish(c,'coffee_machine',-11,counter,undefined,displayHeight);
    furnish(c,'plant_small',12,counter,'flower',displayHeight);
    c.save();
    c.translate(0,-20);
    c.scale(.72,.72);
    enamel(c,'hearth',0,0);
    c.restore();
  }
  box(-span,-5,2*span,4,trim);
  for(let i=1-span;i<span;i+=3)box(i,-4,1.8,2,face);
  ledge(c,-span-1,-5,2*span+2,1,ink,brass);
  return sprite;
}

export function campusBuildings():StreetLayer[]{
  return campusFronts.map(site=>{
    const {x,y,half,height,room}=site;
    const span=counterHalf(room),lamps=span+2;
    const width=2*(half+pad), h=height+2*pad;
    let cached:HTMLCanvasElement|undefined;
    const shell=()=>cached??=elevation(site);
    return {
      x:x*cityScale.plan,y:y*cityScale.plan,
      groundPass:streetOptics(x*2,y*2,half*2,height,[[0,100,0]],shell,0,
        elevationCrop(half*2,width/2,height+pad,2*(site.walk-y))),
      ...streetCover(x*2,y*2,2*width,2*(height+pad),2*pad,shell,true),
      signBounds:room==='cafe'?[{x:x*2-14,y:y*2*groundPitch-56,width:28,height:28}]:[],
      paint(c,t,doors,n=0){
        const sprite=shell();
        c.save();
        c.translate(x*2,y*2);
        c.scale(2,2/groundPitch);
        paintWindows(c,sprite,-width/2,pad-h,width,h,t,n);
        // Keep the full display in view. The generic bottom crop of a
        // narrow opening cuts off bookshelves and tall plants.
        if(room==='cafe'){
          c.drawImage(streetRoom(room,'window'),-span,displayTop,span*2,displayHeight);
          glazing(c,-span,displayTop,span*2,displayHeight,t+x*.07,n*.52);
        }
        drawElevation(c,sprite,-width/2,pad-h,width,h);
        if(room!=='cafe')streetDoor(c,room,0,0,5,14,doors.get('home/'+x+'/'+(4*Math.ceil(y/4)))??0,n);
        for(const d of [-1,1]){
          c.save();
          c.translate(d*lamps,lampY);
          c.scale(.55,.8);
          sconce(c,0,0,n);
          c.restore();
        }
        c.restore();
      },
      glow(c,_t,n){
        for(const d of [-1,1])lamp(c,2*(x+d*lamps),2*(y+lampY/groundPitch),13,n*.5);
      },
    };
  });
}
