import { mulberry32 } from '../../../../shared/hash';
import { bed } from '../../art/town/horticulture';
import { planMetres } from '../../art/town/cityScale';
import { tools } from '../../world/render/drawingTools';
import { jetty } from './gardenWater';
import { coconut } from './palm';
import { drawStall, quayStalls } from './quayMarket';
import { parasol } from './resort';
import { streetProp } from './streetProps';
import { crossings, marketSites, pierAxis, pierEnd, sandGates, surfPoints, surfY } from './southBeachPlan';

type C=CanvasRenderingContext2D;
const ink='#26374d', white='#fffae5';
const courts=[4992,5272,5768,6048];
function visible(c:C,top:number){
  const v=c.getTransform();
  return v.a*4420+v.e<c.canvas.width && v.f+v.d*top<c.canvas.height;
}

// Keep the net and court markings in the same scale as the stadium.
function beachCourt(c:C,x:number,y:number){
  const w=planMetres(16),h=planMetres(8);
  c.save();
  c.translate(x,y);
  c.fillStyle='#d6955359';c.fillRect(-w/2-9,-h/2-9,w+18,h+18);
  c.strokeStyle=white;c.lineWidth=1.5;c.strokeRect(-w/2,-h/2,w,h);
  c.fillStyle='#683b3655';c.fillRect(1,-h/2,10,h);
  c.fillStyle='#2648638c';c.fillRect(-1,-h/2-20,2,h);
  for(const s of [-1,1]){
    const v=s*(h/2+5);
    c.fillStyle=ink;c.fillRect(-2,v-22,4,22);
    c.fillStyle='#f9b442';c.fillRect(-1,v-21,2,18);
    c.fillStyle=white;c.fillRect(-2,v-22,4,3);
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
  const edge=new Path2D();
  for(const [x,y] of surfPoints)edge.lineTo(x,y);
  const sand=new Path2D(edge);
  sand.quadraticCurveTo(6460,1032,6260,964);
  sand.bezierCurveTo(5950,1084,5320,1010,4980,1030);
  sand.quadraticCurveTo(4640,1000,4560,870);
  sand.closePath();
  const gradient=c.createLinearGradient(0,1000,0,1480);
  gradient.addColorStop(0,'#e1ba76');gradient.addColorStop(.24,'#f3d09a');gradient.addColorStop(.75,'#ffe0a2');gradient.addColorStop(1,'#eeb976');
  c.fillStyle=gradient;c.fill(sand);
  for(const [width,color] of [[90,'#50dfda46'],[52,'#a1f2de8a'],[20,'#fff0c1'],[9,'#fffae2']] as const){
    c.lineWidth=width;c.strokeStyle=color;c.stroke(edge);
  }
  c.save();c.clip(sand);
  for(let j=0;j<6200;j++)box(4560+rand()*1920,974+rand()*568,rand()*2+.5,.8,j%3?'#ac623431':'#fffad4ac');
  c.restore();
  // Mixed tree belts along the parkway. Reserve the full path at each gate.
  for(const y of [833,899,949]){
    for(let x=4660;x<6390;x+=16+rand()*11){
      if(crossings.some(u=>Math.abs(u-x)<41)||[4992,6048].some(u=>Math.abs(u-x)<40))continue;
      if(y===949 && x>4950 && x<6090)continue;
      if(y===833 && (x<4860 || x>6180))continue;
      if(x<4720 && y>880)continue;
      const base=y-rand()*12,k=.5+rand()*.54;
      const p=streetProp(rand()<.2?'pine':'tree',x,base);
      c.drawImage(p.canvas,x-p.ax*k,base-p.ay*k,p.width*k,p.height*k);
    }
  }
  for(let i=0;i<34;i++){
    const x=4732+i*48;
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
  for(const x of courts)beachCourt(c,x,1280);
  for(const x of [4724,4844,5116,5392,5648,5924,6196,6316]){
    rescueChair(c,x,1224);
    for(let row=0;row<3;row++)for(let j=-1;j<=1;j++){
      const u=x+j*37+row*6, y=1276+row*52;
      if(y+40<surfY(u))parasol(c,u,y,Math.floor(rand()*24));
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

export function southBeachLife(c:C,t:number){
  if(!visible(c,1040))return;
  const view=c.getTransform(),start=Math.max(0,Math.floor((-view.e/view.a-4560)/4));
  const end=Math.min(surfPoints.length,2+Math.ceil(((c.canvas.width-view.e)/view.a-4560)/4));
  if(start>=end)return;
  c.save();
  for(let j=0;j<3;j++){
    c.strokeStyle=['#ffffffad','#dcffffaa','#9afff280'][j];
    c.lineWidth=1.5+j*.3;c.beginPath();
    for(let i=start;i<end;i++){
      const [x,y]=surfPoints[i];
      if(Math.abs(x-pierAxis)<19)continue;
      const v=y+9+j*12+Math.sin(i*.27+t*1.6+j)*3+Math.sin(i*.08-t)*4;
      if(i===start||x===pierAxis+20)c.moveTo(x,v);else c.lineTo(x,v);
    }
    c.stroke();
  }
  c.restore();
}
