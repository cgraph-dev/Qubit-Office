import { lagoonPier } from "./geography";
import { pier } from "./waterfront";
import { paintCycleways } from './cycleways';
import { drawStall,quayStalls,stallMotion } from './quayMarket';
import { refuge } from './highlands';
import { mulberry32 } from '../../../../shared/hash';
import { meadowMaterial } from './mapTerrainDetails';
import { groundTiles } from './groundTiles';
import { streetProp } from './streetProps';
import { datePalm } from './regional';
import { gull } from './seaLife';
import { alpineLake,alpineRiver,estateBank,farmLane,deltaTrails,deltaShore,lagoons } from './reservePlan';

type C=CanvasRenderingContext2D;
function edge(c:C,path:Path2D,bands:[number,string][]){
  for(const [w,hue] of bands){
    c.strokeStyle=hue;c.lineWidth=w;c.stroke(path);
  }
}
export function bridge(c:C,[x,y,u,v]:number[]){
  c.save();
  c.translate(x,y);
  c.rotate(Math.atan2(v-y,u-x));
  const span=Math.hypot(u-x,v-y);
  c.fillStyle='#15364e88';c.fillRect(4,-8,span,21);
  c.fillStyle='#51373b';c.fillRect(0,-10,span,20);
  for(let i=0;i<span;i+=4){
    c.fillStyle=i%12?'#b97d4a':'#c88951';c.fillRect(i,-9,3.8,18);
    c.fillStyle='#edb775';c.fillRect(i,-8,.6,16);
  }
  for(const side of [-9,9]){
    c.fillStyle='#ffcf80';c.fillRect(0,side-1,span,1);
    for(let i=0;i<=span;i+=16){
      c.fillStyle='#412d36';c.fillRect(i-1.6,side-2,3.3,4);
      c.fillStyle='#ffce81';c.fillRect(i-1,side-2,2,1.5);
    }
  }
  c.restore();
}
export function mountainWater(c:C){
  const pool=new Path2D(alpineLake),stream=new Path2D(alpineRiver);
  edge(c,pool,[[19,'#525c40'],[15,'#beb582'],[8,'#9de2ca']]);
  const deep=c.createLinearGradient(0,-340,0,-240);
  deep.addColorStop(0,'#1f556a');deep.addColorStop(.55,'#277e96');deep.addColorStop(1,'#58beb6');
  c.fillStyle=deep;c.fill(pool);
  edge(c,stream,[[34,'#485a45'],[31,'#aaa47a'],[25,'#9ae6d3'],[21,'#388ea1']]);
  c.fillStyle=deep;c.fill(pool);
}
export function ridgeDecks(c:C){
  bridge(c,[1848,-372,1912,-378]);
  bridge(c,[1956,-192,2020,-192]);
  bridge(c,[2112,-68,2112,-32]);
}
function canopy(c:C,x:number,y:number,k:number,palm=false){
  const s=streetProp('tree',x,y);
  const sprite=palm?datePalm({canvas:{width:s.width,height:s.height},ax:s.ax,ay:s.ay},x%2?1:-1):s.canvas;
  c.drawImage(sprite,x-s.ax*k,y-s.ay*k,s.width*k,s.height*k);
}
function reed(c:C,x:number,y:number,h:number){
  c.fillStyle='#1f473e66';c.fillRect(x-4,y,8,1.6);
  for(let i=-3;i<=3;i++){
    const rise=h*(1-Math.abs(i)/5);
    c.strokeStyle=i%2?'#416440':'#a4bf4e';c.lineWidth=1.2;
    c.beginPath();c.moveTo(x+i*.4,y);c.lineTo(x+i*1.6,y-rise);c.stroke();
    if(i===1||i===-2){c.fillStyle='#9a502e';c.fillRect(x+i*1.6-.6,y-rise-2,1.4,3);}
  }
}
const mills=[[1352,1392],[972,1178]];
function mill(c:C,x:number,y:number){
  c.save();c.translate(x,y);
  c.fillStyle='#31403155';c.beginPath();c.ellipse(6,0,31,9,0,0,7);c.fill();
  for(const [path,hue] of [
    ['M-19 0L-12 -49H12L19 0Z','#3c3040'],['M-16 -2L-10 -48H10L16 -2Z','#fae6b9'],
    ['M6 -48H10L16 -2H8Z','#bf9173'],['M-18 -44L-2 -63H3L18 -44Z','#432f41'],
    ['M-14 -46L0 -61L13 -46Z','#b6463b'],['M-14 -46L0 -61L-3 -46Z','#ed854a'],
  ]){c.fillStyle=hue;c.fill(new Path2D(path));}
  c.fillStyle='#483444';c.fillRect(-5,-15,10,15);c.fillRect(-20,-23,40,3);
  c.fillStyle='#905336';c.fillRect(-3,-13,6,13);
  for(const a of [-9,4]){
    c.fillStyle='#27304a';c.fillRect(a,-33,6,8);c.fillStyle='#ffce72';c.fillRect(a+1,-32,4,5);
  }
  c.restore();
}
function horticulture(c:C){
  const rnd=mulberry32(557);
  for(const [x,y,w,h] of [[1016,1160,104,40],[1136,1156,80,40],[1280,1260,152,52],[1280,1408,152,48]]){
    c.fillStyle='#534437';c.fillRect(x-2,y-2,w+4,h+4);
    c.fillStyle='#935739';c.fillRect(x,y,w,h);
    for(let v=y+4;v<y+h;v+=8){
      c.fillStyle='#663f33';c.fillRect(x+2,v,w-4,2);
      for(let u=x+4;u<x+w;u+=6){
        c.fillStyle='#344a2c';c.fillRect(u-2,v-2,5,4);
        c.fillStyle=rnd()>.5?'#80a838':'#639b40';c.fillRect(u-2,v-3,4,3);
        c.fillStyle=y>1364?'#ff9b48':'#f9d96e';c.fillRect(u,v-2,1.8,1.8);
      }
    }
    for(const side of [y-2,y+h]){
      c.fillStyle='#c98850';c.fillRect(x,side,w,2);
      for(let u=x;u<=x+w;u+=8){
        c.fillStyle='#4b3541';c.fillRect(u,side-4,2,7);
        c.fillStyle='#ffcf91';c.fillRect(u,side-4,2,1);
      }
    }
  }
  for(const [x,y] of mills)mill(c,x,y);
}
export function* buildDelta(){
  const tile=document.createElement('canvas');
  tile.width=3*2880;tile.height=3*1084;
  const c=tile.getContext('2d',{willReadFrequently:true})!;
  c.scale(3,3);c.translate(0,-600);
  c.lineJoin=c.lineCap='round';
  const land=new Path2D(deltaShore.join(' ')),water=new Path2D(lagoons.join(' '));
  const walk=new Path2D();
  for(const [x,y,...rest] of deltaTrails){
    walk.moveTo(x,y);
    for(let i=0;i<rest.length;i+=2)walk.lineTo(rest[i],rest[i+1]);
  }
  c.save();
  // Both necks continue under the city. Sand belongs on the exposed banks.
  c.clip(new Path2D('M0 600 H720 V810 H1000 V600 H1808 V980 H2268 V1360 H2880 V1684 H0Z'));
  edge(c,land,[[58,'#13b8be55'],[40,'#69e7d59c'],[32,'#d7fff1'],[29,'#c89465'],[26,'#ffde98'],[8,'#b59f57']]);
  c.restore();
  edge(c,new Path2D('M2192 832 '+estateBank),[[22,'#95e8de'],[16,'#c89465'],[13,'#ffe19f']]);
  meadowMaterial(c,land);
  // A windbreak follows the cove all the way up to the eastern footbridge.
  const windbreak=mulberry32(2137);
  c.lineWidth=44;
  for(let y=678;y<828;y+=12)for(let x=2228;x<2440;x+=14){
    const u=x+windbreak()*12,v=y+windbreak()*9;
    const a=3*u,b=3*(v-600);
    if(!c.isPointInPath(land,a,b)||c.isPointInStroke(land,a,b)||
      c.isPointInStroke(walk,a,b)||c.isPointInStroke(walk,a,b-54))continue;
    if(windbreak()>.23)canopy(c,u,v,.63+windbreak()*.47,x<2260);
  }
  yield;
  edge(c,water,[[19,'#486f41'],[12,'#baae6f'],[6,'#acf2ce']]);
  c.fillStyle='#2e9196';c.fill(water);
  edge(c,walk,[[17,'#896d49'],[15,'#ffdc96'],[12,'#d8ae71']]);
  paintCycleways(c,'delta');
  // Orchard windbreaks line the farm lane between the quay and the mill.
  for(const x of [834,902])for(let y=854;y<1160;y+=22){
    if(Math.abs(y-1088)>26)canopy(c,x,y,.81+Math.sin(y)*.1);
  }
  horticulture(c);
  const random=mulberry32(793);
  for(let y=828;y<1640;y+=10){
    if(y%50===0)yield;
    for(let x=78;x<2850;x+=11){
      const a=x+Math.floor(random()*10),b=y+Math.floor(random()*9);
      const px=3*a,py=3*(b-600);
      if(!c.isPointInPath(land,px,py)||c.isPointInPath(water,px,py))continue;
      if(b<1070 && (a<560 || Math.abs(a-868)<58 || a>2440 || (a>1700&&a<2244&&b<998)))continue;
      if(a>894&&a<1500&&b>1120&&b<1490)continue;
      c.lineWidth=39;
      if(c.isPointInStroke(walk,px,py)||c.isPointInStroke(walk,px,py-54))continue;
      c.lineWidth=24;
      if(c.isPointInStroke(water,px,py)){reed(c,a,b,6+random()*7);continue;}
      c.lineWidth=38;
      const palm=c.isPointInStroke(land,px,py);
      if(random()<(palm?.33:.44)+.28*Math.sin(a/52+b/26))continue;
      canopy(c,a,b,.55+random()*.54,palm);
    }
  }
  // Separate seed keeps the established wetland trees in place. The
  // northern cape is narrower than the farm, with a trail on either side.
  const grove=mulberry32(721);
  c.lineWidth=44;
  for(let y=996;y<1070;y+=10)for(let x=312;x<580;x+=12){
    const a=x+grove()*9,b=y+grove()*8;
    const px=3*a,py=3*(b-600);
    if(!c.isPointInPath(land,px,py)||c.isPointInStroke(land,px,py))continue;
    if(c.isPointInStroke(walk,px,py)||c.isPointInStroke(walk,px,py-48))continue;
    if(grove()>.22)canopy(c,a,b,.6+.42*grove(),false);
  }
  // Orchard windbreaks flank the grain rows. Keep both mills and the
  // approaches to the bridges free of branches.
  for(const [x,y,count] of [[906,1214,5],[1016,1144,4],[1312,1196,7],[1076,1512,7]]){
    for(let i=0;i<count;i++)canopy(c,x+i*18,y+Math.sin(i)*4,.65+random()*.17);
  }
  for(const [x,y] of [[360,1348],[508,1284],[1936,1316],[2136,1292],[2192,1384]]){
    for(const [r,hue] of [[27,'#70c7ac'],[23,'#f1ce86'],[18,'#8eae54']] as const){
      c.fillStyle=hue;c.beginPath();c.ellipse(x,y,r,r*.49,0,0,7);c.fill();
    }
    canopy(c,x+3,y,1.08,true);
    reed(c,x-10,y+3,7);
    for(let i=0;i<14;i++){
      const u=x+30*Math.cos(i*.44),v=y+16*Math.sin(i*.44);
      c.fillStyle='#336e54';c.beginPath();c.ellipse(u,v,3,2,0,0,7);c.fill();
      c.fillStyle=i%4?'#98c256':'#ffb0ac';c.fillRect(u-1,v-2,3,2);
    }
  }
  // Continue the boardwalk over the opaque sand and grass of this tile.
  pier(c,...lagoonPier);
  const draw=yield* groundTiles(tile);
  return (ctx:C)=>{
    ctx.save();ctx.translate(0,1200);draw(ctx);ctx.restore();
  };
}

export function reserveLife(c:C,t:number,north:boolean,night:number){
  c.save();
  if(north){
    c.save();
    c.scale(.5,.5);
    refuge(c,1816,-205,t,night);
    c.restore();
  }else{
    for(const [i,stall] of quayStalls.slice(6,10).entries()){
      c.save();c.translate(1036+i*45,1229);
      drawStall(c,stall);
      stallMotion(c,stall,t,night);
      c.restore();
    }
    for(const [x,y] of mills){
      c.save();c.translate(x,y-43);c.rotate(t*.46+x);
      for(let j=0;j<4;j++){
        c.rotate(Math.PI/2);
        c.fillStyle='#533244';c.fillRect(-1,-30,2,31);
        c.fillStyle='#f6d79d';c.fillRect(1,-29,6,21);
        c.fillStyle='#986141';for(let i=-29;i<-7;i+=5)c.fillRect(1,i,6,1);
      }
      c.fillStyle='#eb9455';c.fillRect(-2,-2,4,4);
      c.restore();
    }
    for(let i=0;i<5;i++)gull(c,1750+Math.cos(.13*t)*222+19*i,1312+64*Math.sin(t*.26)+i*8,t*7+i,.78);
    for(const [x,y,u,v] of [farmLane,[2016,992,2016,1160]]){
      const steps=Math.ceil(Math.hypot(u-x,v-y)/44);
      for(let i=0;i<=steps;i++){
        const a=x+(u-x)*i/steps+(x===u?9:0),b=y+(v-y)*i/steps+(y===v?9:0);
        c.fillStyle='#44333a';c.fillRect(a-1,b-6,2,6);
        c.fillStyle='#ffe68d';c.fillRect(a-1.5,b-8,3,3);
        if(night>.1){c.fillStyle='#ffcb6744';c.beginPath();c.arc(a,b-6,7,0,7);c.fill();}
      }
    }
  }
  // Keep the entire motion envelope inside the lagoon coves.
  if(!north)for(const [x,y] of [[420,1372],[2036,1316]]){
    for(let i=0;i<4;i++){
      const phase=t*.42+i*.18;
      const a=x+Math.sin(phase)*32-7*i,b=y+Math.cos(phase)*8+3*i;
      c.save();c.translate(a,b);c.scale(Math.cos(phase)<0?-1:1,1);
      const oval=(u:number,v:number,w:number,h:number,hue:string)=>{
        c.fillStyle=hue;c.beginPath();c.ellipse(u,v,w,h,0,0,7);c.fill();
      };
      oval(0,0,6+Math.sin(phase),1.6,'#a4eddd');
      oval(0,-1.4,4,1.8,'#472d32');
      oval(-1,-2,3,1.2,i?'#c79355':'#e9d8b6');
      oval(2,-3.6,1.8,1.9,i?'#8f5b39':'#165b49');
      c.fillStyle='#ffae42';c.fillRect(3,-4,2,1);
      c.restore();
    }
  }
  for(const [x,y,w,h] of north?[[1936,-290,94,18]]:[[410,1332,100,36],[2048,1312,164,29]]){
    for(let i=0;i<24;i++){
      c.fillStyle=i%2?'#a1f2de':'#77cfc9';
      c.fillRect(x+Math.cos(i*37)*w+Math.sin(t+i)*4,y+Math.sin(i*82)*h,4+2*Math.cos(t+i),1);
    }
  }
  c.restore();
}
