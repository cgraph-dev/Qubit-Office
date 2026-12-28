import { snowfield } from './biomes';
import { mulberry32 } from '../../../../shared/hash';
import { gardenFence, hedge } from './gardenStreets';
import { groundTiles } from './groundTiles';
import { highlands } from './highlands';
import { meadowMaterial } from './mapTerrainDetails';
import { bridge } from './reserve';
import { streetProp } from './streetProps';
import { frontage, type StreetLayer } from './frontage';
import { ruinCourt } from './ruinCourt';
import { groundPitch } from '../../art/town/projection';
import { mountainLots, meltwater,summitBridges,summitHomes,summitLake,summitPaths,summitShore } from './summitPlan';

type C=CanvasRenderingContext2D;
const top=-1924;
const density=2;
function village(c:C){
  for(const {x,y,lane} of summitHomes){
    c.fillStyle='#a1bc62';c.fillRect(x-32,y-62,64,76);
    hedge(c,x-32,y-62,x+32,y-62);
    hedge(c,x-32,y-58,x-32,y+10);
    gardenFence(c,x-30,x-10,y+12);
    gardenFence(c,x+10,x+30,y+12);
    c.fillStyle='#c39865';c.fillRect(x-9,y,18,lane-y-8);
    c.fillStyle='#f1d999';
    for(let v=y;v<lane-8;v+=4)c.fillRect(x-8,v,16,3.5);
  }
  hedge(c,640,-770,640,-702);
  // A pair of orchard gardens frame the walk from the southern decks.
  for(const left of [260,492]){
    gardenFence(c,left,left+144,-636);
    hedge(c,left,-665,left,-640);
    hedge(c,left+144,-665,left+144,-640);
    for(let i=0;i<5;i++){
      const x=left+18+i*27;
      const tree=streetProp('tree',x,-648,0,true);
      c.drawImage(tree.canvas,x-tree.ax,-648-tree.ay,tree.width,tree.height);
    }
  }
}

export function* buildSummit(layers: StreetLayer[]){
  const tile=document.createElement('canvas');
  tile.width=density*2280;tile.height=density*1720;
  const c=tile.getContext('2d',{willReadFrequently:true})!;
  c.scale(density,density);c.translate(0,-top);
  c.lineJoin=c.lineCap='round';
  const land=new Path2D(summitShore), lake=new Path2D(summitLake), river=new Path2D(meltwater);
  const trail=new Path2D();
  for(const [x,y,...rest] of summitPaths){
    trail.moveTo(x,y);
    for(let i=0;i<rest.length;i+=2)trail.lineTo(rest[i],rest[i+1]);
  }
  // Keep the connection to the saddle free of trees on both tiles.
  trail.moveTo(1960,-640);trail.lineTo(2112,-720);
  function bands(path:Path2D,colors:[number,string][]){
    for(const [w,color] of colors){c.strokeStyle=color;c.lineWidth=w;c.stroke(path)}
  }
  bands(land,[[70,'#079ca955'],[48,'#45cfca'],[34,'#c1fff4'],[31,'#b48460'],[27,'#fce19f'],[9,'#94a656']]);
  meadowMaterial(c,land);
  yield;
  c.save();c.clip(land);
  const grade=c.createLinearGradient(0,-1650,0,-800);
  grade.addColorStop(0,'#426969');grade.addColorStop(.55,'#325840bb');grade.addColorStop(1,'#69953400');
  c.fillStyle=grade;c.fill(land);
  // Snow depth follows the terrain contours across the full slope.
  snowfield(c);
  c.restore();
  // The headlands continue this channel to the lower lake.
  c.lineCap='butt';
  bands(river,[[66,'#466942'],[60,'#d7c281'],[54,'#8de6ca'],[48,'#289baa'],[34,'#2388a5']]);
  const flow=c.createLinearGradient(0,-1000,0,-596);
  flow.addColorStop(0,'#1e648d');flow.addColorStop(.14,'#2388a5');
  flow.addColorStop(.82,'#2388a5');flow.addColorStop(1,'#298fa1');
  c.strokeStyle=flow;c.lineWidth=48;c.stroke(river);
  bands(lake,[[18,'#3c6950'],[12,'#dbc487'],[8,'#94e6c6']]);
  const deep=c.createRadialGradient(1210,-1060,30,1210,-1060,216);
  deep.addColorStop(0,'#1e648d');deep.addColorStop(.68,'#238eab');deep.addColorStop(1,'#3fbdba');
  c.save();c.beginPath();c.rect(1210,-1000,80,88);c.clip();
  c.strokeStyle=flow;c.lineWidth=48;c.stroke(river);c.restore();
  c.fillStyle=deep;c.fill(lake);
  c.save();c.clip(land);
  c.lineCap='round';
  bands(trail,[[23,'#514c34'],[20,'#fff1c0'],[17,'#dba961']]);
  village(c);
  yield;
  const clearings=Object.values(mountainLots);
  const rand=mulberry32(27651);
  // Dense stands broken by meadow contours. Reserve space for the crown
  // as well as the trunk where the path curves behind a tree.
  for(let row=-1845;row< -368;row+=16){
    for(let col=64;col<2200;col+=19){
      const x=col+Math.floor(rand()*11),y=row+Math.floor(rand()*8);
      if(clearings.some(([cx,gate,w,h])=>Math.abs(x-cx)<w/2+12 && y>gate-h-8 && y<gate+30))continue;
      // Keep the lift towers clear between the last cottage and the lookout.
      if(y>=-876 && y<=-650 && Math.abs(x-(672-(y+688)*184/164))<26)continue;
      if(y> -794 && y< -624 && x>238 && x<654)continue;
      const stand=Math.sin(x/61+y/44)+Math.cos(y/67-x/75)+Math.cos(x/31);
      if(y> -940 && (stand<.45 || Math.abs(x-1024)<32 && y>=-610))continue;
      if(stand<-.92 || rand()>.86)continue;
      const px=x*density,py=(y-top)*density;
      if(!c.isPointInPath(land,px,py)||c.isPointInPath(lake,px,py))continue;
      c.lineWidth=44;
      if(c.isPointInStroke(land,px,py)||c.isPointInStroke(lake,px,py)||
        c.isPointInStroke(trail,px,py)||c.isPointInStroke(trail,px,py-18*density))continue;
      c.lineWidth=94;
      if(c.isPointInStroke(river,px,py))continue;
      const k=.74+.58*rand();
      const tree=streetProp(y< -1040+42*Math.sin(x/58)||stand>1.3||rand()<.26?'pine':'tree',x,y,0,true);
      c.drawImage(tree.canvas,x-tree.ax*k,y-tree.ay*k,tree.width*k,tree.height*k);
    }
    if((row+1845)%220===0)yield;
  }
  // Back to front. The saddle between the two spurs frames the lake.
  // Reserve the entire waterline including the shallows around both banks.
  c.save();
  const rockMask=new Path2D();
  rockMask.rect(0,top,2280,1720);rockMask.addPath(lake);
  c.clip(rockMask,'evenodd');
  highlands(c,[
    [1108,-1364,4.7],[772,-1296,3.8],[1420,-1292,3.9],
    [528,-1184,3.3],[948,-1240,3.05],[1292,-1236,2.4],
    [1608,-1152,3.55],[342,-1064,2.3],[708,-1124,3.1],
    [1808,-1048,3.15],[508,-1104,1.8],[1604,-1024,1.85],
    [852,-1076,1.7],[1936,-988,1.55],
  ]);
  c.restore();
  // Reflect the actual north skyline in thin horizontal bands. Sample only
  // above the waterline and fade the reflection toward the lake outlet.
  c.save();
  c.clip(lake);
  for(let offset=0;offset<154;offset+=3){
    c.globalAlpha=.31*(1-offset/154);
    const drift=2*Math.sin(offset*.72)+Math.cos(offset*2.7);
    c.drawImage(tile,940*density,(-1194-top-offset*2)*density,560*density,6*density,
      940+drift,-1194+offset,560,3);
  }
  c.restore();
  waterfall(c);
  // Follow the irregular feet of the outcrops instead of drawing one
  // continuous row of snowy trees across the entire range.
  for(const [cx,base,span] of [[424,-1028,156],[706,-1056,172],[1616,-974,114],[1890,-954,128]]){
    for(let j=0;j<36;j++){
      const x=Math.round(cx+(rand()*2-1)*span);
      const y=Math.round(base+14*Math.sin(x/32)+rand()*22);
      if(clearings.some(([a,b,w,h])=>Math.abs(a-x)<w/2+6&&y>b-h))continue;
      c.lineWidth=42;
      if(c.isPointInStroke(trail,x*density,(y-top)*density))continue;
      const pine=streetProp('pine',x,y),k=.53+rand()*.65;
      c.drawImage(pine.canvas,x-pine.ax*k,y-pine.ay*k,pine.width*k,pine.height*k);
    }
  }
  // Root the portals in the snow shelf. The ritual court and its animated
  // stones use the same local gate as visiting agents, below the rock face.
  for(const [id,[x,y,w,h]] of Object.entries(mountainLots)){
    const court=id==='dungeon'?66:0;
    const foot=y-court;
    c.save();
    c.translate(x,foot);
    for(const side of [-1,1]){
      for(let j=0;j<4;j++){
        const pine=streetProp('pine',x+side*(w/2+j*9),foot-26-j*12);
        const scale=.64+(j%3)*.22;
        c.drawImage(pine.canvas,side*(w/2+j*9)-pine.ax*scale,-26-j*12-pine.ay*scale,pine.width*scale,pine.height*scale);
      }
      for(let j=0;j<6;j++){
        const u=side*(w*.36+j*3+Math.sin(j*3.4)*4),v=-12-j*j*1.6;
        c.fillStyle='#24344c77';
        c.beginPath();c.ellipse(u,v,13,5,0,0,Math.PI*2);c.fill();
        c.fillStyle= court?'#513951':'#536884';
        c.beginPath();c.moveTo(u-10,v);c.lineTo(u-3,v-10);c.lineTo(u+7,v-7);
        c.lineTo(u+10,v);c.closePath();c.fill();
        c.fillStyle=court?'#b98a78':'#d6f1ff';
        c.beginPath();c.moveTo(u-10,v);c.lineTo(u-3,v-10);c.lineTo(u+7,v-7);
        c.lineTo(u-2,v-6);c.fill();
      }
    }
    c.restore();
    if(court)layers.push(ruinCourt(c,x,y));
    layers.push(frontage(id,x,foot,w,Math.round((h-court)*groundPitch)));
  }
  for(const span of summitBridges)bridge(c,span);
  c.restore();
  const draw=yield* groundTiles(tile,density);
  return (ctx:C)=>{ctx.save();ctx.translate(0,2*top);draw(ctx);ctx.restore()};
}

// Meltwater descends over two rock lips into the lake. The same geometry
// supplies the static channel, moving ribbons and splash positions.
const falls=[
  [1156,-1328,1108,-1288,9],
  [1108,-1288,1124,-1232,14],
  [1124,-1232,1112,-1160,19],
] as const;
function waterfall(c:C,t?:number){
  for(const [x,y,u,v,r] of falls){
    c.save();
    c.transform(1,0,(u-x)/(v-y),1,x,y);
    const length=v-y;
    if(t===undefined){
      const water=c.createLinearGradient(0,0,0,length);
      water.addColorStop(0,'#cdfbff');water.addColorStop(.21,'#43bcdf');
      water.addColorStop(.85,'#3985b9');water.addColorStop(1,'#8de4f9');
      c.fillStyle=water;c.fillRect(-r-1,-3,2*r+2,length+6);
      for(const side of [-1,1]){
        for(let j=0;j<length-7;j+=6){
          const u=side*(r+5+3*Math.sin(j*.29+x+side));
          const size=1+.38*Math.cos(j*.4+side*x);
          c.save();c.translate(u,j);c.scale(size,1);c.translate(-u,-j);
          c.fillStyle='#283952';
          c.beginPath();c.moveTo(u-8,j);c.lineTo(u+3,j-5);c.lineTo(u+12,j+2);
          c.lineTo(u+6,j+10);c.lineTo(u-6,j+9);c.fill();
          c.fillStyle=side>0?'#99b6d6':'#5779a5';
          c.beginPath();c.moveTo(u-8,j);c.lineTo(u+3,j-5);c.lineTo(u+8,j+2);
          c.lineTo(u-3,j+4);c.fill();
          c.fillStyle='#e7fcff';c.fillRect(u-5,j,6+size,1.5);
          c.restore();
        }
      }
    }else{
      c.beginPath();c.rect(4-r,0,r*2-8,length);c.clip();
      for(let j=0;j<20;j++){
        const f=(t*(.85+.08*(j%4))+j*.367)%1;
        c.fillStyle=j%3?'#acffffbd':'#f6ffff';
        c.fillRect(-r+(j*13)%(2*r),f*f*length,1+j%3,4+12*f);
      }
    }
    c.restore();
    if(t===undefined)continue;
    for(let i=0;i<24;i++){
      const f=(t*1.3+i*.237)%1;
      c.fillStyle=i%2?'#ffffffba':'#83f0ffcc';
      c.beginPath();c.ellipse(u+Math.cos(i*5)*(r+9*f),v+Math.sin(i)*4-22*f*(1-f),4-3*f,2-f,0,0,Math.PI*2);c.fill();
    }
  }
}

export function lakeLife(c:C,t:number,night:number){
  c.save();
  c.clip(new Path2D(summitLake));
  for(let i=0;i<190;i++){
    const phase=i*7+t*1.6;
    const x=978+(i*137)%481+5*Math.sin(phase),y=-1196+(i*53)%260;
    c.fillStyle='rgba(201,255,247,'+(.34+.29*Math.cos(phase))+')';
    c.fillRect(x,y,3+i%9,1);
  }
  for(let j=0;j<4;j++){
    const f=(t*.35+j/4)%1;
    c.strokeStyle='rgba(198,255,255,'+(.75*(1-f))+')';
    c.lineWidth=1.6;
    c.beginPath();c.ellipse(1112,-1159,14+64*f,4+24*f,0,0,Math.PI*2);c.stroke();
  }
  c.restore();
  if(night>0){
    const glow=c.createRadialGradient(1112,-1160,1,1112,-1160,69);
    glow.addColorStop(0,'#80fcffab');glow.addColorStop(1,'#3294ee00');
    c.save();c.globalAlpha=night*(.78+.12*Math.sin(2*t));
    c.fillStyle=glow;c.fillRect(1042,-1230,140,140);c.restore();
  }
  waterfall(c,t);
  // Light pools are on the ground behind the portal sprites and walkers.
  for(const [id,[x,y,w]] of Object.entries(mountainLots)){
    const ice=id==='cave';
    const foot=y-(ice?0:66);
    c.save();
    c.translate(x,foot);c.scale(1,.38);
    const radius=w*(.46+.035*Math.sin(t*2.7));
    const pool=c.createRadialGradient(0,0,0,0,0,radius);
    pool.addColorStop(0,ice?'#86faff':'#ea8aff');
    pool.addColorStop(1,ice?'#328aff00':'#9a24ff00');
    c.globalAlpha=.16+.62*night;
    c.fillStyle=pool;c.fillRect(-radius,-radius,2*radius,2*radius);
    c.restore();
    for(let j=0;j<24;j++){
      const f=(j*.618+t*(.15+.03*(j%3)))%1;
      const u=x+(j%2?1:-1)*(w*.44+Math.sin(t+j*7)*13);
      c.fillStyle=ice?'#b9ffff':'#ffd0fb';
      c.save();c.globalAlpha=Math.sin(f*Math.PI)*(.45+.5*night);
      c.fillRect(u,foot-4-f*48,1+j%2,2);c.restore();
    }
  }
}
