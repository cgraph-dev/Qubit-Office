import { track } from './streetTrack';
import { mulberry32 } from '../../../../shared/hash';
import { crossings } from './southBeachPlan';
import { jet } from '../../art/town/flight';
import { tools } from '../../world/render/drawingTools';
import { channelDeck, lookoutGates, lookoutWalk, coveWalks, stadiumCircuit, stadiumRing, stadiumWalks, northConcourse } from './expansion';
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

function channelPath(){
  const path=new Path2D();
  path.moveTo(lookoutWalk[0],lookoutWalk[1]);
  for(let i=2;i<lookoutWalk.length;i+=2)path.lineTo(lookoutWalk[i],lookoutWalk[i+1]);
  return path;
}

function shoreCircuit(c:C){
  const {west,east,y}=channelDeck;
  const path=channelPath();
  c.save();
  c.lineJoin='round';
  for(const [width,color] of [[17,'#7c6848'],[15,'#ffe7a7'],[12,'#dcac68']] as const){
    c.lineWidth=width;c.strokeStyle=color;c.stroke(path);
  }
  // The deck floor runs across the inlet. Keep piles vertical in screen space.
  c.fillStyle='#15364b66';c.fillRect(west+4,y-5,east-west,22);
  c.fillStyle='#543e37';c.fillRect(west,y-10,east-west,21);
  for(let x=west;x<east;x+=4){
    c.fillStyle=x%8?'#d18a51':'#c27b45';c.fillRect(x,y-9,3.6,18);
    c.fillStyle='#ffd994';c.fillRect(x,y-9,.7,18);
  }
  for(const v of [y-9,y+10]){
    c.fillStyle='#633738';c.fillRect(west,v-4,east-west,2);
    c.fillStyle='#ffc574';c.fillRect(west,v-4,east-west,.7);
    for(let x=west;x<=east;x+=16){
      c.fillStyle='#412e38';c.fillRect(x-1.6,v-6,3.2,8);
      c.fillStyle='#ac613e';c.fillRect(x-1,v-5,1.3,6);
      c.fillStyle='#ffdf98';c.fillRect(x-1.5,v-6,3,1.4);
    }
  }
  c.restore();
}

// Keep runway thresholds clear. The exposed edges use low stone and scrub,
// rising into irregular woods in the lee of the inlet and the arena.
export function coastalBelt(c:C,shore:Path2D){
  const {oval,box}=tools(c);
  const m=c.getTransform();
  const road=new Path2D(stadiumCircuit);
  const trail=channelPath();
  c.save();
  c.clip(shore);
  for(let y=-550;y<760;y+=11){
    if(m.f+(y+12)*m.d<0||m.f+(y-60)*m.d>c.canvas.height)continue;
    for(let x=2450;x<6620;x+=13){
      if(m.e+x*m.a< -40||m.e+x*m.a>c.canvas.width+32)continue;
      const rand=mulberry32(51827+x+8192*y);
      const a=x+rand()*12,b=y+rand()*10;
      if(a>2562 && a<3984 && b> -496)continue;
      if(a<4100 && b> -166)continue;
      if(a>4100 && a<4532 && b> -10)continue;
      const p=new DOMPoint(a,b).matrixTransform(m);
      if(p.x< -24||p.x>c.canvas.width+24||!c.isPointInPath(shore,p.x,p.y))continue;
      c.lineWidth=86;
      if(c.isPointInStroke(road,p.x,p.y))continue;
      if(a>4532 && a<6508 && b> -460 && b<784){
        const dx=Math.max(0,Math.abs(a-5520)-540);
        const dy=Math.max(0,Math.abs(b-162)-172);
        if(dx*dx+dy*dy<481*481)continue;
      }
      if(a>4070 && a<4532){
        c.lineWidth=44;
        if(c.isPointInStroke(trail,p.x,p.y)||c.isPointInStroke(trail,p.x,p.y-13*m.d))continue;
      }
      c.lineWidth=38;
      const fringe=c.isPointInStroke(shore,p.x,p.y);
      if(fringe || (a<4100&&Math.abs(b+438)<46)){
        if(rand()<.38)continue;
        const r=2+rand()*6;
        oval(a,b,r,3,'#574d45');oval(a,b-2,r,3,'#948674');
        oval(a-1,b-3,r*.72,1.7,'#d7c299');
        for(let j=0;j<4;j++)box(a+j*1.6,b-4-rand()*3,1,4,'#52703c');
        continue;
      }
      if(rand()<.24+.19*Math.sin(a/32+b/40))continue;
      const s=streetProp(rand()<.38?'pine':'tree',a,b),k=.48+rand()*.53;
      c.drawImage(s.canvas,a-s.ax*k,b-s.ay*k,s.width*k,s.height*k);
    }
  }
  c.restore();
}

// The ring road is squared off at the ends. Offset its actual tangents
// so curb gardens stay parallel through the bends.
const ringSamples=track(stadiumRing);
function arenaVerge(c:C){
  const paths=new Path2D();
  for(const [x,y,...rest] of [northConcourse,...stadiumWalks]){
    paths.moveTo(x,y);
    for(let i=0;i<rest.length;i+=2)paths.lineTo(rest[i],rest[i+1]);
  }
  const m=c.getTransform(),road=new Path2D(stadiumCircuit);
  c.save();
  c.lineCap=c.lineJoin='round';
  for(let i=0;i<ringSamples.length;i+=17){
    const {x,y,angle}=ringSamples[i];
    const a=x-32*Math.sin(angle),b=y+32*Math.cos(angle)+4;
    if(Math.abs(a-arena.x)<78||Math.abs(b-192)<46||i%11===0)continue;
    const u=a*m.a+m.e,v=b*m.d+m.f;
    if(u< -16||u>c.canvas.width+16||v<0||v>c.canvas.height+16)continue;
    c.lineWidth=35;
    if(c.isPointInStroke(paths,u,v)||c.isPointInStroke(paths,u,v-10*m.d))continue;
    c.lineWidth=46;
    if(c.isPointInStroke(road,u,v)||c.isPointInStroke(road,u,v-9*m.d))continue;
    const s=streetProp(i%4===0?'flowers':'bush',a,b,i);
    c.drawImage(s.canvas,a-s.ax*.61,b-s.ay*.61,s.width*.61,s.height*.61);
  }
  for(let i=0;i<230;i++){
    const r=583+Math.sin(i*.65)*8;
    const p=onOval(i/230*ovalLength(r),r);
    const x=arena.x+p.x,y=arena.y+p.y;
    if(Math.abs(x-arena.x)<88||Math.abs(y-192)<46)continue;
    const u=x*m.a+m.e,v=y*m.d+m.f;
    if(u< -24||u>c.canvas.width+24||v<0||v>c.canvas.height+44)continue;
    c.lineWidth=64;
    if(c.isPointInStroke(road,u,v)||c.isPointInStroke(road,u,v-20*m.d))continue;
    c.lineWidth=40;
    if(c.isPointInStroke(paths,u,v)||c.isPointInStroke(paths,u,v-16*m.d))continue;
    c.save();c.translate(x,y);c.scale(.66,.66);c.translate(-x,-y);planting(c,x,y,i);c.restore();
  }
  c.restore();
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
  for(let i=0;i<1400;i++)box(4150+i*113%385,748+i*137%180,1.6,.8,i%2?'#e7b66c':'#fff4bf');
  for(let i=0;i<26;i++){
    const x=4160+17*i,y=754+Math.sin(i*.72)*12;
    oval(x,y,15,4,'#bbad55');
    for(let j=-6;j<=6;j++){
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+j,y-6,x+j*2,y-8-Math.sin(i+j)*5);
      c.strokeStyle=j%2?'#64824c':'#90a954';c.lineWidth=1.6;c.stroke();
    }
  }
  for(let i=0;i<10;i++)coconut(c,4175+i*41,783,34+i%3*6,i%2?1:-1,0);
  for(const [x,y] of [[4190,865],[4190,913],[4272,862],[4280,934],[4340,922],[4418,922],[4512,874],[4572,806]])parasol(c,x,y,x%7);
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
    shoreCircuit(c);
    tennis(c);
    if(view.f+700*view.d<c.canvas.height)cove(c);
    if(view.e+4600*view.a<c.canvas.width){
      nationalStadium(c);
      arenaVerge(c);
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
  for(const x of lookoutGates)keep.rect(x-10,-2,20,36);
  for(const x of crossings)for(const y of [784,968])keep.rect(x-11,y-18,22,36);
  for(const x of [4992,6048])keep.rect(x-18,766,36,36);
  c.save();c.clip(keep,'evenodd');
  c.stroke(new Path2D(stadiumCircuit));c.restore();c.setLineDash([]);
  c.fillStyle=white;
  for(let i=-6;i<=6;i+=3){
    for(const x of lookoutGates)c.fillRect(x+i,1,1.6,30);
    c.fillRect(4517,192+i,30,1.6);
    for(const x of crossings)for(const y of [784,968])c.fillRect(x+i,y-15,1.6,30);
    for(const x of [4160,4428])c.fillRect(x+i,349,1.6,30);
  }
  c.restore();
}
export const raceDay=stadiumLife;
