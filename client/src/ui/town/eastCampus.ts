import { crossings } from './southBeachPlan';
import { jet } from '../../art/town/flight';
import { tools } from '../../world/render/drawingTools';
import { coveWalks, stadiumCircuit } from './expansion';
import { jetty } from './gardenWater';
import { nationalStadium, stadiumLife, onOval, arena, ovalLength } from './nationalStadium';
import { coconut } from './palm';
import { parasol } from './resort';
import { asphalt, sidewalkStone } from './streetMaterials';
import { streetProp } from './streetProps';

type C=CanvasRenderingContext2D;
const ink='#263751', white='#fff4cd';
const airside='M2610 -438H3940M2680 -438V-151M3888 -438V-151M3180 -438V-151M2680 -255H3888';

// Tall, columnar cypress, broad flowering canopy and coastal dune grass.
function planting(c:C,x:number,y:number,i:number){
  const {oval,box}=tools(c);
  oval(x+3,y,13,3,'#18284541');
  if(i%3===0){
    box(x-1,y-16,3,16,'#65432e');
    for(let j=0;j<12;j++){
      const r=8-j*.55;
      oval(x,y-10-j*3,r,6,'#204739');
      oval(x-1,y-11-j*3,r*.76,4,j%2?'#357155':'#52885b');
      box(x-r+1,y-12-j*3,2,2,'#90ad65');
    }
  }else if(i%3===1){
    box(x-2,y-22,4,22,'#674738');
    for(let j=0;j<11;j++){
      const u=x+10*Math.cos(j*2.4),v=y-15-j*1.6;
      oval(u,v,8,7,'#553c66');oval(u,v-1,7,6,'#9256a2');
      oval(u-1,v-3,6,4,'#c287d4');
      for(let k=0;k<4;k++)box(u-4+k*2,v-5+(k*j)%4,1.4,1.6,'#f8c7e8');
    }
  }else{
    const p=streetProp('tree',x,y);
    c.drawImage(p.canvas,x-p.ax,y-p.ay,p.width,p.height);
  }
}

function airfield(c:C){
  const {box}=tools(c);
  const links=new Path2D(airside);
  c.lineWidth=34;c.strokeStyle=asphalt(c);c.stroke(links);
  c.strokeStyle='#e7ae54';c.lineWidth=1.6;c.stroke(links);
  for(const [x,w] of [[2740,386],[3236,588]]){
    c.fillStyle=asphalt(c);c.fillRect(x,-395,w,146);
    for(let j=x+60;j<x+w-50;j+=130){
      c.strokeStyle='#e3b958';c.lineWidth=1.5;c.strokeRect(j-50,-379,100,111);
      box(j,-279,1,25,white);
      jet(c,j,-323,-Math.PI/2,1.36,0);
    }
  }
  box(2580,-470,1410,64,ink);
  box(2582,-468,1406,60,'#4d596c');
  for(const s of [-1,1]){
    box(2586,-438+s*27,1398,1,white);
    for(let u=2592;u<3980;u+=28)box(u,-439+s*30,5,2,'#b3fff5');
    for(let j=0;j<7;j++)box(s<0?2590:3961,-460+7*j,19,3,white);
  }
  for(let u=2670;u<3930;u+=42)box(u,-439,23,2,white);
  c.font='bold 17px sans-serif';c.fillStyle=white;c.textAlign='center';
  c.fillText('09L',2638,-432);c.fillText('27R',3930,-432);
  for(let i=0;i<34;i++)planting(c,2630+i*39,-483,i);
}

function tennis(c:C){
  const {box}=tools(c);
  for(const x of [4176,4276,4392]){
    box(x-4,86,96,206,ink);
    box(x-2,84,92,204,'#38765b');
    box(x,86,88,200,'#417f93');
    c.strokeStyle=white;c.lineWidth=1;
    c.strokeRect(x,86,88,200);
    c.strokeRect(x+10,86,68,200);
    c.strokeRect(x+10,132,68,108);
    box(x+43.5,132,1,108,white);
    box(x-4,185,96,4,ink);box(x-4,184,96,1,white);
    for(let j=0;j<3;j++)planting(c,x+10+j*30,72,j);
  }
}

function cove(c:C){
  const {box,oval}=tools(c);
  const sand=new Path2D('M4148 752 Q4250 686 4448 724 Q4550 720 4690 780 Q4590 830 4554 910 C4492 1028 4416 934 4320 1012 Q4230 1072 4148 1044Z');
  c.strokeStyle='#8cffff88';c.lineWidth=28;c.stroke(sand);
  c.strokeStyle='#fff9d6';c.lineWidth=10;c.stroke(sand);
  c.fillStyle='#ffda91';c.fill(sand);
  c.save();c.clip(sand);
  for(let i=0;i<1850;i++)box(4150+i*113%515,728+i*137%345,1.6,.8,i%2?'#e7b66c':'#fff4bf');
  for(let i=0;i<26;i++){
    const x=4160+17*i,y=754+Math.sin(i*.72)*12;
    oval(x,y,15,4,'#bbad55');
    for(let j=-6;j<=6;j++){
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+j,y-6,x+j*2,y-8-Math.sin(i+j)*5);
      c.strokeStyle=j%2?'#64824c':'#90a954';c.lineWidth=1.6;c.stroke();
    }
  }
  c.restore();
  for(let i=0;i<10;i++)coconut(c,4175+i*41,783,34+i%3*6,i%2?1:-1,0);
  for(const [x,y] of [[4190,865],[4190,913],[4272,862],[4280,934],[4340,922],[4418,922],[4512,846],[4560,804]])parasol(c,x,y,x%7);
  c.lineWidth=15;c.strokeStyle='#c69260';
  for(const [x,y,...rest] of coveWalks.slice(0,2)){
    c.beginPath();c.moveTo(x,y);
    for(let i=0;i<rest.length;i+=2)c.lineTo(rest[i],rest[i+1]);
    c.stroke();
  }
  jetty(c,4384,872,1076,20);
}

export function eastCampus(c:C){
  c.save();
  const view=c.getTransform();
  if(view.f-128*view.d>=0)airfield(c);
  if(view.e+4100*view.a<c.canvas.width){
    c.lineWidth=52;c.strokeStyle=sidewalkStone(c);c.stroke(new Path2D(stadiumCircuit));
    tennis(c);
    if(view.f+700*view.d<c.canvas.height)cove(c);
    if(view.e+4600*view.a<c.canvas.width){
      nationalStadium(c);
      // Keep trunks clear of the north and south pedestrian approaches.
      for(let i=0;i<196;i++){
        const r=557+9*Math.sin(i*1.6);
        const {x,y}=onOval(i/196*ovalLength(r),r);
        if(Math.abs(y)<56 || Math.abs(x)<100 || y>0 && Math.abs(x)<460)continue;
        planting(c,arena.x+x,arena.y+y,i);
      }
      for(let j=0;j<48;j++){
        const x=4900+j*26;
        if(x<5060 || x>5980)planting(c,x,-340+Math.sin(j*.5)*9,j);
        if(Math.abs(x-5520)>95 && x>5060 && x<5980)planting(c,x,727,j);
      }
    }
  }
  c.restore();
}

export function stadiumCrossings(c:C){
  c.save();
  c.lineWidth=1.2;c.strokeStyle=white;c.setLineDash([9,8]);
  const keep=new Path2D();
  keep.rect(0,-600,6700,2400);
  for(const x of crossings)for(const y of [784,968])keep.rect(x-11,y-18,22,36);
  for(const x of [4992,6048])keep.rect(x-18,766,36,36);
  c.save();c.clip(keep,'evenodd');
  c.stroke(new Path2D(stadiumCircuit));c.restore();c.setLineDash([]);
  c.fillStyle=white;
  for(let i=-6;i<=6;i+=3){
    c.fillRect(4517,192+i,30,1.6);
    for(const x of crossings)for(const y of [784,968])c.fillRect(x+i,y-15,1.6,30);
    for(const x of [4160,4428])c.fillRect(x+i,349,1.6,30);
  }
  c.restore();
}
export const raceDay=stadiumLife;
