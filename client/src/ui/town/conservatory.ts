import { tools } from '../../world/render/drawingTools';
import { cupola, gable, ledge } from '../../art/town/roofForms';
import { streetRoom } from './streetRooms';
import { streetDoor } from './automaticDoor';
import { glazing } from './facadeGlass';
import { pot } from './roomPlants';

export const greenhouseGates = [
  {x:1480,y:484,room:'palms',plant:'palm',frame:'#236568'},
  {x:1552,y:484,room:'orchids',plant:'flower',frame:'#873f62'},
  {x:1336,y:572,room:'ferns',plant:'fern',frame:'#3f7160'},
  {x:1404,y:572,room:'nursery',plant:'monstera',frame:'#395b88'},
] as const;
type House = typeof greenhouseGates[number];
type Brush = CanvasRenderingContext2D;

export function conservatory(c:Brush, {x,y,room,plant,frame}:House) {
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
    box(left-1,-22,15,19,ink);
    c.drawImage(view,side<0?0:view.width/2,0,view.width/2,view.height,left,-21,13,16);
    box(left,-21,13,16,'#82e9fc22');
    box(left+6,-21,1,16,frame);
    box(left,-18,13,1,gold);
    box(left,-5,13,1,gold);
    pot(c,side*15,0,plant==='flower'||plant==='fern'?12:10,plant,x+side);
  }
  if(room==='palms'){
    cupola(c,0,-26,22,19,'#d7ffff',frame,'#172a43',gold);
  }else if(room==='orchids'){
    for(const u of [-24,0])gable(c,u,-44,24,19,'#ca7680',frame,'#ffded5',gold,4);
  }else if(room==='ferns'){
    ledge(c,-24,-26,48,15,frame,gold);
    ledge(c,-15,-38,30,7,'#88bd98',gold);
    for(let i=-2;i<=2;i++)box(i*6-2,-36,4,8,'#94e4d7');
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
    if(n>0){
      g.save();
      g.globalAlpha*=n*.28;
      box(left,-17,13,12,'#ffc471');
      g.restore();
    }
    const phase=t+house.x*.03+left*.07;
    for(const dx of [0,7])glazing(g,left+dx,-21,6,3,phase,n);
    const level=.45+.35*Math.sin(phase*1.6);
    box(left+2,-24,9,.7,'rgba(255,235,156,'+level+')');
  }
}
