import { appearanceFromSeed, characterSprite } from '../../art';
import { groundPitch } from '../../art/town/projection';
import { lamp } from '../../art/town/lamp';
import { volleyball } from './volleyball';
import { mulberry32 } from '../../../../shared/hash';
import { bed } from '../../art/town/horticulture';
import { planMetres } from '../../art/town/cityScale';
import { tools } from '../../world/render/drawingTools';
import { jetty } from './gardenWater';
import { coconut } from './palm';
import { drawStall, quayStalls, stallMotion } from './quayMarket';
import { parasol } from './resort';
import { streetProp } from './streetProps';
import { beachTurns, surfWest, surfEast, crossings, marketSites, pierAxis, pierEnd, sandGates, surfPoints, surfY } from './southBeachPlan';

type C=CanvasRenderingContext2D;
const ink='#26374d', white='#fffae5';
const courts=[4904,5104,5296,5496];
function visible(c:C,top:number){
  const v=c.getTransform();
  return v.a*4100+v.e<c.canvas.width && v.f+v.d*top<c.canvas.height;
}

// Keep the net and court markings in the same scale as the stadium.
function beachCourt(c:C,x:number,y:number){
  const w=planMetres(8),h=planMetres(16);
  c.save();
  c.translate(x,y);
  c.fillStyle='#d6955359';c.fillRect(-w/2-9,-h/2-9,w+18,h+18);
  c.strokeStyle=white;c.lineWidth=1.5;c.strokeRect(-w/2,-h/2,w,h);
  c.fillStyle='#683b3655';c.fillRect(-w/2,1,w,4);
  c.fillStyle='#203f58a6';
  for(let i=-34;i<=34;i+=3)c.fillRect(i,-18,.6,10);
  for(let j=-18;j<=-8;j+=2)c.fillRect(-36,j,72,.6);
  c.fillStyle=white;c.fillRect(-36,-20,72,2);
  for(const s of [-1,1]){
    const u=s*(w/2+3);
    c.fillStyle=ink;c.fillRect(u-2,-22,4,22);
    c.fillStyle='#f9b442';c.fillRect(u-1,-21,2,18);
    c.fillStyle=white;c.fillRect(u-2,-22,4,3);
  }
  c.restore();
}

function rescueChair(c:C,x:number,y:number){
  const {box,oval}=tools(c);
  oval(x+3,y,19,4,'#65362f44');
  for(const d of [-1,1]){
    box(x+d*10-1,y-36,3,36,ink);
    box(x+d*10,y-35,1,35,'#f4b474');
  }
  for(let i=0;i<5;i++)box(x-9,y-i*4,19,1.8,'#976043');
  box(x-14,y-26,28,8,ink);box(x-13,y-25,26,6,'#cf5745');
  for(let i=0;i<5;i++){
    box(x-15+i*6,y-41,6,6,i%2?white:'#ce4c40');
    box(x-15+i*6,y-35,6,2,ink);
  }
  oval(x,y-22,5,5,white);oval(x,y-22,3,3,'#e94d42');oval(x,y-22,2,2,ink);
}

export function southBeachGround(c:C){
  if(!visible(c,700))return;
  const {box,oval}=tools(c);
  const rand=mulberry32(932);
  c.save();
  const sand=new Path2D();
  // The cove and the ocean beach share a single wet edge.
  sand.moveTo(4148,1044);
  sand.quadraticCurveTo(4230,1072,4320,1012);
  sand.quadraticCurveTo(4380,960,4464,970);
  sand.quadraticCurveTo(4552,1040,4560,surfPoints[0][1]);
  // Only ocean-facing segments receive foam. The west return is inland.
  const edge=new Path2D();
  for(const [x,y] of surfPoints){edge.lineTo(x,y);sand.lineTo(x,y);}
  // Wrap the beach around the outside of the parkway. The high tide
  // line follows the contour of the eastern headland.
  sand.quadraticCurveTo(5940,820,5952,636);
  sand.bezierCurveTo(5944,570,5984,524,5960,374);
  sand.quadraticCurveTo(5928,260,5952,156);
  sand.quadraticCurveTo(5920,40,5812,-20);
  sand.bezierCurveTo(5960,204,5840,340,5872,452);
  sand.bezierCurveTo(5800,772,5664,776,5620,964);
  sand.bezierCurveTo(5496,1084,5100,1010,4856,1030);
  sand.bezierCurveTo(4700,1004,4620,728,4448,724);
  sand.quadraticCurveTo(4250,686,4148,752);
  sand.closePath();
  const gradient=c.createLinearGradient(0,1000,0,1480);
  gradient.addColorStop(0,'#e1ba76');gradient.addColorStop(.24,'#f3d09a');gradient.addColorStop(.75,'#ffe0a2');gradient.addColorStop(1,'#eeb976');
  c.fillStyle=gradient;c.fill(sand);
  for(const [width,color] of [[90,'#50dfda46'],[52,'#a1f2de8a'],[20,'#fff0c1'],[9,'#fffae2']] as const){
    const wash=c.createLinearGradient(surfWest,0,surfEast,0);
    wash.addColorStop(0,'transparent');wash.addColorStop(.045,color);
    wash.addColorStop(.955,color);wash.addColorStop(1,'transparent');
    c.lineWidth=width;c.strokeStyle=wash;c.stroke(edge);
  }
  c.save();c.clip(sand);
  for(let i=0;i<1400;i++){
    box(5650+rand()*310,120+rand()*930,1+rand()*2,.9,i%2?'#aa703543':'#fffad4bd');
  }
  for(let j=0;j<6200;j++)box(surfWest+rand()*(surfEast-surfWest),974+rand()*568,rand()*2+.5,.8,j%3?'#ac623431':'#fffad4ac');
  c.restore();
  // Dunes on the outside of the bend, clear of the lake circuit.
  for(const [x,y] of [[5904,336],[5892,422],[5860,508],[5828,576],[5784,638],[5744,694],[5704,752],[5676,824]]){
    coconut(c,x,y,32+(y%9),y%3?1:-1,0);
    if(y>=508)parasol(c,x+56,y+14,y%22);
  }
  // Mixed tree belts along the parkway. Reserve the full path at each gate.
  for(const y of [833,899,949]){
    for(let x=4660;x<5750;x+=16+rand()*11){
      if(crossings.some(u=>Math.abs(u-x)<41)||beachTurns.some(u=>Math.abs(u-x)<40))continue;
      if(y===949 && x>4808 && x<5592)continue;
      if(y===833 && (x<4704 || x>5696))continue;
      if(x<4720 && y>880)continue;
      const base=y-rand()*12,k=.5+rand()*.54;
      const p=streetProp(rand()<.2?'pine':'tree',x,base);
      c.drawImage(p.canvas,x-p.ax*k,base-p.ay*k,p.width*k,p.height*k);
    }
  }
  // Dune rosettes at the edge of the canopy, away from court run-off.
  for(let i=0;i<98;i++){
    const x=4640+rand()*1120,y=974+rand()*174;
    if((x>4720&&x<5672) || y<1038 || x<4720&&y<1050)continue;
    oval(x,y,11,3,'#99774455');
    for(let d=-4;d<=4;d++){
      const reach=6+rand()*9;
      c.fillStyle=d%2?'#307767':'#73aa63';
      c.beginPath();c.moveTo(x-3,y);c.lineTo(x+d*3,y-reach);c.lineTo(x+2,y);c.fill();
    }
    for(let j=0;j<4;j++)oval(x+j*2-4,y-4-rand()*3,1.3,1.3,'#ffe184');
  }
  for(let i=0;i<23;i++){
    const x=4660+i*48;
    if(sandGates.some(u=>Math.abs(u-x)<36)||marketSites.some(u=>Math.abs(u-x)<104))continue;
    coconut(c,x,1110+Math.sin(i*2)*18,36+rand()*24,i%2?1:-1,0);
  }
  for(const [i,x] of marketSites.entries()){
    c.fillStyle='#bf8755';c.fillRect(x-76,1052,152,112);
    for(let j=0;j<27;j++)box(x-75,1053+j*4,150,3,j%3?'#dca266':'#edb575');
    for(let j=0;j<3;j++){
      c.save();c.translate(x+46*(j-1),1102);c.scale(1.13,1.13);
      drawStall(c,quayStalls[3*i+j]);c.restore();
      parasol(c,x+46*(j-1),1145,24+(i+j)%4);
    }
    for(const d of [-1,1])bed(c,x+d*54-15,1163,30,i%3);
  }
  for(const x of courts)beachCourt(c,x,1308);
  for(const x of [4768,5004,5396,5632]){
    rescueChair(c,x,1224);
    for(let row=0;row<3;row++)for(let j=-1;j<=1;j++){
      const u=x+j*34, y=1276+row*52;
      if(y+52<surfY(u) && courts.every(cx=>Math.abs(cx-u)>60))parasol(c,u,y,Math.floor(rand()*24));
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<8;i++){
      const x=pierAxis+s*(52+i*18);
      const y=surfY(x)-35;
      oval(x+2,y+2,5,19,'#67393755');oval(x,y,5,19,ink);
      oval(x,y,4,18,['#f15a49','#fed671','#22abbb'][i%3]);box(x-.5,y-16,1,32,white);
    }
  }
  c.restore();
}

export function southBeachDeck(c:C){
  if(!visible(c,1184))return;
  const {box}=tools(c);
  jetty(c,pierAxis,1198,pierEnd-17,32);
  box(pierAxis-50,pierEnd-30,100,46,ink);
  for(let j=0;j<11;j++)box(pierAxis-48,pierEnd-29+j*4,96,3.7,j%2?'#d4a36a':'#c48f60');
  for(const d of [-1,1])for(let i=0;i<3;i++)box(pierAxis+d*48-2,pierEnd-30+i*20,4,6,ink);
}

export function beachLights(c:C,night:number){
  c.save();
  c.scale(2,2);
  if(visible(c,1030)){
    for(const x of marketSites)for(const d of [-1,0,1])lamp(c,x+d*46,1085,23,night*.67);
    for(let y=1210;y<1620;y+=48)for(const d of [-1,1])lamp(c,pierAxis+d*16,y,10,night*.7);
  }
  c.restore();
}

export function southBeachLife(c:C,t:number,night:number){
  if(!visible(c,1040))return;
  const view=c.getTransform(),start=Math.max(0,Math.floor((-view.e/view.a-surfWest)/4));
  const end=Math.min(surfPoints.length,2+Math.ceil(((c.canvas.width-view.e)/view.a-surfWest)/4));
  for(const [i,x] of marketSites.entries()){
    if((x+90)*view.a+view.e<0||(x-90)*view.a+view.e>c.canvas.width)continue;
    for(let j=0;j<3;j++){
      c.save();c.translate(x+46*(j-1),1102);c.scale(1.13,1.13);
      stallMotion(c,quayStalls[3*i+j],t,night);c.restore();
    }
  }
  if(night<.85 && visible(c,1200))for(const [i,x] of courts.entries()){
    if((x+62)*view.a+view.e<0||(x-62)*view.a+view.e>c.canvas.width)continue;
    const age=t+i*7.31;
    c.save();c.translate(x,1308);c.scale(.54,1);c.translate(-110,-94);
    volleyball(c,age,.83,(u,v,pose,dir,player,lean)=>{
      const seed=typeof player==='number'?player:player.seed;
      const s=characterSprite({appearance:appearanceFromSeed(seed+17*i),pose,dir,frame:Math.floor(age*8)%4});
      c.save();c.translate(u,v);c.scale(.5/.54,.5/groundPitch);c.rotate(lean);
      c.drawImage(s.canvas,-s.ax,-s.ay);c.restore();
    });
    c.restore();
  }
  if(start>=end)return;
  c.save();
  for(let j=0;j<3;j++){
    c.strokeStyle=['#ffffffad','#dcffffaa','#9afff280'][j];
    c.lineWidth=1.5+j*.3;c.beginPath();
    for(let i=Math.max(start,4);i<Math.min(end,surfPoints.length-4);i++){
      const [x,y]=surfPoints[i];
      if(Math.abs(x-pierAxis)<19)continue;
      const v=y+9+j*12+Math.sin(i*.27+t*1.6+j)*3+Math.sin(i*.08-t)*4;
      if(i===start||x===pierAxis+20)c.moveTo(x,v);else c.lineTo(x,v);
    }
    c.stroke();
  }
  c.restore();
}
