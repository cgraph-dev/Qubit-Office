import { roofGallery, returnWall } from './blockDepth';
import { windowFrame } from './windowFrame';
import { tools } from '../../world/render/drawingTools';
import { cupola, gable, frontLedge } from '../../art/town/roofForms';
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
  const bays=room==='ferns'?5:7;
  const pitch=42/bays;
  for(let i=0;i<bays;i++){
    const u=-21+i*pitch;
    windowFrame(c,'garden',u,spring+2,pitch-.45,-spring-27.5,(a,b,w,h)=>{
      box(a,b,w,h,'#42677c');
      box(a,b,w,h*.48,'#a4dfde');
      box(a+.25,b,w*.25,h,'#ecffff66');
    });
  }
  if(room==='palms'){
    cupola(c,0,spring,20,14,'#d7ffff',frame,metal,gold);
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
  oval(0,-26,3.8,3.4,ink);
  oval(0,-26,3.2,2.8,gold);
  oval(0,-26,2.7,2.4,frame);
  for(let i=0;i<3;i++)box(-1.5+i,-25.5-i,1.5,1.5,'#c7ebac');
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
