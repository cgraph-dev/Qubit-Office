import { nearParking } from './parkingPlan';
import { canopyClearance } from './canopyClearance';
import { ridgeLand } from "./headlands";
import { landJoins, type SaddleTree } from './mainland';
import { ridgeTrail, trailPath } from './ridgeTrail';
import { bed } from '../../art/town/horticulture';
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
import { lodge, terrace, liftBase, mountainLots, lowerStream, outletBanks, meltwater,summitBridges,summitHomes,summitLake,summitPaths,summitShore } from './summitPlan';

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

const ridges=[
    [1108,-1364,4.7],[772,-1296,3.8],[1420,-1292,3.9],
    [528,-1184,3.3],[948,-1240,3.05],[1292,-1236,2.4],
    [1608,-1152,3.55],[342,-1064,2.3],[708,-1124,3.1],
    [1808,-1048,3.15],[508,-1104,1.8],[1604,-1024,1.85],
    [852,-1076,1.7],[1936,-988,1.55],
  ] as const;

export function* buildSummit(layers: StreetLayer[]){
  const tile=document.createElement('canvas');
  tile.width=density*2280;tile.height=density*1720;
  const c=tile.getContext('2d',{willReadFrequently:true})!;
  c.scale(density,density);c.translate(0,-top);
  c.lineJoin=c.lineCap='round';
  const land=new Path2D(summitShore), lake=new Path2D(outletBanks), river=new Path2D(lowerStream);
  const trail=trailPath(summitPaths);
  // Keep the connection to the saddle free of trees on both tiles.
  trail.moveTo(1960,-640);trail.lineTo(2112,-720);
  function bands(path:Path2D,colors:[number,string][]){
    for(const [w,color] of colors){c.strokeStyle=color;c.lineWidth=w;c.stroke(path)}
  }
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
  for(const [w,color] of [[22,'#142d3c42'],[18,'#466942'],[12,'#d7c281'],[6,'#8de6ca']] as const){
    bands(river,[[48+w,color]]);
    bands(lake,[[w,color]]);
  }
  const deep=c.createRadialGradient(1210,-1060,30,1210,-1060,246);
  deep.addColorStop(0,'#15416c');deep.addColorStop(.52,'#206e95');
  deep.addColorStop(.8,'#31a3ac');deep.addColorStop(1,'#298fa1');
  c.fillStyle=deep;c.fill(lake);
  c.strokeStyle=deep;c.lineWidth=48;c.stroke(river);
  c.save();c.clip(lake);
  for(const [width,alpha] of [[19,'41'],[6,'61']] as const){
    const surf=c.createLinearGradient(0,-946,0,-816);
    surf.addColorStop(0,'#acfbe5'+alpha);
    surf.addColorStop(1,'#acfbe500');
    c.strokeStyle=surf;c.lineWidth=width;c.stroke(lake);
  }
  c.restore();
  const channel=c.createLinearGradient(0,-968,0,-580);
  channel.addColorStop(0,'#153f7500');channel.addColorStop(.36,'#13376473');channel.addColorStop(1,'#153f7500');
  c.save();c.clip(lake);
  const flow=new Path2D(meltwater);
  c.strokeStyle=channel;c.lineWidth=32;c.stroke(flow);c.restore();
  c.strokeStyle=channel;c.lineWidth=32;c.stroke(river);
  c.save();c.clip(land);
  c.lineCap='round';
  ridgeTrail(c,trail,summitPaths);
  c.restore();
  // Only terrain paint is shoreline-clipped. Roots are checked against the
  // bank below, but the tops of upright pines can project over the beach.
  village(c);
  const room=canopyClearance(c,[{path:trail,radius:11},{path:river,radius:28},
    {path:lake,radius:6,solid:true}]);
  const lowerSlope=new Path2D(ridgeLand);
  const saddle=new Path2D(landJoins[0]);
  const saddleTrees:SaddleTree[]=[],foothills:SaddleTree[]=[];
  yield;
  const [lowerX,lowerY]=liftBase(0),[upperX,upperY]=liftBase(1);
  const [ice,iceGate]=mountainLots.cave, [vault,vaultGate]=mountainLots.dungeon;
  const spurs=[
    [ice-32,iceGate-93,1.64],[vault+30,vaultGate-188,1.72],
    [ice+35,iceGate-62,1.25],[vault-24,vaultGate-140,1.37],
    [ice-57,iceGate-37,1.04],[vault+46,vaultGate-111,1.13],
    [ice+68,iceGate-29,.78],[vault-48,vaultGate-96,.88],
  ] as const;
  const faces=[...ridges,...spurs];
  // World-space silhouette of the ridge. Reserve the scree at the toe and
  // narrow the exclusion uphill so the forest can occupy the saddles.
  function onRock(x:number,y:number,r:number){
    for(const [a,b,u,v,width] of falls){
      if(y<b || y>v+r*3)continue;
      const offset=a+(u-a)*Math.min(1,(y-b)/(v-b));
      if(Math.abs(x-offset)<width+2*r+12)return true;
    }
    return faces.some(([cx,base,size])=>{
      const rise=(base-y)/size;
      return rise>=-13 && rise<90 && Math.abs(x-cx)<size*(61-Math.max(0,rise)*.5)+r;
    });
  }
  const clearings=Object.values(mountainLots);
  const rand=mulberry32(27651);
  // Long groves follow the contours. The gaps between them stay low
  // so the path, lake terrace and cottage row remain legible.
  const groves=[
    [340,-1220,145,250],[804,-1620,190,154],[1340,-1556,215,110],[1660,-1280,212,214],
    [254,-920,120,168],[406,-856,96,46],[744,-758,93,76],[948,-708,156,62],
    [1116,-697,82,62],[1414,-726,76,98],[1624,-704,86,66],[1830,-674,128,56],
    [394,-594,160,40],[802,-556,116,82],[1120,-552,70,95],
  ];
  // Dense stands broken by meadow contours. Reserve space for the crown
  // as well as the trunk where the path curves behind a tree.
  for(let row=-1845;row< -368;row+=14){
    for(let col=64;col<2200;col+=17){
      const x=col+Math.floor(rand()*11),y=row+Math.floor(rand()*8);
      if(y> -630 && nearParking(x,y,46,54))continue;
      if(clearings.some(([cx,gate,w,h])=>Math.abs(x-cx)<w/2+12 && y>gate-h-8 && y<gate+30))continue;
      // Keep the lift towers clear between the last cottage and the lookout.
      if(y>=upperY-22 && y<=lowerY+28 &&
        Math.abs(x-(lowerX+(upperX-lowerX)*(y-lowerY)/(upperY-lowerY)))<42)continue;
      if(x>=terrace.left-18 && x<=terrace.right+18 && y>=terrace.back-4 && y<=terrace.front+28)continue;
      if(Math.hypot((x-lodge.x+50)/137,(y-lodge.y+22)/78)<1)continue;
      if(y> -794 && y< -624 && x>238 && x<654)continue;
      const stand=Math.sin(x/61+y/44)+Math.cos(y/67-x/75)+Math.cos(x/31);
      const grove=groves.some(([a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<1+.18*stand);
      if(Math.abs(x-1024)<32 && y>=-610)continue;
      if(!grove && stand<(y> -940?-.08:-1.18))continue;
      if(rand()>(grove ? .95:.76))continue;
      const px=x*density,py=(y-top)*density;
      if(!c.isPointInPath(land,px,py)||c.isPointInPath(lake,px,py))continue;
      // The next ground layer must not slice through an upright crown.
      c.lineWidth=32;
      if(y> -600&&(c.isPointInPath(lowerSlope,px,py)||c.isPointInStroke(lowerSlope,px,py)))continue;
      c.lineWidth=44;
      if(c.isPointInStroke(land,px,py)||c.isPointInStroke(lake,px,py)||
        c.isPointInStroke(trail,px,py)||c.isPointInStroke(trail,px,py-18*density))continue;
      c.lineWidth=94;
      if(c.isPointInStroke(river,px,py))continue;
      const high=y< -1040+42*Math.sin(x/58);
      const low=!high && rand()<(grove ? .13:.31);
      const k=low ? .56+.32*rand():.65+.61*rand();
      const kind=low?(rand()<.28?'flowers':'bush'):high||stand>1.3||rand()<.34?'pine':'tree';
      const tree=streetProp(kind,x,y,x+y,true);
      if(onRock(x,y,tree.ax*k)||!room(x,y,tree.width*k,tree.ay*k))continue;
      // The connecting saddle is painted last. Give it ownership of whole
      // trees near the join, never just the half on its side of the seam.
      if(x>=1808 && y>=-970 && y< -596){
        c.lineWidth=2*k*Math.hypot(tree.ax,tree.ay);
        if(c.isPointInStroke(saddle,px,py)||c.isPointInPath(saddle,px,py)){
          saddleTrees.push({x,y,k,tree});
          continue;
        }
      }
      // Trees rooted below the visible toe belong in front of the rock.
      // Keep the entire crown on the same side of the depth cut as its root.
      if(faces.some(([cx,base,size])=>y>base && Math.abs(x-cx)<size*65+tree.ax*k)){
        foothills.push({tree,x,y,k});
      }else c.drawImage(tree.canvas,x-tree.ax*k,y-tree.ay*k,tree.width*k,tree.height*k);
    }
    if((row+1845)%220===0)yield;
  }
  // Back to front. The saddle between the two spurs frames the lake.
  // Reserve the entire waterline including the shallows around both banks.
  c.save();
  const rockMask=new Path2D();
  rockMask.rect(0,top,2280,1720);rockMask.addPath(lake);
  c.clip(rockMask,'evenodd');
  highlands(c,ridges);;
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
  // Descending spurs overlap the high ridge and terminate behind the
  // facades, leaving the gate paths and offering court unobstructed.
  highlands(c,spurs);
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
      if(onRock(x,y,pine.ax*k)||!room(x,y,pine.width*k,pine.ay*k))continue;
      foothills.push({tree:pine,x,y,k});
    }
  }
  for(const {tree,x,y,k} of foothills.sort((a,b)=>a.y-b.y)){
    // A trunk needs soil below the spur, even when the top of the
    // older forest is visible on the far side of the saddle.
    if(spurs.some(([cx,base,size])=>y<=base+10*size&&
      Math.abs(x-cx)<size*58+tree.ax*k&&y>base-size*92))continue;
    c.drawImage(tree.canvas,x-tree.ax*k,y-tree.ay*k,tree.width*k,tree.height*k);
  }
  // Root the portals in the snow shelf. The ritual court and its animated
  // stones use the same local gate as visiting agents, below the rock face.
  for(const [id,[x,y,w,h]] of Object.entries(mountainLots)){
    const court=id==='dungeon'?66:0;
    const foot=y-court;
    c.save();
    c.translate(x,foot);
    const shadow=c.createRadialGradient(0,-9,4,0,-9,w*.58);
    shadow.addColorStop(0,'#12162fcc');shadow.addColorStop(1,'#15193000');
    c.save();c.scale(1,.29);c.fillStyle=shadow;c.fillRect(-w,-w,w*2,w*2);c.restore();
    // A broken skirt of scree links the sprite's straight foot to the ground.
    // Leave the central steps and the processional court clear.
    const chips=mulberry32(x);
    for(const side of [-1,1]){
      for(let j=0;j<78;j++){
        const f=chips(),u=side*w*(.18+.32*f),v=-6+chips()*(4+6*f);
        const size=.6+chips()*chips()*5;
        c.fillStyle='#19233977';c.fillRect(u-1,v,size*1.3,size*.48);
        c.fillStyle=court?'#624156':'#59678b';c.fillRect(u,v-size*.46,size,size*.69);
        c.fillStyle=court?'#cb918b':'#cfefff';c.fillRect(u,v-size*.46,size*.72,size*.26);
      }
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
  lakeTerrace(c);
  for(const span of summitBridges)bridge(c,span);
  const draw=yield* groundTiles(tile,density);
  return {saddleTrees,paintSummit(ctx:C){ctx.save();ctx.translate(0,2*top);draw(ctx);ctx.restore()}};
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
        // A continuous ravine along both banks with broken ice shelves.
        const rock=mulberry32(x+side*13);
        c.save();c.scale(side,1);
        for(const [w,col] of [[11,'#203653'],[7,'#597299'],[3,'#9bdef5']] as const){
          c.beginPath();c.moveTo(r-1,0);
          for(let j=0;j<=length;j+=4)c.lineTo(r+w*(.7+.3*Math.sin(j/9+side)+.3*rock()),j);
          c.lineTo(r+w,length);c.lineTo(r-1,length);c.fillStyle=col;c.fill();
        }
        for(let j=0;j<length;j+=8+rock()*12){
          c.fillStyle='#ddf9ff';c.fillRect(r-2,j,3+rock()*6,1.5);
          c.fillStyle='#bbffff88';c.fillRect(r-3,j,1,6+rock()*9);
        }
        c.restore();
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
  // Spindrift trails away from high cornices, fading into the lee.
  c.save();
  for(const [x,y,size] of ridges){
    if(size<2.8)continue;
    for(let i=0;i<36;i++){
      const f=(t*.22+i*.618)%1;
      c.globalAlpha=(1-night*.65)*.65*Math.sin(Math.PI*f);
      c.fillStyle='#eeffff';
      c.fillRect(x+size*(f*24-3+i%6),y-size*(72-i%11+4*Math.sin(f*5+i)),1+5*f,.9);
    }
  }
  c.restore();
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
  riverLight(c,t);
  lakeLanterns(c,t,night);
  // Light pools are on the ground behind the portal sprites and walkers.
  for(const [id,[x,y,w]] of Object.entries(mountainLots)){
    const ice=id==='cave';
    const foot=y-(ice?0:66);
    c.save();
    c.translate(x,foot);
    c.scale(1,.38);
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

const terraceLights=[terrace.left+8,terrace.right-8];
function lakeTerrace(c:C){
  const {left,right,front,back}=terrace;
  const width=right-left;
  c.save();
  // Local split-stone piers support the raised cedar deck.
  c.fillStyle='#192e3959';c.fillRect(left+3,front,width,7);
  for(let x=left;x<right;x+=12){
    c.fillStyle='#273449';c.fillRect(x,front-1,12,5);
    c.fillStyle='#778091';c.fillRect(x+1,front,10,3);
  }
  c.fillStyle='#51373b';c.fillRect(left,back,width,front-back);
  for(let x=left+1;x<right;x+=4){
    c.fillStyle=x%12===1?'#bd8452':'#ac7046';
    c.fillRect(x,back,3.7,front-back-1);
    c.fillStyle='#ebba7e';c.fillRect(x,back,.65,front-back-1);
    c.fillStyle='#77492e';c.fillRect(x,back+12+x%23,3.7,.7);
  }
  for(const y of [front-2,back+2]){
    c.fillStyle='#543c3a';c.fillRect(left,y-3,width,4);
    c.fillStyle='#f9c98d';c.fillRect(left,y-3,width,1);
    for(let x=left;x<=right;x+=12){
      c.fillStyle='#3c3440';c.fillRect(x-1.6,y-6,3.2,8);
      c.fillStyle='#be8554';c.fillRect(x-1,y-5,1.5,6);
      c.fillStyle='#ffd38e';c.fillRect(x-2,y-7,4,2);
    }
  }
  for(const x of [left+16,left+48,right-32])bed(c,x,back+10,16,2);
  for(const x of terraceLights){
    c.fillStyle='#182a3e';c.fillRect(x-1,back-6,2,15);
    c.fillRect(x-3,back-10,6,8);c.fillRect(x-4,back-11,8,2);
    c.fillStyle='#ffd591';c.fillRect(x-2,back-8,4,5);
    c.fillStyle='#fff9ce';c.fillRect(x-1,back-8,1,4);
  }
  c.restore();
}
function lakeLanterns(c:C,t:number,night:number){
  if(!night)return;
  c.save();
  for(const x of terraceLights){
    const y=terrace.back-6;
    const glow=c.createRadialGradient(x,y,1,x,y,17+Math.sin(t*2+x));
    glow.addColorStop(0,'#ffec99');glow.addColorStop(1,'#ff952600');
    c.globalAlpha=night;c.fillStyle=glow;c.fillRect(x-20,y-20,40,40);
  }
  c.restore();
}

// Follow the same Bézier channel as the ground and leave both bridge decks dry.
let stream:Path2D|undefined;
function riverLight(c:C,t:number){
  stream??=new Path2D(meltwater);
  c.save();
  c.beginPath();
  // Begin in the open lake and preserve the planks and their cast
  // shadows even if either crossing moves.
  c.rect(1180,-980,226,396);
  for(const [x,y,u] of summitBridges)c.rect(x-2,y-11,u-x+8,24);
  c.clip('evenodd');
  c.lineCap='round';
  for(let i=0;i<5;i++){
    c.save();
    c.translate((i-2)*7+Math.sin(t*1.6+i)*1.3,0);
    c.setLineDash([2+i,19+i*2,1,13+i]);
    c.lineDashOffset=-t*(10+i*2)-i*9;
    c.lineWidth=i%2?.85:1.35;
    const shimmer=c.createLinearGradient(0,-980,0,-584);
    const hue=i===0||i===4?'#b9ffdf':'#bdeeff';
    shimmer.addColorStop(0,hue+'00');shimmer.addColorStop(.12,hue+'81');
    shimmer.addColorStop(.92,hue+'61');shimmer.addColorStop(1,hue+'00');
    c.strokeStyle=shimmer;
    c.stroke(stream);
    c.restore();
  }
  // The lower channel turns east immediately downstream of the bridge.
  for(const [left,y,right] of summitBridges){
    const lower=y===summitBridges[1][1];
    for(let i=0;i<32;i++){
      const f=(i*.618+t*(.4+i%4*.07))%1;
      const d=16+f*17;
      const x=(left+right)/2+(lower?d:-d*d*.0048)+Math.sin(i*2.7+f*.42)*18;
      c.globalAlpha=.72*Math.sin(Math.PI*f);
      c.fillStyle=i%3?'#a1f2eb':'#ffffff';
      c.fillRect(x,y+d,1+i%5,.7+i%2*.5);
    }
  }
  c.restore();
}
