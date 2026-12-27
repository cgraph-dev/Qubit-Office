import { roofGallery, returnWall } from './blockDepth';
import { windowFrame } from './windowFrame';
import { tools } from '../../world/render/drawingTools';
import { lanternDome, gable, frontLedge } from '../../art/town/roofForms';
import { streetRoom } from './streetRooms';
import { streetDoor } from './automaticDoor';
import { displayGlazing } from './facadeGlass';
import { pot } from './roomPlants';

// The lintel ends at -19 and the planter sill starts at -5.
export const gardenBays=[-21,8] as const;
const greenhouseGlass=displayGlazing('garden',13,14);
export const greenhouseGates = [
  {x:1480,y:484,room:'palms',plant:'palm',frame:'#236568'},
  {x:1552,y:484,room:'orchids',plant:'flower',frame:'#873f62'},
  {x:1336,y:572,room:'ferns',plant:'fern',frame:'#3f7160'},
  {x:1404,y:572,room:'nursery',plant:'monstera',frame:'#395b88'},
] as const;
type House = typeof greenhouseGates[number];
type Brush = CanvasRenderingContext2D;

export function conservatory(c:Brush, {x,y,room,frame}:House) {
  c.save();
  c.translate(x,y);
  c.imageSmoothingEnabled=false;
  const {box,oval}=tools(c);
  const gold='#f5cb83', ink='#242338';
  // The glasshouse wall and the lantern share a recessed brass frame.
  oval(1,1,25,3,'#201e3540');
  box(-23,-26,46,27,ink);
  box(-22,-25,44,24,frame);
  box(-22,-5,44,4,'#1d3345');
  for(const u of [-23,-8,6,21]){
    box(u,-22,2,22,ink);
    box(u+.35,-21,.8,20,gold);
    box(u-.4,-3,2.8,2,'#aa7856');
  }
  const view=streetRoom(room,'window');
  for(const side of [-1,1]){
    const left=side<0?-21:8;
    windowFrame(c,'garden',left,-19,13,14,(u,v,w,h)=>{
      c.drawImage(view,side<0?0:view.width/2,0,view.width/2,view.height,u,v,w,h);
      box(u,v,w,h,'#82e9fc22');
    });
    box(left,-5,13,1,gold);
  }
  // A glazed upper band supports each roof type. Keep a single fascia
  // beneath it so no floating panes or doubled eaves reach the door.
  const metal='#1b3549';
  const spring=room==='palms'?-33:room==='ferns'?-38:-34;
  roofGallery(c,-23,spring,46,-25,-25,frame,gold);
  returnWall(c,23,-25,0,3,1.875,gold,0,[[-19,14]]);
  // Continue the storefront piers through the upper glazing. The centre
  // is a solid sign panel, with no glass or reflected light behind the badge.
  for(const left of gardenBays){
    windowFrame(c,'garden',left,spring+2,13,-spring-27.5,(a,b,w,h)=>{
      box(a,b,w,h,'#42677c');
      box(a,b,w,h*.48,'#a4dfde');
      box(a+.25,b,w*.25,h,'#ecffff66');
    });
    for(const u of [left-.8,left+13]){
      box(u,spring+2,.8,-spring-27,ink);
      box(u,spring+2,.35,-spring-27,gold);
    }
  }
  box(-7,spring+1.6,14,-spring-26,ink);
  box(-6.5,spring+2,13,-spring-27,metal);
  for(const side of [-1,1])for(let i=0;i<3;i++)
    box(side*5.2-1,-30+i*1.35,2,.48,i===1?gold:frame);
  if(room==='palms'){
    lanternDome(c,0,spring-1,44,12,'#d7ffff',frame,metal,gold,8);
  }else if(room==='orchids'){
    for(const u of [-24,0])gable(c,u,-47,24,13,'#ca7680',frame,'#ffded5',gold,4);
  }else if(room==='ferns'){
    roofGallery(c,-14,-44,28,-38,-38,metal,gold,true);
    for(let i=0;i<6;i++)box(-12+i*4,-42,3,2,'#86cebe');
  }else{
    gable(c,-24,-48,48,14,'#79bbda',frame,'#9bcee5',gold,9);
  }
  frontLedge(c,-24,-25,48,3,frame,gold);
  box(-7.5,-22,15,23,ink);
  frontLedge(c,-8,-23,16,2,metal,gold);
  // Enamel leaf on the lintel, never over the opening.
  const cy=-28.5;
  oval(0,cy+.55,4,3.55,ink);
  oval(0,cy,3.7,3.35,gold);
  oval(0,cy,3.15,2.8,frame);
  c.save();
  c.translate(0,cy);
  c.rotate(-.64);
  oval(0,0,2.25,1.3,'#8dc665');
  box(-2.45,-.18,4.4,.36,'#fff7b4');
  c.restore();
  for(const u of [-20,9]){
    box(u,-21,11,1.4,ink);
    box(u,-4,11,.8,gold);
  }
  box(-7,0,14,1.5,'#895b45');
  box(-8,1,16,1.2,'#edc28a');
  c.restore();
}

// Paint only the moving glass, transom lamps and leaves over the cached shell.
export function houseLights(g:Brush,house:House,t:number,n:number,open=0){
  streetDoor(g,house.room,0,0,6.5,21,open,n);
  const {box}=tools(g);
  for(const left of gardenBays){
    const phase=t+house.x*.03+left*.07;
    greenhouseGlass(g,left,-19,phase,n*.48);
    // Foreground foliage occludes the moving reflection.
    const side=left<0?-1:1;
    const {plant,x}=house;
    pot(g,side*18,1,plant==='flower'||plant==='fern'?9:6.5,plant,x+side);
    const level=.45+.35*Math.sin(phase*1.6);
    box(left+2,-20.7,9,.7,'rgba(255,235,156,'+level+')');
  }
}
