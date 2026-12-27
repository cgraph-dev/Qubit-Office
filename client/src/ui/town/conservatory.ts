import { roofGallery } from './blockDepth';
import { windowFrame } from './windowFrame';
import { tools } from '../../world/render/drawingTools';
import { cupola, gable, ledge } from '../../art/town/roofForms';
import { streetRoom } from './streetRooms';
import { streetDoor } from './automaticDoor';
import { displayGlazing } from './facadeGlass';
import { pot } from './roomPlants';

// The lintel ends at -19 and the planter sill starts at -5.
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
  oval(0,0,24,3,'#201e3540');
  box(-23,-25,46,26,ink);
  box(-22,-24,44,23,frame);
  const view=streetRoom(room,'window');
  for(const side of [-1,1]){
    const left=side<0?-21:8;
    windowFrame(c,'garden',left,-19,13,14,(u,v,w,h)=>{
      c.drawImage(view,side<0?0:view.width/2,0,view.width/2,view.height,u,v,w,h);
      box(u,v,w,h,'#82e9fc22');
    });
    box(left,-5,13,1,gold);
  }
  if(room==='palms'){
    cupola(c,0,-26,22,19,'#d7ffff',frame,'#172a43',gold);
  }else if(room==='orchids'){
    for(const u of [-24,0])gable(c,u,-44,24,19,'#ca7680',frame,'#ffded5',gold,4);
  }else if(room==='ferns'){
    ledge(c,-24,-26,48,15,frame,gold);
    const face=roofGallery(c,-16,-39,30,-25,-25,frame,gold,true);
    const pitch=(face-2)/4;
    for(let i=0;i<4;i++){
      windowFrame(c,'garden',-15+i*pitch,-36,pitch-1,10,(a,b,w,h)=>{
        box(a,b,w,h,'#4d8997');
        box(a,b,w,h*.4,'#94e4d7');
      });
    }
  }else{
    gable(c,-24,-47,48,22,'#79bbda',frame,'#9bcee5',gold,9);
    oval(0,-31,4,4,ink);
    for(let i=-1;i<=1;i++)box(-2,-31+i*1.6,4,.8,gold);
  }
  ledge(c,-25,-23,50,4,frame,gold);
  box(-7.5,-22,15,23,ink);
  streetDoor(c,room,0,0,6.5,21,0);
  c.restore();
}

// Paint only the moving glass, transom lamps and leaves over the cached shell.
export function houseLights(g:Brush,house:House,t:number,n:number,open=0){
  if(open)streetDoor(g,house.room,0,0,6.5,21,open);
  const {box}=tools(g);
  for(const left of [-21,8]){
    const phase=t+house.x*.03+left*.07;
    greenhouseGlass(g,left,-19,phase,n*.48);
    // Foreground foliage occludes the moving reflection.
    const side=left<0?-1:1;
    const {plant,x}=house;
    pot(g,side*15,0,plant==='flower'||plant==='fern'?12:10,plant,x+side);
    const level=.45+.35*Math.sin(phase*1.6);
    box(left+2,-24,9,.7,'rgba(255,235,156,'+level+')');
  }
}
