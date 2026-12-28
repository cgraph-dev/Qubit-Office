import {bed} from '../../art/town/horticulture';
import {mulberry32} from '../../../../shared/hash';
import {gable} from '../../art/town/roofForms';
import {lamp} from '../../art/town/lamp';
import {tools} from '../../world/render/drawingTools';
import {windowFrame} from './windowFrame';
import {meadowMaterial} from './mapTerrainDetails';
import {jetty} from './gardenWater';
import {streetProp} from './streetProps';
import {coconut} from './palm';
import {vessel,sailings} from './harborFleet';
import {southLinks} from './mainland';
import {headlands,harborDecks,harborTrails,slipways} from './soundPlan';
import {groundTiles} from './groundTiles';
import {beacon} from './beacon';
import type {StreetLayer} from './frontage';

type C=CanvasRenderingContext2D;
const ink='#1a2c45',cream='#ffedbe';

function club(c:C,t:number,night:number){
  const {box,oval}=tools(c);
  c.save();
  c.translate(3104,1332);
  oval(6,1,80,10,'#16263d54');
  for(const side of [-1,1]){
    const x=side<0?-68:24;
    box(x,-42,44,43,ink);
    box(x+2,-40,40,37,'#ae513c');
    for(let i=0;i<8;i++)box(x+2,-37+4*i,40,1,'#e68954');
    gable(c,x-3,-60,50,21,'#397e83','#204362','#bd6743',cream);
    for(const a of [x+5,x+23])windowFrame(c,'hotel',a,-32,16,22,(u,v,w,h)=>{
      box(u,v,w,h,'#387699');box(u,v,w,h*.3,'#a4e1df');
      c.save();c.globalAlpha*=night*.86;box(u,v,w,h,'#ffb450');c.restore();
    });
    for(const u of [x+2,x+39])box(u,-38,3,36,cream);
    box(x-1,-9,46,3,ink);
    for(let i=0;i<10;i++)box(x+1+4*i,-8,1,7,cream);
  }
  box(-25,-53,50,55,ink);
  box(-23,-53,46,51,'#e2ab6b');
  box(-1,-93,2,27,ink);
  c.fillStyle='#d9463a';c.beginPath();c.moveTo(1,-93);c.lineTo(15,-89+Math.sin(4*t));c.lineTo(1,-84);c.fill();
  gable(c,-30,-76,60,28,'#35898f','#19516a','#cf7048',cream);
  oval(0,-45,10,10,ink);oval(0,-45,8,8,'#287587');
  box(-.6,-51,1.2,12,cream);box(-5,-48,10,1.5,cream);
  for(const s of [-1,1]){
    for(let j=0;j<6;j++)box(j*s,-40-j*j*.12,1.4,1.6,cream);
    box(s*17-2,-44,4,43,cream);
    box(s*15-2,-21,4,7,ink);box(s*15-1,-20,2,5,'#ffbf57');
    lamp(c,s*15,-18,12,night);
    const x=s<0?-11:0;
    box(x,-25,11,25,ink);box(x+1,-24,9,21,'#205471');box(x+1,-24,9,5,'#8bd2d3');
    box(x+5-3*s,-13,1,5,cream);
  }
  box(-19,-32,38,5,ink);box(-18,-31,36,2,cream);
  for(let i=0;i<4;i++){box(-14-i,2*i,28+2*i,2,'#674841');box(-14-i,2*i,28+2*i,.8,cream);}
  c.restore();
}

export function* buildSailHarbor(layers:StreetLayer[]){
  const tile=document.createElement('canvas');
  tile.width=4560;tile.height=1632;
  const c=tile.getContext('2d',{willReadFrequently:true})!;
  c.scale(3,3);c.translate(-2860,-1068);
  c.lineCap=c.lineJoin='round';
  const land=new Path2D(headlands.join(' '));
  c.save();
  // Only the two sea-facing arms receive surf. Their backs are inland.
  c.clip(new Path2D('M2860 1508 H3040 L3220 1380 V1196 H3992 V1300 H4360 V1612 H2860Z'));
  for(const [w,color] of [[48,'#45e2d655'],[30,'#84e8dc'],[24,'#f3ffe5'],[20,'#dbaf71'],[14,'#ffe5ac'],[4,'#836c53']] as const){
    c.lineWidth=w;c.strokeStyle=color;c.stroke(land);
  }
  c.restore();
  meadowMaterial(c,land);
  const trail=new Path2D();
  for(const [x,y,...rest] of [...harborTrails,...southLinks]){
    trail.moveTo(x,y);
    for(let i=0;i<rest.length;i+=2)trail.lineTo(rest[i],rest[i+1]);
  }
  for(const [w,hue] of [[20,'#92643f'],[18,'#ffde98'],[14,'#dbb07b']] as const){
    c.lineWidth=w;c.strokeStyle=hue;c.stroke(trail);
  }
  const rng=mulberry32(7181);
  for(let y=1132;y<1580;y+=12){
    if(y%48===28)yield;
    for(let x=2900;x<4350;x+=12){
      const a=x+Math.floor(rng()*10),b=y+Math.floor(rng()*10);
      const u=(a-2860)*3,v=(b-1068)*3;
      if(!c.isPointInPath(land,u,v))continue;
      if((a>3024&&a<3184&&b>1232&&b<1360)||(a>3976&&a<4088&&b>1400))continue;
      c.lineWidth=44;
      if(c.isPointInStroke(trail,u,v)||c.isPointInStroke(trail,u,v-72))continue;
      if(c.isPointInStroke(land,u,v)){
        if(rng()<.5)coconut(c,a,b,24+rng()*18,rng()>.5?1:-1,0);
        continue;
      }
      if(rng()>.68)continue;
      const s=streetProp(rng()>.8?'pine':'tree',a,b),k=.53+rng()*.52;
      c.drawImage(s.canvas,a-s.ax*k,b-s.ay*k,s.width*k,s.height*k);
    }
  }
  c.fillStyle='#f0c983';c.fillRect(3096,1330,16,16);
  for(const x of slipways)jetty(c,x,1224,1376,18);
  for(const [x,y,u,v] of harborDecks){
    if(x===u)jetty(c,x,y,v,20);
    else {c.save();c.translate(x,y);c.rotate(-Math.PI/2);jetty(c,0,0,u-x,22);c.restore();}
  }
  for(const x of [3040,3084,3128,3172])coconut(c,x,1270,26+(x%5),x>3104?1:-1,0);
  for(const x of [3032,3144])bed(c,x,1338,32,1);
  for(const x of [3056,3084,3112,3140,3168]){
    const s=streetProp('bush',x,1248,x);
    c.drawImage(s.canvas,x-s.ax,1248-s.ay,s.width,s.height);
  }
  // Mooring access breaks the handrail at every finger.
  for(const x of slipways){
    c.fillStyle='#be7f4f';c.fillRect(x-8,1232,16,5);
    c.fillStyle='#f9c581';c.fillRect(x-8,1235,16,.8);
  }
  const tower=beacon(4032,1464,false);
  tower.glow=(ctx,t,n)=>lamp(ctx,8064,2837,36,n*(.7+.3*Math.sin(t*.86)));
  layers.push(tower);
  for(const x of [3008,3264,3344,3424,3504,3584,3664,3744,3824,3904,4144]){
    const y=x===3008||x===4144?1132:1214;
    const u=x===3008?2998:x===4144?4154:x;
    c.fillStyle=ink;c.fillRect(u-1,y-10,2,11);c.fillRect(u-2.5,y-12,5,5);
    c.fillStyle=cream;c.fillRect(u-1.6,y-11,3.2,3);
    layers.push({x:2*u,y:2*y,paint(){},glow(ctx,t,n){
      lamp(ctx,2*u,2*y-19,32,n);
      ctx.save();ctx.globalAlpha=n*.5;ctx.fillStyle='#ffce79';
      for(let j=0;j<7;j++){
        const ripple=Math.sin(3*t+j*1.72+u);
        ctx.fillRect(2*u-5+ripple,2*y-36-j*4,9+4*ripple,1.8);
      }
      ctx.restore();
    }});
  }
  layers.push({x:6208,y:2664,glow(ctx,_t,n){
    for(const side of [-1,1])lamp(ctx,6208+side*30,2628,24,n);
  },paint(c,t,_doors,night=0){
    c.save();c.scale(2,2);club(c,t,night);c.restore();
  }});
  const draw=yield* groundTiles(tile);
  return (ctx:C)=>{ctx.save();ctx.translate(5720,2136);draw(ctx);ctx.restore();};
}

export function sailHarborLife(c:C,t:number,night:number){
  const {oval,box}=tools(c);
  for(const [i,x] of slipways.entries()){
    for(const side of [-1,1]){
      const a=x+side*35;
      const b=1314+side*21+Math.sin(t*1.6+i+side);
      oval(a,b+3,18,24,'#07376055');
      c.save();c.translate(a,b);c.scale(1.13,1.13);
      vessel(c,sailings[(i+(side+1))%2?1:6],Math.PI/2+.028*Math.sin(t+i),t);
      c.restore();
      box(x+side*8-1,1368,2,7,ink);box(x+side*8-1,1367,2,2,cream);
      lamp(c,x+side*8,1368,12,night,'amber');
    }
    for(let j=0;j<16;j++){
      const u=x+62+Math.sin(t*.6+j)*12,v=1250+(j*59)%157;
      box(u,v,4+Math.sin(t+j)*2,1,'#a2f6ec9c');
    }
  }
}
